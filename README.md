<p align="center"><img src="codeforge-frontend/public/logo.svg" width="88" alt="CodeForge logo"></p>

# CodeForge

CodeForge turns a developer goal into a roadmap, daily work and verifiable progress. The academic extension applies the **Strategy** pattern so the same application can use AI assessment, public GitHub commit evidence, CI evidence, or a human-review requirement through a shared contract.

Learners can submit code, explanations and project links. A commit or successful CI run confirms external evidence. The existing submission review workflow assesses the task and awards its points separately.

[Approved semester plan](docs/CodeForge_15_Week_Project_Plan_Revised.docx) · [15-week evidence matrix](docs/PROJECT_TIMELINE.md) · [Technical report and UML](docs/verification-strategy.md) · [Demonstration](docs/DEMONSTRATION.md) · [Testing](docs/TESTING.md)

## System

| Layer | Technology and responsibilities |
| --- | --- |
| Web app | Next.js, React, TypeScript and Tailwind CSS. Onboarding, goals, roadmap, daily tasks, proof submission, progress and Verification Lab. |
| API | FastAPI and Python 3.12. JWT authentication, workflows and Strategy selection. |
| Data and providers | SQLAlchemy, PostgreSQL and Alembic. Read-only GitHub API evidence and existing OpenAI-assisted submission feedback. |

See [system architecture](docs/ARCHITECTURE.md), the [course-pattern inventory](docs/DESIGN_PATTERNS.md) and the [security boundaries](docs/SECURITY.md). [The public site](https://codeforgeapp.com/) is the product reference. Use the [academic branch](https://github.com/phosphy-ll/CodeForge/tree/CodeForge-V2_UI) to review the work in this README.

![Verification Lab with an isolated GitHub evidence fixture, task verification stays No and points stay zero](docs/images/verification-lab-fixture.png)

The screenshot is from the local `CodeForge-V2_UI` browser check with fixture API responses. The [live strategy check](docs/TESTING.md#public-github-check) and [isolated staging scenario](docs/TESTING.md#isolated-postgresql-integration) provide separate runtime evidence.

## Run locally on Windows

Use Python 3.12, Node.js 22 and a local PostgreSQL server. In the repository root, create a private `.env` from [`.env.example`](.env.example) if necessary and point `DATABASE_URL` at a development database. Use test-only settings. Email signup requires a test SMTP server supporting STARTTLS and authentication or an existing verified test account.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-local.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

For an empty disposable database, see the [schema setup in the testing guide](docs/TESTING.md#database-setup-and-migration-limit). Use a second PowerShell from the repository root for the frontend.

```powershell
cd codeforge-frontend
npm.cmd ci
$env:NEXT_PUBLIC_API_URL = "http://localhost:8000/api/v1"
npm.cmd run dev
```

Open [CodeForge on localhost](http://localhost:3000/) and sign in. Choose **Verification** from the navigation. [Database health](http://localhost:8000/api/v1/health/db) checks the selected connection.

## Assessment and release boundaries

Current local checks passed 45 backend unit cases, 9 frontend contract cases and one multi-step PostgreSQL integration test. TypeScript and the Next.js production build also passed. The [test report](docs/TESTING.md) separates the local check from the historical CI run shown in the defense slides. The [semester matrix](docs/PROJECT_TIMELINE.md) records missing presentation evidence and the remaining deployment checks.
