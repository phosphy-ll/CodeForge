# Test evidence

## Final exam results

| Check | Observed result |
| --- | --- |
| Strategy and Factory Method units | 45 + 6 cases passed. [Strategy](../tests/test_verification_strategy.py) · [Factory Method](../tests/test_verification_factory_method.py) |
| Real ASGI and PostgreSQL integration | 1 case passed using test JWTs and isolated GitHub/AI fixtures. [Case](../tests/test_verification_staging.py) |
| Alembic | 4 cases passed on isolated databases. [Cases](../tests/test_alembic_bootstrap.py) |
| Backend total | 56 passed locally on PostgreSQL 18.3, including the cases above. Four dependency deprecation warnings. |
| Frontend | 12 cases passed, 9 evidence and 3 theme initialisation. [Tests](../codeforge-frontend/tests/) |
| TypeScript and optimized Next.js build | Passed. Counted separately from automated cases. |
| CI | Three jobs passed for technical commit 60983d4. [GitHub Actions](https://github.com/phosphy-ll/CodeForge/actions/runs/50311666146). The exam release links its exact-commit run. |

**68 distinct automated cases passed** across the backend and frontend. Local browser walkthroughs used isolated API responses. The real ASGI and database coverage were independently exercised by the backend suite.

## Historical semester results

Local checks on 12 December 2026 used Windows and Python 3.12.5. Frontend tests and the build used Node.js 24.15.0. The repository targets Node.js 22 for CI.

| Check | Observed result | Reproduction |
| --- | --- | --- |
| Backend unit cases | **45 passed**. The standalone suite skipped the PostgreSQL test until explicitly enabled. | `python -m pytest -q tests/test_verification_strategy.py` from the root. [Cases](../tests/test_verification_strategy.py) |
| Backend with isolated PostgreSQL | **50 passed**, including the verification integration scenario and four migration tests. PostgreSQL 18.3, real JWT and disposable databases, four dependency deprecation warnings. | Reproduce the [staging job](../.github/workflows/verification-strategy-tests.yml) with a fresh test service. [Verification scenario](../tests/test_verification_staging.py) · [Migration tests](../tests/test_alembic_bootstrap.py) |
| Frontend contracts | **9 passed**. | `node --experimental-strip-types --test tests/evidence-verification.test.mjs` from `codeforge-frontend`. [Cases](../codeforge-frontend/tests/evidence-verification.test.mjs) |
| TypeScript and production build | **Passed**. A clean frontend copy, local API address and no deploy credentials were used for the build. | `npx tsc --noEmit --incremental false` and `npm run build` from `codeforge-frontend`. |
| Verification Lab browser | Existing desktop and mobile UI regression checks exercised the authenticated route with fixture responses, including rejected input and successful evidence. | [Fixture screenshot](images/verification-lab-fixture.png), [state and flow guide](DEMONSTRATION.md). This browser capture predates the backend-only changes in this review. |

These are **59 automated cases** when counted once per case. The live public GitHub check below is separate.

The [previous submission branch run](https://github.com/phosphy-ll/CodeForge/actions/runs/48942707401) verified code commit `0ae41dd`. All three jobs passed. See the [academic release](https://github.com/phosphy-ll/CodeForge/releases/tag/v1.0.0-academic) for the CI run attached to the tagged code.

## Isolated PostgreSQL integration

CI provisions a fresh PostgreSQL 16 service with test-only environment variables. The guard requires the staging opt-in, `staging-test` environment, loopback host, `codeforge_staging` database and `codeforge_test` user. The suite creates test users, calls the actual FastAPI route through ASGI with valid and invalid JWTs, and uses deterministic GitHub and AI fixtures. It exercises three evidence strategies over HTTP and the AI adapter in the same environment. It checks quota isolation and verifies that submission counts and user rating stay the same. [Integration test](../tests/test_verification_staging.py) · [CI workflow](../.github/workflows/verification-strategy-tests.yml)

## Public GitHub check

On 12 December 2026, direct calls to `VerificationService` confirmed the [demo commit](https://github.com/phosphy-ll/CodeForge/commit/cdd58de07bf5638142186528eaba35b7972c8800) and its [Actions run](https://github.com/phosphy-ll/CodeForge/actions/runs/44665779399). Both returned `evidence_found`. A separate manual call returned `requires_review`. These calls exercised Strategy methods with live read-only GitHub requests. The staging scenario separately covered JWT and API response fields.

## Historical CI evidence

- [Week 12 run](https://github.com/phosphy-ll/CodeForge/actions/runs/44665779399) at `cdd58de` passed its backend job. Final defense slide 7 records 34 cases.
- [Week 14 run](https://github.com/phosphy-ll/CodeForge/actions/runs/47103226334) at `75d5da9` passed the three backend, frontend and staging jobs. Final defense slide 12 records **42 + 9 + 1** and a successful frontend build. This is the run cited in the slide deck.
- Follow the [Actions runs for the submission branch](https://github.com/phosphy-ll/CodeForge/actions/workflows/verification-strategy-tests.yml?query=branch%3ACodeForge-V2_UI) for checks following these changes.

## Database setup and migration checks

For a **new local PostgreSQL database**, set `DATABASE_URL` in `.env` to the local database and use a development environment. Run from the repository root with the development Python environment activated.

```powershell
python -m alembic upgrade head
python -m alembic current
python -m alembic check
```

On a blank database, the legacy root [`8d18594ce3cf`](../alembic/versions/8d18594ce3cf_why_not_verified.py) expected `task_submissions` to exist. The online CLI now loads a [frozen PostgreSQL schema](../alembic/baseline_90f34c663ad8.sql) for `90f34c663ad8` and records that revision in the same transaction. This automatic path requires loopback, a development or test environment and an empty database. Versioned databases use the existing migration graph. Populated databases with no recorded revision are rejected for manual investigation.

The new tests cover empty initialization and repeatability, parity with the SQLAlchemy models, an upgrade from the preceding version while preserving a sentinel record, and rejection of both unversioned populated databases and an empty database configured as production. The predecessor test reconstructs an isolated fixture because the historical analytics downgrade is a no-op. Production upgrades, historical downgrades and offline SQL replay remain outside the tested scope. [Alembic entry point](../alembic/env.py) · [Regression tests](../tests/test_alembic_bootstrap.py)
