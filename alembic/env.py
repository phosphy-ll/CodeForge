from logging.config import fileConfig
from pathlib import Path

from sqlalchemy import pool, text
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import async_engine_from_config
from alembic import command, context
from alembic.util import CommandError

from app.core.config import get_settings
from app.db.base import Base

# Импортируем все модели здесь, чтобы metadata знала таблицы
from app.models.achievement import Achievement, UserAchievement  # noqa: F401
from app.models.analytics_event import AnalyticsEvent  # noqa: F401
from app.models.audit_log import AuditLog  # noqa: F401
from app.models.billing_webhook_event import BillingWebhookEvent  # noqa: F401
from app.models.daily_plan import DailyPlan, DailyPlanTask  # noqa: F401
from app.models.goal import Goal  # noqa: F401
from app.models.leaderboard import LeaderboardEntry  # noqa: F401
from app.models.milestone import Milestone  # noqa: F401
from app.models.practice_attempt import PracticeAttempt  # noqa: F401
from app.models.streak import StreakLog, UserStreak  # noqa: F401
from app.models.subscription_plan import SubscriptionPlan  # noqa: F401
from app.models.task import Task  # noqa: F401
from app.models.task_submission import TaskSubmission  # noqa: F401
from app.models.user import User  # noqa: F401
from app.models.user_session import UserSession  # noqa: F401
from app.models.exam_attempt import ExamAttempt
from app.models.notification import Notification
from app.models.user_skill import UserSkill

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

settings = get_settings()
config.set_main_option("sqlalchemy.url", settings.DATABASE_URL)

target_metadata = Base.metadata
BASELINE_REVISION = "90f34c663ad8"
LOCAL_ENVIRONMENTS = {"dev", "development", "staging-test", "test"}


def run_migrations_offline() -> None:
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
        compare_server_default=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def do_run_migrations(connection: Connection) -> None:
    context.configure(
        connection=connection,
        target_metadata=target_metadata,
        compare_type=True,
        compare_server_default=True,
    )

    with context.begin_transaction():
        bootstrap_empty_database(connection)
        context.run_migrations()


def bootstrap_empty_database(connection: Connection) -> None:
    """Install the frozen schema during an online CLI upgrade of a fresh local database."""
    options = config.cmd_opts
    cli_command = getattr(options, "cmd", None)
    if (
        not cli_command
        or cli_command[0] is not command.upgrade
        or options.revision != "head"
        or connection.dialect.name != "postgresql"
    ):
        return

    migration = context.get_context()
    if migration.get_current_heads():
        return
    if (
        settings.ENVIRONMENT not in LOCAL_ENVIRONMENTS
        or connection.engine.url.host not in {"localhost", "127.0.0.1", "::1"}
    ):
        raise CommandError("Automatic baseline installation is limited to local development and test databases.")

    # Serialize first-time initialization, then recheck the version table.
    connection.execute(text("SELECT pg_advisory_xact_lock(904834688)"))
    if migration.get_current_heads():
        return
    has_relations = connection.scalar(text("""
        SELECT EXISTS (
            SELECT 1 FROM pg_catalog.pg_class AS relation
            JOIN pg_catalog.pg_namespace AS namespace ON namespace.oid = relation.relnamespace
            WHERE NOT starts_with(namespace.nspname, 'pg_')
              AND namespace.nspname <> 'information_schema'
              AND relation.relkind IN ('r', 'p', 'v', 'm', 'f', 'S', 'c')
        )
    """))
    if has_relations:
        raise CommandError("Refusing to bootstrap a nonempty database without an Alembic revision.")

    baseline = Path(__file__).with_name(f"baseline_{BASELINE_REVISION}.sql")
    # The frozen snapshot uses standalone DDL statements without procedural SQL.
    for statement in baseline.read_text(encoding="utf-8").strip().removesuffix(";").split(";\n"):
        connection.exec_driver_sql(statement.strip())
    migration.stamp(context.script, BASELINE_REVISION)


async def run_async_migrations() -> None:
    connectable = async_engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )

    async with connectable.connect() as connection:
        await connection.run_sync(do_run_migrations)

    await connectable.dispose()


def run_migrations_online() -> None:
    import asyncio
    asyncio.run(run_async_migrations())


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()