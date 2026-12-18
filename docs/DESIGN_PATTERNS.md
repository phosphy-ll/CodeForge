# Design patterns in CodeForge

The [approved project plan](CodeForge_15_Week_Project_Plan_Revised.docx) commits to **Strategy**. This inventory also records patterns and related structures in the existing application. *Framework-based* means runtime or library infrastructure provides the mechanism. *Partially implemented* means the code has part of the GoF structure but omits a defining element.

- **Fully implemented** — [Factory Method](#factory-method), [Strategy](#strategy), [Adapter](#adapter), [Facade](#facade).
- **Partially implemented** — [State](#state).
- **Framework-based** — [Singleton](#singleton), [Proxy](#proxy), [Chain of Responsibility](#chain-of-responsibility), [Observer](#observer).

| Category | GoF pattern | Status | Evidence and rationale |
| --- | --- | --- | --- |
| Creational | Factory Method | Fully Implemented | [VerificationCreator.create_strategy](../app/verification/strategy.py) is overridden by four concrete creators. The inherited operation uses the returned product. |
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
| Behavioral | Chain of Responsibility | Framework-based Implementation | [FastAPI middleware](../app/core/middleware.py) defines a `call_next` handler that is currently unregistered. Active [Axios interceptors](../codeforge-frontend/src/lib/api.ts) handle requests and authentication responses. |
| Behavioral | Command | Not Implemented | Route handlers and button callbacks run actions directly. They do not create command objects for a common invoker. |
| Behavioral | Interpreter | Not Implemented | [Evidence validation](../app/verification/strategy.py) parses URL structure. It does not implement a language interpreter. |
| Behavioral | Iterator | Not Implemented | Collection traversal uses the host language and libraries. There is no application-defined iterator abstraction. |
| Behavioral | Mediator | Not Implemented | Services coordinate their own workflows. There is no separate mediator for peer objects or components. |
| Behavioral | Memento | Not Implemented | Storing UI state or database rows does not provide an originator, caretaker and restoration protocol. |
| Behavioral | Observer | Framework-based Implementation | CodeForge publishes [goal-change events](../codeforge-frontend/src/app/goals/new/page.tsx). The [app shell](../codeforge-frontend/src/components/layout/app-shell.tsx) subscribes via the browser's `EventTarget`. |
| Behavioral | State | Partially Implemented | [Submission review](../app/services/submission_service.py) and [feedback transitions](../app/verification/review_state.py) branch on explicit lifecycle states. There are no interchangeable state objects. |
| Behavioral | Strategy | Fully Implemented | [One protocol, one selecting service and four concrete algorithms](../app/verification/strategy.py). |
| Behavioral | Template Method | Not Implemented | The GitHub strategies share an I/O helper. The creator operation has a construction hook, while complete verification algorithms still execute through composed strategies. |
| Behavioral | Visitor | Not Implemented | There is no double-dispatch visit operation over a collection of element types. |

## Factory Method

**Creational · Fully Implemented.** A creator defines an operation that uses a product and allows subclasses to choose how to construct that product. The earlier service instantiated every strategy in its constructor. Separating construction avoids giving evidence-only callers an AI product they cannot use and gives each provider dependency an explicit owner.

~~~mermaid
classDiagram
    class VerificationCreator {
        <<abstract>>
        +create_strategy() VerificationStrategy
        +verify(context) VerificationResult
    }
    VerificationService --> VerificationCreator : dispatches by mode
    VerificationCreator <|-- AIReviewCreator
    VerificationCreator <|-- GitHubEvidenceCreator
    VerificationCreator <|-- AutomatedTestsEvidenceCreator
    VerificationCreator <|-- ManualReviewCreator
    VerificationCreator --> VerificationStrategy : creates and calls
    AIReviewCreator ..> AIReviewStrategy
    GitHubEvidenceCreator ..> GitHubEvidenceStrategy
    AutomatedTestsEvidenceCreator ..> AutomatedTestsEvidenceStrategy
    ManualReviewCreator ..> ManualReviewStrategy
~~~

~~~python
class VerificationCreator(ABC):
    @abstractmethod
    def create_strategy(self) -> VerificationStrategy:
        ...

    async def verify(self, context: VerificationContext) -> VerificationResult:
        return await self.create_strategy().verify(context)


class GitHubEvidenceCreator(VerificationCreator):
    def __init__(self, transport: httpx.AsyncBaseTransport | None = None):
        self._transport = transport

    def create_strategy(self) -> VerificationStrategy:
        return GitHubEvidenceStrategy(self._transport)
~~~

1. The service composes creators with its optional AI provider and optional HTTP transport.
2. The mode selects a creator. The authenticated evidence route constructs an evidence-only service.
3. The inherited creator operation invokes the concrete creation method and awaits the strategy via the shared protocol.
4. The caller converts the result at the appropriate evidence or grading boundary.

**Use and benefit.** Only the selected strategy is instantiated. Evidence checks never need the AI port. Both GitHub products can be created with a test transport. The legacy grading adapter uses the same creator operation for AI.

**Trade-offs and alternatives.** Four small creator classes and a registry add a layer of indirection. A constructor dictionary is shorter for homogeneous dependencies. Abstract Factory would be useful if a provider required a family of interchangeable products. Neither alternative provides the exact creator operation used here. [Implementation](../app/verification/strategy.py) · [Factory cases](../tests/test_verification_factory_method.py) · [ASGI integration](../tests/test_verification_staging.py)

## Strategy

**Behavioral · Fully Implemented.** The evidence endpoint selects a verification algorithm at runtime. The asynchronous protocol keeps algorithm selection in one place while each strategy owns its decision. The AI, commit, Actions and manual implementations share the same context and result types.

~~~python
async def verify(self, strategy: str, context: VerificationContext) -> VerificationResult:
    creator = self._creators.get(strategy)
    if creator is None:
        raise ValueError("Unknown verification strategy")
    return await creator.verify(context)
~~~

~~~mermaid
classDiagram
    class VerificationStrategy {
        <<interface>>
        +verify(context) VerificationResult
    }
    VerificationService --> VerificationCreator : selects and calls
    VerificationCreator --> VerificationStrategy : delegates verification
    VerificationStrategy <|.. AIReviewStrategy
    VerificationStrategy <|.. GitHubEvidenceStrategy
    VerificationStrategy <|.. AutomatedTestsEvidenceStrategy
    VerificationStrategy <|.. ManualReviewStrategy
~~~

**In use.** Selecting Actions in Verification Lab sends the strategy key and evidence context. The service delegates to the Actions implementation, which checks the run and its commit. The API turns the result into the evidence response. The same context also delegates AI scoring from the separate submission path.

**Advantages.** Selection is isolated from verification. Each algorithm can be tested with its own inputs and provider fixtures, and a change to the Actions check leaves the AI algorithm independent.

**Limits and evidence.** Adding a public strategy means updating the registry, API schema and browser response validator. GitHub evidence only establishes metadata. Unit cases verify selection and result states, and staging exercises the endpoint with JWT and PostgreSQL. [Implementation](../app/verification/strategy.py) · [Endpoint](../app/api/v1/verification.py) · [Tests](../tests/test_verification_strategy.py) · [Staging](../tests/test_verification_staging.py)

**Alternative.** A fixed algorithm template would fit modes that share the same verification stages. Here the modes own different decisions and dependency needs.

## Adapter

**Structural · Fully Implemented.** The established submission service expects a dictionary of review values. The compatibility method converts its existing inputs into a Strategy context and maps the scored result back into the established shape. The adapter role lives in the verification service.

~~~python
async def review_submission(self, **kwargs: Any) -> dict[str, Any]:
    """Compatibility adapter for CodeForge's existing AI review code path."""
    outcome = await self.verify("ai", VerificationContext(**kwargs))
    return outcome.to_legacy_review()
~~~

~~~mermaid
sequenceDiagram
    participant S as SubmissionService
    participant V as VerificationService adapter
    participant A as AIReviewStrategy
    S->>V: review_submission with legacy arguments
    V->>A: verify with VerificationContext
    A-->>V: Scored VerificationResult
    V-->>S: Legacy review dictionary
~~~

**In use.** On AI review, the submission service receives the same mapping it already uses for scores and feedback. Proof inspection stays on the separate evidence serializer. The compatibility method for precheck forwards that operation to the existing AI service.

**Advantages.** Existing callers retain their review contract while verification algorithms share a typed result. The conversion also gives the backend a single place to enforce the grading boundary.

**Limits and evidence.** The mapping is coupled to both contracts, so new review fields need compatibility coverage. An evidence-only result raises an error if passed to the legacy grade conversion. The unit suite verifies mapping and precheck behavior, and staging exercises the adapter with a deterministic AI fixture. [Adapter](../app/verification/strategy.py) · [Caller](../app/services/submission_service.py) · [Tests](../tests/test_verification_strategy.py)

**Alternative.** A coordinated rewrite of every submission caller could expose VerificationResult directly. Compatibility keeps the change localized.

## Facade

**Structural · Fully Implemented.** The dashboard API presents one operation for an overview assembled from user, rank, streak, goal and daily-plan data. The endpoint delegates the orchestration to a service.

~~~python
@router.get("/dashboard")
async def get_dashboard(
    db: DbSession,
    current_user: Annotated[User, Depends(get_current_user)],
):
    service = DashboardService(db)
    return await service.get_dashboard(current_user.id)
~~~

~~~mermaid
classDiagram
    DashboardRoute --> DashboardService : delegates
    DashboardService --> DailyService : assembles plans
    DashboardService --> StreakService : syncs progress
    DashboardService --> RankService : updates rank
    DashboardService --> StreakRepository : reads streak
~~~

**In use.** The dashboard opens with one API request. The facade resolves the user's date and plan, syncs the streak and rank, and assembles the dashboard response.

**Advantages.** Clients depend on one overview contract and can render a coordinated result without issuing separate requests for goals, plans, rank and streak.

**Limits and evidence.** Aggregation puts query cost and sequencing in one service. The call also updates rank and streak, so consumers should understand the side effects. The prior browser check used a fixture response. There is no focused aggregation test in the verification suite. [Route](../app/api/v1/dashboard.py) · [Facade](../app/services/dashboard_service.py) · [Testing scope](TESTING.md)

**Alternative.** Separate dashboard API calls would let the client compose reads independently but would duplicate orchestration across clients.

## State

**Behavioral · Partially Implemented.** Submission status controls which feedback is retained or shown when review completes. The shared helper codifies the transitions. The state is a stored label, with conditional rules in the service and helper.

~~~python
if status == "verified":
    submission.why_not_verified = None
    submission.improvement_steps = None
else:
    submission.why_not_verified = why_not_verified
~~~

~~~mermaid
stateDiagram-v2
    submitted --> needs_revision : further proof needed
    submitted --> verified : passing review
    needs_revision --> verified : passing follow-up
    needs_revision --> needs_revision : further revision needed
~~~

**In use.** When a follow-up passes, the helper clears obsolete failure explanations and preserves the original question paired with the stored answer. The task detail page displays the updated status and history.

**Advantages.** Sharing the transition rules gives first reviews and follow-ups consistent feedback fields. Explicit status labels make the history intelligible in both storage and the UI.

**Limits and evidence.** There are no interchangeable state objects or a context that delegates state-specific operations to them. A new state can require changes in more than one branch. Unit cases cover first review and follow-up transitions. [Helper](../app/verification/review_state.py) · [Review service](../app/services/submission_service.py) · [Regression tests](../tests/test_verification_strategy.py)

**Alternative.** A context with one object per state could centralise repeated state-specific actions. Current transition decisions depend on review data and transaction ordering, so that refactor needs a broader behaviour matrix.

## Singleton

**Creational · Framework-based Implementation.** The settings accessor uses the Python standard library's cache to share a settings object across callers in one process. Services get consistent environment-derived configuration without reparsing it on each call.

~~~python
@lru_cache
def get_settings() -> Settings:
    return Settings()
~~~

~~~mermaid
sequenceDiagram
    participant A as API module
    participant C as Cached settings accessor
    participant S as Settings
    participant D as Database session module
    A->>C: get_settings()
    C->>S: Construct on cache miss
    C-->>A: Settings object
    D->>C: get_settings()
    C-->>D: Cached settings object
~~~

**In use.** The API and database modules load the same configuration accessor. Staging starts a separate test process with its own configuration before importing the application.

**Advantages.** Callers read the same validated configuration within a worker, and the process avoids repeatedly loading and validating environment settings.

**Limits and evidence.** The cache is process-local. Separate workers hold separate instances, callers can construct `Settings` directly, and environment changes after initialization require a fresh process or explicit cache management. Staging exercises test-only loading. There is no direct identity test in the current suite. [Accessor](../app/core/config.py) · [Database configuration](../app/db/session.py) · [CI settings](../.github/workflows/verification-strategy-tests.yml)

**Alternative.** Explicit settings injection would provide a narrower dependency for services and simpler isolated overrides. Process cache scope remains appropriate for existing settings access.

## Proxy

**Structural · Framework-based Implementation.** The React `AuthGuard` stands between a user and routed workspace children. It uses Next.js navigation and an authentication request to decide whether to render the children or send the user to sign in.

~~~tsx
const token = getAccessToken();

if (!token) {
  router.replace("/login");
  return;
}

try {
  await getMe();
  setLoading(false);
} catch {
  logout();
}
~~~

~~~mermaid
sequenceDiagram
    participant U as Browser
    participant G as AuthGuard
    participant A as Authentication API
    participant P as Protected page
    U->>G: Open workspace route
    alt Missing token
        G-->>U: Redirect to login
    else Token available
        G->>A: getMe
        A-->>G: Account or rejection
        opt Account accepted
            G->>P: Render children
        end
    end
~~~

**In use.** Opening Today directly first passes through the guard. The workspace renders once the account check resolves. API routes validate their own JWT and permissions independently.

**Advantages.** Workspace pages share sign-in and loading behavior, so individual pages can focus on the workspace feature.

**Limits and evidence.** Client routing is a presentation boundary. The server authorization dependency provides protection for direct API calls. The browser regression covered the sign-in redirect, and staging covers rejected missing, invalid and inactive-user credentials at the evidence endpoint. [Guard](../codeforge-frontend/src/components/auth/auth-guard.tsx) · [Server dependency](../app/api/deps.py) · [Staging](../tests/test_verification_staging.py)

**Alternative.** Server-side route protection is useful for presentation boundaries. API authorisation is independently required even when the browser guard is active.

## Chain of Responsibility

**Behavioral · Framework-based Implementation.** The browser HTTP client registers handlers with Axios. Each handler accepts the current request or response and returns it, rejects it, or retries it. Axios composes the registered handlers.

~~~ts
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);
~~~

~~~mermaid
sequenceDiagram
    participant UI as Workspace page
    participant Q as Axios request handler
    participant API as FastAPI
    participant R as Axios response handler
    UI->>Q: Request
    Q->>API: Request with Bearer token when available
    API-->>R: Response or error
    alt Eligible 401
        R->>API: Refresh and retry once
    else Ordinary response or final failure
        R-->>UI: Forward outcome
    end
~~~

**In use.** A request from Verification Lab gains a Bearer header. The response interceptor only handles eligible authentication failures. It excludes its own refresh request from recursive retry and shares the result of a refresh with queued callers.

**Advantages.** Header injection and token refresh work through one HTTP client. Screens use ordinary request calls, and the refresh queue can share one refresh result among concurrent failures.

**Limits and evidence.** The chain is Axios infrastructure and the refresh queue lives in the current client instance. There is no dedicated interceptor-order or refresh-race test in the academic suite. The repository also defines a Starlette `call_next` example in `RequestContextMiddleware`, which the current application does not register. [Active interceptors](../codeforge-frontend/src/lib/api.ts) · [Middleware definition](../app/core/middleware.py) · [App assembly](../app/main.py)

**Alternative.** Fixed checks are easiest to inspect as explicit ordered guards. A custom chain would only pay off if alternate handler combinations were required.

## Observer

**Behavioral · Framework-based Implementation.** The browser's `window` event target lets the goal workflow notify interested components without calling or importing them. The app shell registers its own callback and removes it when the effect ends.

~~~ts
window.addEventListener("codeforge:goal-created", loadGoalState);
window.addEventListener("codeforge:goal-updated", loadGoalState);
window.addEventListener("codeforge:goal-deleted", loadGoalState);

return () => {
  window.removeEventListener("codeforge:goal-created", loadGoalState);
  window.removeEventListener("codeforge:goal-updated", loadGoalState);
  window.removeEventListener("codeforge:goal-deleted", loadGoalState);
};
~~~

~~~mermaid
sequenceDiagram
    participant G as Goal wizard
    participant W as Window EventTarget
    participant S as AppShell observer
    S->>W: Subscribe to goal events
    G->>W: Dispatch goal-created
    W->>S: Invoke loadGoalState
    S->>S: Refresh active goal state
    S->>W: Remove listeners on cleanup
~~~

**In use.** Creating a goal dispatches a notification. The open app shell refreshes goal state, which controls the onboarding experience. The publisher need not know which subscribers exist.

**Advantages.** Goal mutations and app-shell refreshes stay decoupled. Components can subscribe when they mount and remove their listeners when they no longer need updates.

**Limits and evidence.** Events reach listeners on that window, have no replay guarantee, and depend on shared event names. The setup flow was exercised with browser fixtures. The academic test suite has no isolated event-dispatch test. [Publisher](../codeforge-frontend/src/app/goals/new/page.tsx) · [Subscriber](../codeforge-frontend/src/components/layout/app-shell.tsx) · [Testing scope](TESTING.md)

**Alternative.** A shared state store could make delivery and state introspection more explicit. For local goal changes the browser event provides a small integration.
