# Design patterns in CodeForge

The [approved project plan](CodeForge_15_Week_Project_Plan_Revised.docx) commits to **Strategy**. This inventory also records patterns and related structures in the existing application. *Framework-based* means runtime or library infrastructure provides the mechanism. *Partially implemented* means the code has part of the GoF structure but omits a defining element.

| Category | GoF pattern | Status | Evidence and rationale |
| --- | --- | --- | --- |
| Creational | Factory Method | Not Implemented | The [Strategy registry](../app/verification/strategy.py) constructs concrete objects directly. There is no overridable product-creation method. |
| Creational | Abstract Factory | Not Implemented | There is no interchangeable factory for families of related products. |
| Creational | Builder | Not Implemented | The [goal workflow](../codeforge-frontend/src/app/goals/new/page.tsx) collects form data in steps. It has no builder abstraction for constructing a product. |
| Creational | Prototype | Not Implemented | Product creation does not rely on cloning registered prototype objects. |
| Creational | Singleton | Framework-based Implementation | Python's [cached settings accessor](../app/core/config.py) reuses a settings value per process. Instantiating `Settings` independently is possible. |
| Structural | Adapter | Fully Implemented | [The verification compatibility methods](../app/verification/strategy.py) translate the Strategy model into the interface used by `SubmissionService`. |
| Structural | Bridge | Not Implemented | The algorithm interface supports interchangeable behavior through Strategy. No orthogonal abstraction and implementation hierarchies are present. |
| Structural | Composite | Not Implemented | [Goals](../app/models/goal.py), [milestones](../app/models/milestone.py) and [tasks](../app/models/task.py) form a data hierarchy. Leaves and containers expose different interfaces. |
| Structural | Decorator | Not Implemented | Python decorators register routes or apply standard helpers. There is no application-owned, substitutable object wrapper that adds behavior recursively. |
| Structural | Facade | Fully Implemented | [`DashboardService.get_dashboard`](../app/services/dashboard_service.py) exposes one dashboard operation over repositories and services. |
| Structural | Flyweight | Not Implemented | The application has no shared pool that separates intrinsic object state from per-use state. |
| Structural | Proxy | Framework-based Implementation | [AuthGuard](../codeforge-frontend/src/components/auth/auth-guard.tsx) provides proxy-like access control around routed content using React and Next.js. The API performs the actual authorization. |
| Behavioral | Chain of Responsibility | Framework-based Implementation | [FastAPI middleware](../app/core/middleware.py) delegates with `call_next`. [Axios interceptors](../codeforge-frontend/src/lib/api.ts) handle requests and authentication responses. |
| Behavioral | Command | Not Implemented | Route handlers and button callbacks run actions directly. They do not create command objects for a common invoker. |
| Behavioral | Interpreter | Not Implemented | [Evidence validation](../app/verification/strategy.py) parses URL structure. It does not implement a language interpreter. |
| Behavioral | Iterator | Not Implemented | Collection traversal uses the host language and libraries. There is no application-defined iterator abstraction. |
| Behavioral | Mediator | Not Implemented | Services coordinate their own workflows. There is no separate mediator for peer objects or components. |
| Behavioral | Memento | Not Implemented | Storing UI state or database rows does not provide an originator, caretaker and restoration protocol. |
| Behavioral | Observer | Framework-based Implementation | CodeForge publishes [goal-change events](../codeforge-frontend/src/app/goals/new/page.tsx). The [app shell](../codeforge-frontend/src/components/layout/app-shell.tsx) subscribes via the browser's `EventTarget`. |
| Behavioral | State | Partially Implemented | [Submission review](../app/services/submission_service.py) and [feedback transitions](../app/verification/review_state.py) branch on explicit lifecycle states. There are no interchangeable state objects. |
| Behavioral | Strategy | Fully Implemented | [One protocol, one selecting service and four concrete algorithms](../app/verification/strategy.py). |
| Behavioral | Template Method | Not Implemented | The two GitHub strategies share a transport helper. The base class does not define a verification skeleton that subclasses complete. |
| Behavioral | Visitor | Not Implemented | There is no double-dispatch visit operation over a collection of element types. |

## Strategy and Adapter

Strategy solves algorithm selection without scattering special cases across submission handling and the evidence API. The [report includes the UML, four roles and request flow](verification-strategy.md#strategy-uml). The AI path also needs structural adaptation because `SubmissionService` expects a legacy feedback dictionary. The adapter lives in `VerificationService`; it uses the AI Strategy and then converts its result back to that contract.

```python
async def review_submission(self, **kwargs: Any) -> dict[str, Any]:
    """Compatibility adapter for CodeForge's existing AI review code path."""
    outcome = await self.verify("ai", VerificationContext(**kwargs))
    return outcome.to_legacy_review()
```

```mermaid
sequenceDiagram
    participant S as SubmissionService
    participant V as VerificationService adapter
    participant A as AIReviewStrategy
    S->>V: review_submission with existing fields
    V->>A: verify with VerificationContext
    A-->>V: VerificationResult
    V-->>S: Legacy review dictionary
```

When a learner sends a submission, the service calls the adapter and receives the established review fields. This keeps callers compatible while isolating algorithm selection. The extra mapping boundary requires tests for both directions, including refusal to convert evidence-only results into grades. [Source](../app/verification/strategy.py) · [Compatibility tests](../tests/test_verification_strategy.py) · [Staging check](../tests/test_verification_staging.py)

## Facade

The dashboard needs several progress and account values together. The endpoint calls one facade operation, `DashboardService.get_dashboard`, which gathers the data and returns the model used by the frontend. This gives the UI one request to make. The aggregation service owns the query cost and the response schema.

```mermaid
classDiagram
    class DashboardService {
        +get_dashboard(user_id)
    }
    DashboardRoute --> DashboardService : calls
    DashboardService --> DailyService : gets plans
    DashboardService --> StreakService : syncs progress
```

The existing dashboard browser check used fixture responses. The verification suite has no dedicated test of dashboard aggregation. [Route](../app/api/v1/dashboard.py) · [Facade source](../app/services/dashboard_service.py) · [Test scope](TESTING.md)

## State-related logic

Submission review uses explicit labels such as `needs_revision` and `verified`. `apply_review_explanations` applies state-dependent rules when a review finishes. For example, a successful follow-up clears obsolete failure fields and preserves the original question and its answer. Keeping these rules in a shared helper prevents divergence between review paths. Adding new states can still require changes to conditional logic because state-specific behavior is not encapsulated in objects.

```mermaid
stateDiagram-v2
    [*] --> needs_revision : review requests changes
    needs_revision --> verified : successful follow-up
```

[Transition helper](../app/verification/review_state.py) · [Submission service](../app/services/submission_service.py) · [Follow-up regression cases](../tests/test_verification_strategy.py)
