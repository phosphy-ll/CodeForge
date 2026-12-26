"""Week 14 isolated integration: real ASGI route, JWT, PostgreSQL; stub external APIs.
Run only with the dedicated disposable CI database, never against production.
"""
import asyncio
import os
from urllib.parse import urlparse

import httpx
import pytest

if os.getenv("CODEFORGE_STAGING_TESTS") != "1":
    pytest.skip("Dedicated staging environment required", allow_module_level=True)

database_url = os.environ["DATABASE_URL"]
parsed = urlparse(database_url)
if (parsed.hostname not in {"localhost", "127.0.0.1"} or
        parsed.path != "/codeforge_staging" or parsed.username != "codeforge_test" or
        os.environ.get("ENVIRONMENT") != "staging-test"):
    raise RuntimeError("Refusing to run integration tests outside the disposable database")

from sqlalchemy import select, func
from app.main import app
from app.db.base import Base
from app.db.session import engine, AsyncSessionLocal
from app.models.user import User
from app.models.task_submission import TaskSubmission
from app.core.security import create_access_token
from app.core.rate_limit import rate_limiter
from app.verification.strategy import VerificationService
from app.api.v1 import verification

URL = "/api/v1/verification/check-evidence"
COMMIT = "https://github.com/alice/demo/commit/abcdefa"
SHA = "abcdefa" + "1" * 33


def test_isolated_staging_flow(monkeypatch):
    async def scenario():
        # Database is created fresh by the CI service; no destructive cleanup of external data.
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        async with AsyncSessionLocal() as db:
            first = User(email="staging-first@example.invalid", username="staging-first",
                         hashed_password="unused-test-only", is_active=True)
            second = User(email="staging-second@example.invalid", username="staging-second",
                          hashed_password="unused-test-only", is_active=True)
            inactive = User(email="staging-inactive@example.invalid", username="staging-inactive",
                            hashed_password="unused-test-only", is_active=False)
            db.add_all([first, second, inactive])
            await db.commit()
            user_ids = [first.id, second.id, inactive.id]
            before = (await db.execute(select(func.count()).select_from(TaskSubmission))).scalar_one()
            rating = first.rating

        calls = []
        upstream_status = [200]

        def upstream(request):
            assert request.url.host == "api.github.com"
            calls.append(str(request.url))
            if upstream_status[0] != 200:
                return httpx.Response(upstream_status[0])
            if "/git/commits/" in request.url.path:
                return httpx.Response(200, json={"sha": SHA})
            if "/actions/runs/" in request.url.path:
                return httpx.Response(200, json={
                    "head_sha": SHA, "repository": {"full_name": "alice/demo"},
                    "status": "completed", "conclusion": "success",
                })
            return httpx.Response(404)

        monkeypatch.setattr(verification, "VerificationService",
            lambda ai_service: VerificationService(ai_service, transport=httpx.MockTransport(upstream)))
        rate_limiter.storage.clear()
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
            headers = {"Authorization": "Bearer " + create_access_token(user_ids[0])}
            other = {"Authorization": "Bearer " + create_access_token(user_ids[1])}
            disabled = {"Authorization": "Bearer " + create_access_token(user_ids[2])}
            assert (await client.get("/")).status_code == 200
            assert (await client.post(URL, json={"strategy": "manual"})).status_code == 401
            assert (await client.post(URL, json={"strategy": "manual"},
                headers={"Authorization": "Bearer invalid"})).status_code == 401
            assert (await client.post(URL, json={"strategy": "manual"}, headers=disabled)).status_code == 401
            assert (await client.post(URL, json={"strategy": "ai"}, headers=headers)).status_code == 422
            cases = [
                ({"strategy": "github", "submission_link": COMMIT}, "evidence_found"),
                ({"strategy": "automated_tests", "submission_link": COMMIT, "workflow_run_id": 42}, "evidence_found"),
                ({"strategy": "github", "submission_link": "https://example.com/invalid"}, "invalid_evidence"),
                ({"strategy": "manual"}, "requires_review"),
            ]
            for payload, state in cases:
                response = await client.post(URL, headers=headers, json=payload)
                assert response.status_code == 200, response.text
                data = response.json()
                assert data["state"] == state
                assert data["evidence_confirmed"] is (state == "evidence_found")
                assert data["task_verified"] is False
                assert data["grading_state"] == "not_graded"
                assert data["score"] is None
                assert data["points_awarded"] == 0
            assert len(calls) == 2
            upstream_status[0] = 404
            assert (await client.post(URL, headers=headers, json=cases[0][0])).json()["state"] == "not_found"
            upstream_status[0] = 503
            assert (await client.post(URL, headers=headers, json=cases[0][0])).status_code == 503

            # Separate user quotas, exactly 12 accepted requests in one minute.
            rate_limiter.storage.clear()
            for _ in range(12):
                assert (await client.post(URL, headers=headers, json={"strategy": "manual"})).status_code == 200
            assert (await client.post(URL, headers=headers, json={"strategy": "manual"})).status_code == 429
            assert (await client.post(URL, headers=other, json={"strategy": "manual"})).status_code == 200

        # Validate legacy AI adapter in the same configured environment without paid API calls.
        class TestAI:
            async def review_submission(self, **kwargs):
                return {"score": 84, "feedback": "staging fixture"}
        result = await VerificationService(TestAI()).review_submission(task_title="staging")
        assert result == {"score": 84, "feedback": "staging fixture"}

        async with AsyncSessionLocal() as db:
            after = (await db.execute(select(func.count()).select_from(TaskSubmission))).scalar_one()
            assert after == before
            assert (await db.get(User, user_ids[0])).rating == rating
        rate_limiter.storage.clear()
        await engine.dispose()

    asyncio.run(scenario())


def test_daily_plan_uses_fallback_on_provider_outage(monkeypatch):
    from types import SimpleNamespace
    from openai import APIConnectionError
    from app.ai.generation_service import AIGenerationService

    async def unavailable(**kwargs):
        raise APIConnectionError(request=httpx.Request("POST", "https://example.invalid"))

    generator = AIGenerationService()
    monkeypatch.setattr(generator.client.chat.completions, "create", unavailable)
    plan = asyncio.run(generator.generate_daily_plan(
        SimpleNamespace(subscription_tier="free"),
        goal_title="Library API", goal_description=None, language="python", level="beginner",
        learning_style="balanced", accountability_mode="normal", milestone_title="REST",
        existing_tasks=[], unfinished_tasks=[], weak_skills=[], recent_submissions=[],
        daily_tasks_min=2, daily_tasks_max=4, max_daily_points=135,
        pressure_level="normal", ai_strictness="balanced",
    ))
    assert [task.slot for task in plan.items] == ["learn", "practice", "build"]
