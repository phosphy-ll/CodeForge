# Exam extension and repository audit

Kirill Kim and Danil Kim, group **SIS 2410-CS**. IITU, Software Design Patterns, 2026. Lecturer Olimzhon Baimuratov approved the Advanced Learning Management System adaptation, as confirmed by the submitting team.

The exam work starts from 0a54996, the tested light-theme follow-up to the semester snapshot. Commit 60983d4 adds Factory Method and its tests. The original plan is byte-identical to the supplied DOCX (SHA-256 fa8d41a2483fcc0d7a07dd26bd4520698f80a7b934472b15604687ea667ef48c). See the [historical 15 weeks](../PROJECT_TIMELINE.md).

| Area | What was reviewed |
| --- | --- |
| Backend and persistence | FastAPI application and v1 routes, service orchestration, async SQLAlchemy, repositories, data models and the Alembic bootstrap. [Architecture](../ARCHITECTURE.md) |
| Authentication and access | JWT dependency, workspace guard, administrator checks and evidence rate limiting. [Security](../SECURITY.md) |
| Learning | Goals, ordered roadmaps, daily task plans, submission review, practice, exams and AI Coach. [Product demonstration](../DEMONSTRATION.md) |
| Progress and account | Dashboard aggregation, notification API/UI, subscriptions and settings. [Backend services](../../app/services/) · [Frontend routes](../../codeforge-frontend/src/app/) |
| Frontend | Next.js routes, AppShell, theme bootstrap, CSS tokens and the evidence response validator. [Theme bootstrap](../../codeforge-frontend/src/lib/theme.ts) |
| Automated assurance | Strategy, Factory Method, real-ASGI staging, migration and frontend contracts. [Testing](../TESTING.md) |

State objects and an application-owned security chain were evaluated. The existing review states govern database mutations and grading transitions, and there is no demonstrated duplication reduction from introducing objects at each state. The evidence endpoint keeps a short and auditable fixed guard sequence. Both patterns retain their previous classification. [Comparison](../PATTERN_COMPARISON.md)

The [v1.1.1 submission](https://github.com/phosphy-ll/CodeForge/releases/tag/v1.1.1-academic) updates academic materials. The supplied PowerPoint retains its original v1.1.0 references. Use the [local demonstration guide](../DEMONSTRATION.md) during the exam.
