"""Exercise the Alembic CLI against fresh databases on the disposable CI server."""

import asyncio
import os
from pathlib import Path
import subprocess
import sys
from urllib.parse import urlparse
from uuid import uuid4

import pytest

if os.getenv("CODEFORGE_STAGING_TESTS") != "1":
    pytest.skip("Dedicated staging environment required", allow_module_level=True)

import asyncpg


ROOT = Path(__file__).resolve().parents[1]
STAGING_URL = os.environ["DATABASE_URL"]
PARSED = urlparse(STAGING_URL)
if (
    PARSED.hostname not in {"localhost", "127.0.0.1"}
    or PARSED.username != "codeforge_test"
    or PARSED.path != "/codeforge_staging"
    or os.environ.get("ENVIRONMENT") != "staging-test"
):
    raise RuntimeError("Alembic tests require the disposable PostgreSQL service")


async def query(url, sql, *, fetch=False):
    connection = await asyncpg.connect(url.replace("postgresql+asyncpg://", "postgresql://", 1))
    try:
        return await (connection.fetchval(sql) if fetch else connection.execute(sql))
    finally:
        await connection.close()


@pytest.fixture
def database_url():
    name = f"codeforge_migration_{uuid4().hex}"
    asyncio.run(query(STAGING_URL, f'CREATE DATABASE "{name}"'))
    try:
        yield PARSED._replace(path=f"/{name}").geturl()
    finally:
        asyncio.run(query(STAGING_URL, f'DROP DATABASE "{name}"'))


def alembic(url, *args, environment="staging-test", succeeds=True):
    result = subprocess.run(
        [sys.executable, "-m", "alembic", *args],
        cwd=ROOT,
        env={**os.environ, "DATABASE_URL": url, "ENVIRONMENT": environment,
             "FRONTEND_URL": "https://example.com" if environment == "production" else "http://localhost:3000"},
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=40,
    )
    output = result.stdout + result.stderr
    assert (result.returncode == 0) is succeeds, output
    return output


def test_upgrade_head_on_empty_database_matches_models_and_is_repeatable(database_url):
    alembic(database_url, "upgrade", "head")
    assert asyncio.run(query(database_url, "SELECT version_num FROM alembic_version", fetch=True)) == "5c7d18a24e90"
    assert asyncio.run(query(database_url, "SELECT to_regclass('task_submissions')::text", fetch=True)) == "task_submissions"
    alembic(database_url, "upgrade", "head")
    alembic(database_url, "check")


def test_versioned_upgrade_preserves_existing_data(database_url):
    alembic(database_url, "upgrade", "head")
    asyncio.run(query(database_url, "CREATE TABLE test_sentinel (value integer)"))
    asyncio.run(query(database_url, "INSERT INTO test_sentinel VALUES (37)"))
    # Build the predecessor fixture explicitly because the historical downgrade is a no-op.
    alembic(database_url, "downgrade", "90f34c663ad8")
    asyncio.run(query(database_url, "DROP TABLE analytics_events"))
    alembic(database_url, "stamp", "9a66e0d48330")
    assert asyncio.run(query(database_url, "SELECT to_regclass('analytics_events')", fetch=True)) is None

    alembic(database_url, "upgrade", "head", environment="production")
    assert asyncio.run(query(database_url, "SELECT value FROM test_sentinel", fetch=True)) == 37
    assert asyncio.run(query(database_url, "SELECT count(*) FROM analytics_events", fetch=True)) == 0
    assert asyncio.run(query(database_url, "SELECT count(*) FROM billing_webhook_events", fetch=True)) == 0


def test_upgrade_billing_from_analytics_preserves_data_and_prevents_replays(database_url):
    alembic(database_url, "upgrade", "head")
    alembic(database_url, "downgrade", "90f34c663ad8")
    asyncio.run(query(database_url, "DROP INDEX ix_analytics_events_user_id"))
    asyncio.run(query(database_url, "INSERT INTO analytics_events (event_name) VALUES ('pre_upgrade')"))
    alembic(database_url, "upgrade", "head", environment="production")
    assert asyncio.run(query(database_url, "SELECT event_name FROM analytics_events", fetch=True)) == "pre_upgrade"
    sql = """INSERT INTO billing_webhook_events
        (provider, external_event_id, event_type, payload_hash, status)
        VALUES ('polar', 'test-event', 'order.paid', 'test', 'processed')"""
    asyncio.run(query(database_url, sql))
    with pytest.raises(asyncpg.UniqueViolationError):
        asyncio.run(query(database_url, sql))
    alembic(database_url, "upgrade", "head", environment="production")
    alembic(database_url, "check")


def test_unversioned_database_with_existing_objects_is_refused(database_url):
    asyncio.run(query(database_url, "CREATE TABLE test_sentinel (value integer)"))
    asyncio.run(query(database_url, "INSERT INTO test_sentinel VALUES (37)"))
    output = alembic(database_url, "upgrade", "head", succeeds=False)
    assert "nonempty database without an Alembic revision" in output
    assert asyncio.run(query(database_url, "SELECT value FROM test_sentinel", fetch=True)) == 37
    assert asyncio.run(query(database_url, "SELECT to_regclass('alembic_version')", fetch=True)) is None


def test_empty_database_in_production_mode_is_refused(database_url):
    output = alembic(database_url, "upgrade", "head", environment="production", succeeds=False)
    assert "limited to local development and test databases" in output
    assert asyncio.run(query(database_url, "SELECT to_regclass('alembic_version')", fetch=True)) is None
