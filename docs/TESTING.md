# Test evidence

## Submission branch results

Local checks on 12 December 2026 used Windows and Python 3.12.5. Frontend tests and the build used Node.js 24.15.0. The repository targets Node.js 22 for CI.

| Check | Observed result | Reproduction |
| --- | --- | --- |
| Backend unit cases | **45 passed**. The standalone suite skipped the PostgreSQL test until explicitly enabled. | `python -m pytest -q tests/test_verification_strategy.py` from the root. [Cases](../tests/test_verification_strategy.py) |
| Backend with isolated PostgreSQL | **46 passed**, including **one** multi-step integration scenario. PostgreSQL 18.3, real JWT and test records, four dependency deprecation warnings. | Reproduce the [staging job](../.github/workflows/verification-strategy-tests.yml) with a new test database. [Scenario](../tests/test_verification_staging.py) |
| Frontend contracts | **9 passed**. | `node --experimental-strip-types --test tests/evidence-verification.test.mjs` from `codeforge-frontend`. [Cases](../codeforge-frontend/tests/evidence-verification.test.mjs) |
| TypeScript and production build | **Passed**. A clean frontend copy, local API address and no deploy credentials were used for the build. | `npx tsc --noEmit --incremental false` and `npm run build` from `codeforge-frontend`. |
| Verification Lab browser | Existing desktop and mobile UI regression checks exercised the authenticated route with fixture responses, including rejected input and successful evidence. | [Fixture screenshot](images/verification-lab-fixture.png), [state and flow guide](DEMONSTRATION.md). This browser capture predates the backend-only changes in this review. |

These are **55 automated cases** when counted once per case, including the integration scenario. The live public GitHub check below is separate.

The [submission branch CI run](https://github.com/phosphy-ll/CodeForge/actions/runs/48942707401) verified code commit `0ae41dd`. All three jobs passed, including the frontend build on Node.js 22 and the staging scenario on PostgreSQL 16.

## Isolated PostgreSQL integration

CI provisions a fresh PostgreSQL 16 service with test-only environment variables. The guard requires the staging opt-in, `staging-test` environment, loopback host, `codeforge_staging` database and `codeforge_test` user. The suite creates test users, calls the actual FastAPI route through ASGI with valid and invalid JWTs, and uses deterministic GitHub and AI fixtures. It exercises three evidence strategies over HTTP and the AI adapter in the same environment. It checks quota isolation and verifies that submission counts and user rating stay the same. [Integration test](../tests/test_verification_staging.py) · [CI workflow](../.github/workflows/verification-strategy-tests.yml)

## Public GitHub check

On 12 December 2026, direct calls to `VerificationService` confirmed the [demo commit](https://github.com/phosphy-ll/CodeForge/commit/cdd58de07bf5638142186528eaba35b7972c8800) and its [Actions run](https://github.com/phosphy-ll/CodeForge/actions/runs/44665779399). Both returned `evidence_found`. A separate manual call returned `requires_review`. These calls exercised Strategy methods with live read-only GitHub requests. The staging scenario separately covered JWT and API response fields.

## Historical CI evidence

- [Week 12 run](https://github.com/phosphy-ll/CodeForge/actions/runs/44665779399) at `cdd58de` passed its backend job. Final defense slide 7 records 34 cases.
- [Week 14 run](https://github.com/phosphy-ll/CodeForge/actions/runs/47103226334) at `75d5da9` passed the three backend, frontend and staging jobs. Final defense slide 12 records **42 + 9 + 1** and a successful frontend build. This is the run cited in the slide deck.
- Follow the [Actions runs for the submission branch](https://github.com/phosphy-ll/CodeForge/actions/workflows/verification-strategy-tests.yml?query=branch%3ACodeForge-V2_UI) for checks following these changes.

## Database setup and migration limit

For a **new disposable local database**, configure a local PostgreSQL URL in `.env`, then load the application model registry and create the current schema. This is the same metadata approach as the staging test. Run from the repository root with the development Python environment activated.

```powershell
python -c "import asyncio; import app.main; from app.db.session import init_db; asyncio.run(init_db())"
```

A separate `python -m alembic upgrade head` trial on a blank PostgreSQL 18.3 database failed at [revision `8d18594ce3cf`](../alembic/versions/8d18594ce3cf_why_not_verified.py). The first revision adds columns to `task_submissions`, which it expects to exist. The isolated schema setup above is for evaluation. An upgrade from a copy of the deployment database still requires validation before rollout.
