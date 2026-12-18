# CodeForge final defense script
Kirill Kim and Danil Kim, group **SIS 2410-CS**. IITU, Software Design Patterns, 2026. Lecturer Olimzhon Baimuratov.
Slides 1–18 use the supplied PowerPoint speaker notes as the spoken script. The timing is a rehearsal estimate of **8:26**. Slides 19–30 are technical backups.
Current submission: [v1.1.1-academic](https://github.com/phosphy-ll/CodeForge/releases/tag/v1.1.1-academic). The supplied deck’s embedded v1.1.0 links refer to the preserved baseline.

## 1. Proof by Design
**26 seconds (estimate)**

Imagine a student submits a GitHub commit for a programming assignment. The link works and all the tests are green. Would you give the student full marks? That question led us to redesign how CodeForge checks evidence and grades work. Let’s follow one example through the system.

## 2. A roadmap for building a Python API
**27 seconds (estimate)**

Take a learner who wants to build a Python API. CodeForge breaks that goal into milestones and individual tasks. Here, the first milestone covers the basics of a library API. The learner can see which tasks still need work and open the next one directly from the roadmap.

## 3. What does a commit prove?
**27 seconds (estimate)**

Today’s task asks the learner to design a library endpoint. Suppose they submit a commit that changes only the README. GitHub can confirm that this commit exists. A reviewer still needs to check whether the learner actually built the endpoint. We designed the system around that distinction.

## 4. The commit exists. Is the task complete?
**28 seconds (estimate)**

Here is what the learner sees in Verification Lab. The green message means that GitHub returned matching evidence. Look at the fields below it. The task stays open, the score is empty and the learner earns zero points. That is the expected result of a successful evidence check.

## 5. Where CodeForge records a grade
**28 seconds (estimate)**

The Next.js client sends requests to a FastAPI backend. Both paths use the verification service. The evidence route checks public GitHub data and returns a response. The submission service can ask for an AI review and save the grade in PostgreSQL. Only the submission path can change task progress.

## 6. When should the service build a strategy?
**29 seconds (estimate)**

We traced one request through the original service and found that it built all four strategies up front. We compared a dictionary of constructors with a design that gives each mode its own creator. Then we repeated the original tests and added cases to check exactly which product each creator builds.

## 7. Factory Method creates the verifier
**31 seconds (estimate)**

Factory Method answers the question of what to create. The base creator defines the verification step. Each subclass supplies its own implementation of create strategy. For a commit check, the GitHub creator passes an HTTP transport to the new strategy. This also lets our tests supply a controlled GitHub response.

## 8. Strategy defines how to check the work
**29 seconds (estimate)**

Strategy answers a different question. What check should the system perform? A commit check looks up a specific revision. The Actions check also inspects the workflow result. Manual review asks a person to decide. AI review returns a score. Each algorithm accepts the same context and returns the same result type.

## 9. Adapter keeps the grading interface intact
**28 seconds (estimate)**

One caller still expects a dictionary containing a score and feedback. The Adapter lets that caller keep its existing interface. It builds the context, runs the AI strategy and converts the result back into a dictionary. If someone passes an evidence result into that conversion, the code rejects it.

## 10. Facade assembles the dashboard
**28 seconds (estimate)**

The dashboard illustrates our second structural pattern. The browser needs a daily plan, a streak and a rank. It makes one request. Behind that request, the Facade coordinates several services. Unlike the Adapter, which translates a format, the Facade gives the browser a simpler way to use multiple services together.

## 11. How review status changes feedback
**27 seconds (estimate)**

What happens when a learner revises an answer? The first review may ask for changes. If the next attempt passes, CodeForge clears the old failure message and keeps the earlier question with its answer. We call this a partial State implementation because conditional rules still control the transitions.

## 12. What updates, and what stays shared?
**27 seconds (estimate)**

Two mechanisms come from the runtime. When a learner changes a goal, the browser publishes an event. The workspace listens and refreshes its view. That is Observer in practice. Python also caches settings inside a worker. This resembles Singleton, although another worker can have its own settings instance.

## 13. How the browser handles access
**27 seconds (estimate)**

Two more mechanisms help with access. The React guard checks the session before showing the workspace. Axios interceptors add authentication information and handle expired sessions. These resemble Proxy and Chain of Responsibility. A user can bypass a browser screen, so the API checks the token independently on every protected request.

## 14. SOLID in the verification service
**29 seconds (estimate)**

These patterns also illustrate object-oriented design. Creators inherit a common operation. Different strategies respond to the same method, which gives us polymorphism. The result object controls conversion. One limit remains. Adding a fifth public mode also means updating the registry and the validators on both sides of the API.

## 15. What if the workflow belongs to another repo?
**30 seconds (estimate)**

Consider an Actions link from the wrong repository. Even if the workflow passed, the evidence must match the requested repository and commit. The backend checks the user’s quota and limits what it downloads. If GitHub is unavailable, the learner receives a service error and their grade stays unchanged.

## 16. What the automated tests covered
**31 seconds (estimate)**

We ran fifty-six backend tests and twelve frontend tests. One integration case used real authentication tokens and a temporary PostgreSQL database. We supplied controlled responses for GitHub and AI so that we could repeat the test. We also checked that an evidence request left the submission count and rating unchanged.

## 17. What the refactor changed
**28 seconds (estimate)**

Our main design tradeoff is more supporting code. Four creator classes make dependencies clearer, but a dictionary would be shorter if every strategy needed the same inputs. We would next test the dashboard’s side effects directly and check how quotas behave when several server processes handle requests for the same learner.

## 18. When should the learner earn credit?
**26 seconds (estimate)**

So, would we award full marks for that first commit? We would confirm that it exists and ask for a review of the endpoint. The release contains the code and report. The pattern catalogue links each decision to its implementation. Thank you. We welcome your questions.

## 19. How the creator calls a strategy
**Backup**

The creator calls its own creation method. Python resolves the override at runtime, then the creator awaits the new strategy.

## 20. UML class diagram for a GitHub check
**Backup**

The upward links show inheritance and protocol conformance. The lower dependency shows the specific product the GitHub creator constructs. Python uses structural typing for the strategy protocol.

## 21. How the service handles unknown modes
**Backup**

An unsupported key stops dispatch. The caller receives an error before any strategy can run.

## 22. What the evidence response contains
**Backup**

An empty score means that no grading took place. A score of zero would have a different meaning.

## 23. What each object owns
**Backup**

A typed result owns its conversion logic. The creator can call any object that meets the strategy protocol.

## 24. How the dashboard gathers progress
**Backup**

A dashboard read can update streak and rank. Focused tests should check those side effects as well as the returned data.

## 25. What happens after a successful revision?
**Backup**

The follow-up answer stays paired with the original question. The helper handles status values directly, so we classify State as partial.

## 26. How a goal becomes daily work
**Backup**

The daily plan determines what the learner sees today. The separate submission record lets the review process preserve feedback.

## 27. What the integration test verifies
**Backup**

The database and authentication checks are real. Controlled provider responses make success and failure reproducible.

## 28. How the team classified all 23 GoF patterns
**Backup**

We counted each pattern once. The framework group includes similar mechanisms with documented limitations. The remaining fourteen have no application implementation.

## 29. Which patterns are absent?
**Backup**

For example, goals and tasks form a hierarchy, but they have no common operation for leaves and containers. That rules out Composite.

## 30. Where to find the project evidence
**Backup**

The links open the release, design catalogue, tests and requirements matrix. The original fifteen-week plan remains in the repository.
