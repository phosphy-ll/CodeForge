# Strategy-Based Task Verification

Academic software engineering enhancement for CodeForge (snapshot: 2026-10-15).

## Baseline

CodeForge already has \`SubmissionService\`, \`AIReviewService\`, \`TaskSubmission\`, code/text/link proof and the privileged manual review API.

## New architecture

- \`app/verification/strategy.py\`: \`VerificationStrategy\` Protocol and \`VerificationService\` context.
- Concrete strategies: AI review, manual review request, public GitHub commit evidence, successful public GitHub Actions run evidence.
- \`app/api/v1/verification.py\`: authenticated \`POST /api/v1/verification/check-evidence\`.
- \`SubmissionService\` now calls a compatibility adapter so its existing AI scoring contract remains unchanged.
- No new database migration.

**Evidence is not a task grade**. A found commit or successful CI run returns evidence information; the endpoint always returns \`task_verified: false\`. The existing review/scoring workflow remains the only source of verified points.

## Tests

Run from CodeForge repository root:

\`\`\`powershell
python -m pip install -r requirements.txt
python -m pytest -q tests/test_verification_strategy.py
\`\`\`

The isolated module tests were run in a separate environment on 2026-10-15: 15 passed. Full CodeForge integration tests and Railway deployment are pending.

## Example API payloads

\`\`\`json
{"strategy":"github","submission_link":"https://github.com/OWNER/REPO/commit/abcdef1"}
\`\`\`

\`\`\`json
{"strategy":"automated_tests","submission_link":"https://github.com/OWNER/REPO/commit/abcdef1","workflow_run_id":123456}
\`\`\`

The evidence route requires Bearer authentication. Real GitHub metadata is queried through \`api.github.com\`, not through user-controlled hosts. URL parsing is strict, redirects are disabled, timeouts and response size are bounded. The design never executes user-submitted code on the backend.

## Limitations

- Public GitHub repository evidence only.
- GitHub API throttling; add production per-user rate limiting and monitoring before deploying this new API broadly.
- GitHub commits and CI success do not prove the author's understanding or the actual task requirements.
- The \`manual\` strategy signals that a human review is needed; the existing authorized manual-review endpoint performs the actual decision.
- The academic 10-week development timeline is a forward-looking plan, not a historical claim.

## References

- https://refactoring.guru/design-patterns/strategy
- https://fastapi.tiangolo.com/tutorial/bigger-applications/
- https://docs.github.com/en/rest/git/commits
- https://docs.github.com/en/rest/actions/workflow-runs
- https://docs.pytest.org/en/stable/
- https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html


## Verified local integration (2026-10-15)

The developer demonstrated the following results against locally running CodeForge:
- Authenticated public GitHub commit evidence: `evidence_found`, `task_verified=false`.
- Manual strategy: `requires_review`, `task_verified=false`.
- GitHub Actions run 38771477015: `evidence_found`, `task_verified=false`.
- Existing AI submission after a follow-up answer: score changed from 65 to 75, status changed from `needs_revision` to `verified`, earned points shown as 35.

A UI/data mismatch was discovered during the AI test: a verified submission still displayed
`why_not_verified` and replaced the answered question with a newly generated question.
This branch now clears failure explanations on successful review, preserves the original
answered question in the database, and hides old follow-up prompts in the verified UI.
These follow-up bugfixes require local verification after pulling the new commit.

The active database host was confirmed as `localhost` during local testing.


## Week 13: Project Progress Demonstration

The authenticated frontend route `/verification` exposes the evidence-only API in the existing application shell. It is accessible from the desktop sidebar and mobile menu. No new database tables or grading endpoint are introduced.

- Select GitHub commit, GitHub Actions, or manual review.
- Load the historical public CodeForge commit and successful Actions run (44665779399), or an invalid URL. The example only fills the fields; the result is obtained from the live API.
- Inspect the returned state, repository, SHA, run ID, and raw JSON.
- Evidence results explicitly include `task_verified: false`, `grading_state: "not_graded"`, `score: null`, and `points_awarded: 0`.
- The UI distinguishes confirmed evidence, rejected/missing evidence, human review required, and API/network errors. It never treats an error as success.
- Manual mode is a read-only signal, not a new manual-review request. The existing authorized grading workflow remains separate.

### Local demonstration

Run the backend against a local/non-production database and set `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1` in the frontend. Start the existing Next.js development server, sign in to a test account, and open `http://localhost:3000/verification`.

1. GitHub commit: load the real example and check. Expect evidence confirmed, task not verified, score not assigned, zero awarded points.
2. GitHub Actions: load the example and check. Expect the same separation and the returned run ID, if GitHub is available.
3. Invalid URL: load the invalid example. Expect evidence rejected, no score or points.
4. Manual review: run the check without URL. Expect human review required, no task verification and no grade.
5. Expand raw response and compare it with the actual submission history. The evidence route does not modify submissions, scores, or progress.

Tests: `python -m pytest -q tests/test_verification_strategy.py` from repository root; `node --experimental-strip-types --test tests/evidence-verification.test.mjs` and `npm run build` from `codeforge-frontend`. Local authenticated browser demonstration and staging integration remain to be verified; no deployment is implied.


## Week 14: Staging & Integration

The dedicated `verification-staging` CI job uses a disposable PostgreSQL 16 service, full backend dependencies, test-only configuration, and the actual FastAPI application. The test uses genuine JWT authentication and database user records. External GitHub responses and AI review are deterministic fixtures; no paid AI calls, production database, or production keys are used. The suite verifies missing/invalid/inactive-user authentication, three evidence strategies, invalid URLs, GitHub 404/503 handling, the 12-request per-user quota, AI adapter compatibility, and unchanged submission count and user rating. The job creates its schema from SQLAlchemy metadata; production migration replay is outside this test. Frontend contract tests and a Next.js build are separate CI gates.

## Week 15: Final demonstration

The academic release is the draft feature branch, not production. Demonstrate the authenticated Verification Lab with the historical public GitHub/CI examples, invalid URL, manual review, raw API response, and submission history. Compare the current CI results against the semester plan. Use the following UML and report as the architecture and deployment-readiness evidence.

```mermaid
classDiagram
    class VerificationService {
      +verify(strategy, context)
      +review_submission()
    }
    class VerificationStrategy {
      <<interface>>
      +verify(context)
    }
    VerificationService --> VerificationStrategy : delegates
    VerificationStrategy <|.. AIReviewStrategy
    VerificationStrategy <|.. GitHubEvidenceStrategy
    VerificationStrategy <|.. AutomatedTestsEvidenceStrategy
    VerificationStrategy <|.. ManualReviewStrategy
```

Remaining limitations: process-local rate limiting, public repositories only, no proof of authorship or semantic correctness from CI, human review is a signal rather than a new queue, live browser/AI integration and migration replay need separate validation. Production release requires approval and compatibility review of other open changes.
