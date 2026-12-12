# System architecture

CodeForge organizes the application around a learner and their work. A goal has ordered milestones and tasks. The daily plan selects work from that path. Task submissions provide proof, and review updates the outcome before progress reaches the dashboard.

```mermaid
flowchart LR
    Web[Next.js pages] -->|Bearer JWT and JSON| API[FastAPI routes]
    API --> Goals[Goal and daily-plan services]
    API --> Dashboard[Dashboard service]
    API --> Submissions[Submission service]
    API --> Evidence[Read-only evidence endpoint]
    Goals --> DB[(PostgreSQL)]
    Dashboard --> DB
    Submissions --> DB
    Submissions -->|Grade through compatibility adapter| Strategy[VerificationService]
    Evidence -->|Inspect evidence| Strategy
    Strategy --> GitHub[Public GitHub API]
    Strategy --> AI[Existing AI review]
```

| Responsibility | Source |
| --- | --- |
| Pages, authentication and navigation | [App shell](../codeforge-frontend/src/components/layout/app-shell.tsx), [AuthGuard](../codeforge-frontend/src/components/auth/auth-guard.tsx), [Axios client](../codeforge-frontend/src/lib/api.ts) |
| API and authenticated user lookup | [FastAPI application](../app/main.py), [versioned router](../app/api/router.py), [authentication dependency](../app/api/deps.py) |
| Roadmap and daily plan | [Goal service](../app/services/goal_service.py), [roadmap service](../app/services/roadmap_service.py), [daily plans API](../app/api/v1/daily_plans.py) |
| Review and progress | [Submission service](../app/services/submission_service.py), [review-state helper](../app/verification/review_state.py), [dashboard facade](../app/services/dashboard_service.py) |
| Persistence | [Async session](../app/db/session.py), [models](../app/models/), [repositories](../app/repositories/), [migration history](../alembic/versions/) |

The [verification report](verification-strategy.md) traces Strategy selection and the separate grading and inspection paths. The [security notes](SECURITY.md) document each trust boundary.
