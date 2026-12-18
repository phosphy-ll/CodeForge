# Strategy-based task verification

CodeForge needs to grade submitted work and inspect external evidence. The Strategy contract lets the backend select an algorithm per request, while the caller decides whether the result belongs to the submission grading workflow or the read-only evidence workflow.

## Strategy UML

```mermaid
classDiagram
    class VerificationStrategy {
        <<interface>>
        +verify(context) VerificationResult
    }
    class VerificationService {
        +verify(strategy, context) VerificationResult
        +review_submission(**kwargs) dict
        +precheck_submission(user, **kwargs) dict
    }
    class VerificationContext
    class VerificationResult {
        +to_evidence_check() dict
        +to_legacy_review() dict
    }
    class AIReviewStrategy
    class GitHubEvidenceStrategy
    class AutomatedTestsEvidenceStrategy
    class ManualReviewStrategy
    VerificationService --> VerificationStrategy : selects
    VerificationService ..> VerificationContext : passes
    VerificationStrategy ..> VerificationResult : returns
    VerificationStrategy <|.. AIReviewStrategy
    VerificationStrategy <|.. GitHubEvidenceStrategy
    VerificationStrategy <|.. AutomatedTestsEvidenceStrategy
    VerificationStrategy <|.. ManualReviewStrategy
```

## Strategy flow

1. The caller supplies a strategy key and a `VerificationContext`. `VerificationService.verify` looks up the implementation in its registry and calls its asynchronous `verify` method. [Source](../app/verification/strategy.py)
2. `AIReviewStrategy` delegates to the existing AI review service and returns a scored result. The compatibility methods adapt it back to the contract consumed by `SubmissionService`. [Strategy and adapter](../app/verification/strategy.py) · [Submission workflow](../app/services/submission_service.py)
3. `GitHubEvidenceStrategy` confirms public commit metadata. `AutomatedTestsEvidenceStrategy` confirms a successful completed workflow run for that repository and commit. `ManualReviewStrategy` returns a human-review requirement. The [authenticated endpoint](../app/api/v1/verification.py) exposes these three strategies and serializes an evidence-only result using `to_evidence_check`.
4. [Verification Lab](../codeforge-frontend/src/app/verification/page.tsx) and its [response validator](../codeforge-frontend/src/lib/evidence-verification.ts) keep the user-visible grade fields separate from evidence states.

The exam version selects a creator from its registry. The creator constructs the strategy through create_strategy and invokes verify through the product protocol. The other strategies remain independently testable. See [Factory Method](DESIGN_PATTERNS.md#factory-method). Adding an evidence mode also requires an explicit API contract and frontend update. The public API intentionally exposes a narrower set of choices than the internal registry.

## Follow-up consistency

The historical local walkthrough recorded an AI follow-up review that raised the score from 65 to 75. It also found stale failure feedback after success. The shared review-state helper clears obsolete failure explanations and preserves the answered question and its paired answer when the result becomes verified. The current regression suite covers those transitions with deterministic input. [Historical record](https://github.com/phosphy-ll/CodeForge/commit/c34800a) · [Review-state helper](../app/verification/review_state.py) · [Regression tests](../tests/test_verification_strategy.py)

## Evidence and defense

The [15-week matrix](PROJECT_TIMELINE.md) maps the approved proposal to code, tests and historical evidence. The [demonstration guide](DEMONSTRATION.md) provides the reproducible API and UI flow. [Testing](TESTING.md) distinguishes the final deck's historical CI from the current branch checks.

## Limitations

The [security notes](SECURITY.md#remaining-limits) summarize evidence semantics, multi-worker rate limiting and provider scope. The [migration report](TESTING.md#database-setup-and-migration-checks) records the legacy baseline problem and the tested Alembic fix. [PR #2](https://github.com/phosphy-ll/CodeForge/pull/2) contains the original Strategy development history.
