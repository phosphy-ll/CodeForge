<p align="center"><img src="codeforge-frontend/public/logo.svg" width="96" alt="CodeForge logo"></p>
<h1 align="center">CodeForge</h1>
<p align="center"><strong>Strategy-based task verification</strong><br>Software Design Patterns · Academic submission</p>
<p align="center">
  <a href="https://github.com/phosphy-ll/CodeForge/releases/tag/v1.0.0-academic"><img alt="Academic release v1.0.0" src="https://img.shields.io/badge/Academic-v1.0.0--academic-8B5CF6"></a>
  <a href="https://github.com/phosphy-ll/CodeForge/actions/workflows/verification-strategy-tests.yml?query=branch%3ACodeForge-V2_UI"><img alt="Verification CI" src="https://github.com/phosphy-ll/CodeForge/actions/workflows/verification-strategy-tests.yml/badge.svg?branch=CodeForge-V2_UI"></a>
</p>

CodeForge turns a developer goal into a roadmap, daily work and verifiable progress. The academic extension applies the **Strategy** pattern so the same application can use AI assessment, public GitHub commit evidence, CI evidence, or a human-review requirement through a shared contract.

Learners can submit code, explanations and project links. A commit or successful CI run confirms external evidence. The existing submission review workflow assesses the task and awards its points separately.

## Start here for assessment

| What to review | Where to start |
| --- | --- |
| Compare the semester plan with the evidence | [Approved plan](docs/CodeForge_15_Week_Project_Plan_Revised.docx) and [15-week deliverables matrix](docs/PROJECT_TIMELINE.md) |
| Inspect code and UML for each pattern | [Eight documented implementations and the 23-pattern inventory](docs/DESIGN_PATTERNS.md) and [verification technical report](docs/verification-strategy.md) |
| Reproduce the demonstration | [Verification Lab walkthrough](docs/DEMONSTRATION.md) and [local setup](#run-locally-on-windows) |
| Review the test evidence | [Testing, CI and database safety](docs/TESTING.md) |
| Use the pinned submission | [Academic release](https://github.com/phosphy-ll/CodeForge/releases/tag/v1.0.0-academic) |

[Architecture](#architecture) · [Design patterns](#design-patterns) · [Screenshots](#screenshots) · [Test results](#test-results) · [Local setup](#run-locally-on-windows)

## Architecture

```mermaid
flowchart LR
    Browser[Next.js workspace] -->|Bearer JWT and JSON| API[FastAPI]
    API --> Evidence[Evidence inspection]
    API --> Review[Submission review]
    API --> Workspace[Goals, plans and dashboard]
    Evidence --> Strategy[VerificationService]
    Review --> Strategy
    Strategy -->|Read-only metadata| GitHub[GitHub API]
    Strategy -->|Existing grading provider| AI[AI review]
    Review --> DB[(PostgreSQL)]
    Workspace --> DB
```

| Layer | Technology and responsibilities |
| --- | --- |
| Web app | Next.js, React, TypeScript and Tailwind CSS. Onboarding, goals, roadmap, daily tasks, proof submission, progress and Verification Lab. |
| API | FastAPI and Python 3.12. JWT authentication, workflows and Strategy selection. |
| Data and providers | SQLAlchemy, PostgreSQL and Alembic. Read-only GitHub API evidence and existing OpenAI-assisted submission feedback. |

See [system architecture](docs/ARCHITECTURE.md), the [course-pattern inventory](docs/DESIGN_PATTERNS.md) and the [security boundaries](docs/SECURITY.md). [The public site](https://codeforgeapp.com/) is the product reference. Use the [academic branch](https://github.com/phosphy-ll/CodeForge/tree/CodeForge-V2_UI) to review the work in this README.

## Design patterns

| Pattern | Implementation status | Role in CodeForge |
| --- | --- | --- |
| [Strategy](docs/DESIGN_PATTERNS.md#strategy) | Fully implemented | Selects one of four verification algorithms through a shared contract. |
| [Adapter](docs/DESIGN_PATTERNS.md#adapter) | Fully implemented | Converts Strategy results to the existing submission review contract. |
| [Facade](docs/DESIGN_PATTERNS.md#facade) | Fully implemented | Assembles goals, plans, rank and streak data for the dashboard endpoint. |
| [State](docs/DESIGN_PATTERNS.md#state) | Partial | Applies review and feedback rules through explicit submission states. |
| [Singleton](docs/DESIGN_PATTERNS.md#singleton) | Framework-based | Shares validated settings through a process-local cache. |
| [Proxy](docs/DESIGN_PATTERNS.md#proxy) | Framework-based | Gates routed workspace content through the React auth guard. |
| [Chain of Responsibility](docs/DESIGN_PATTERNS.md#chain-of-responsibility) | Framework-based | Composes Axios request and response handlers. |
| [Observer](docs/DESIGN_PATTERNS.md#observer) | Framework-based | Uses browser events to refresh goal state in subscribed components. |

## Screenshots

![Verification Lab with an isolated GitHub evidence fixture, task verification stays No and points stay zero](docs/images/verification-lab-fixture.png)

*Verification Lab distinguishes confirmed evidence from task grading. This capture uses an isolated API fixture.*

<details>
<summary>Public landing and authenticated workspace</summary>

![Public CodeForge landing with the Backend roadmap preview](docs/images/landing.png)

*Public landing at desktop width.*

![Execution dashboard showing progress, daily proof and next actions using test data](docs/images/dashboard-fixture.png)

*Execution dashboard using isolated test data.*

</details>

## Test results

| Check | Result |
| --- | --- |
| Backend Strategy and review-state cases | 45 passed |
| Frontend evidence contracts | 9 passed |
| Isolated FastAPI, JWT and PostgreSQL integration | 1 scenario passed |
| Alembic PostgreSQL regression cases | 4 passed |
| TypeScript and Next.js production build | Passed |

The [CI run for the release](https://github.com/phosphy-ll/CodeForge/actions/runs/48944879188) covers all 59 cases and the frontend build. The [test report](docs/TESTING.md) explains the fixtures, live GitHub checks and migration safeguards.

## Run locally on Windows

Use Python 3.12, Node.js 22 and a local PostgreSQL server. In the repository root, create a private `.env` from [`.env.example`](.env.example) if necessary and point `DATABASE_URL` at a development database. Use test-only settings. Email signup requires a test SMTP server supporting STARTTLS and authentication or an existing verified test account.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-local.txt
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Run Alembic with a local development database URL. It initializes an empty database and applies ordinary migrations to versioned databases. See [database setup and migration checks](docs/TESTING.md#database-setup-and-migration-checks). Use a second PowerShell from the repository root for the frontend.

```powershell
cd codeforge-frontend
npm.cmd ci
$env:NEXT_PUBLIC_API_URL = "http://localhost:8000/api/v1"
npm.cmd run dev
```

Open [CodeForge on localhost](http://localhost:3000/) and sign in. Choose **Verification** from the navigation. [Database health](http://localhost:8000/api/v1/health/db) checks the selected connection.

## Assessment and release boundaries

The [test report](docs/TESTING.md) separates the current migration and verification checks from the historical CI run shown in the defense slides. The [semester matrix](docs/PROJECT_TIMELINE.md) records the evidence available for each weekly milestone.

The academic release is available from the repository's **Releases** section and via its permanent URL. Repository visitors can review the submission while the production-facing Git branches and deployment settings follow their existing paths. [Release and branch audit](docs/RELEASE.md)
