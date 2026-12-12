# Verification security and limits

| Boundary | Control | Evidence |
| --- | --- | --- |
| Caller | The endpoint uses the existing Bearer JWT dependency and requires an active user. Each user has 12 evidence calls per 60 seconds in one process. | [Auth dependency](../app/api/deps.py), [endpoint](../app/api/v1/verification.py), [staging scenario](../tests/test_verification_staging.py) |
| Input and upstream | The parser accepts a public HTTPS GitHub commit URL with the supported path and SHA format. Requests use a fixed API host and disable redirects. The client configures a six-second HTTPX timeout and stops buffering the body when it exceeds 256,000 bytes. | [Parser and HTTP client](../app/verification/strategy.py), [failure and stream tests](../tests/test_verification_strategy.py) |
| GitHub Actions result | A run must report success and completion, a matching commit and the expected repository. The API returns a failure state or HTTP 503 when evidence cannot be confirmed. | [CI strategy](../app/verification/strategy.py), [CI integrity tests](../tests/test_verification_strategy.py) |
| Grades and points | The inspection route exposes the three evidence strategies. Its response fixes task verification to false, grade to `not_graded`, score to null and awarded points to zero. No submission code is executed. | [Result contract](../app/verification/strategy.py), [UI result validation](../codeforge-frontend/src/lib/evidence-verification.ts), [persistence assertions](../tests/test_verification_staging.py) |
| Human decision | The manual strategy signals that a human must review. Authorized reviewers use the existing submission endpoints for actual grading. | [Manual strategy](../app/verification/strategy.py), [submission endpoints](../app/api/v1/submissions.py) |

## Remaining limits

- The quota uses [in-process storage](../app/core/rate_limit.py). Multiple workers need shared rate limiting before rollout.
- GitHub evidence confirms public metadata. Authorship, code quality and whether the proof meets the assignment remain part of review.
- The integration suite uses fixture provider responses and a disposable database. Live AI grading, test email delivery and upgrades from an existing deployment database need separate validation. [Testing scope](TESTING.md)
- The academic branch has no deployment job. Production billing and operational hardening in [PR #1](https://github.com/phosphy-ll/CodeForge/pull/1) are a separate review scope.
