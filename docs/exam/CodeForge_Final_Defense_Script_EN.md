# CodeForge final defense script
The speaking assignments are for rehearsal. Use the team worksheet to confirm development contributions.
Planned duration 8:49. Kirill 4:25, Danil 4:24. Backup slides are outside this time.

## 1. CodeForge
**Kirill Kim · 19 seconds**
Welcome. We are Kirill and Danil Kim. CodeForge is a platform that turns a developer goal into tasks and evidence of progress. We will show how we designed the verification system and how we checked its behaviour.
**Terms** verification, evidence
**On screen** Show the public repository cover.

## 2. Why proof matters
**Kirill Kim · 28 seconds**
A developer can watch a tutorial or publish a commit without completing a specific task well. CodeForge helps learners turn a goal into work they can complete. It records submissions and checks evidence. We distinguish public metadata from a task grade because a real commit can still contain incomplete work.
**Terms** metadata, grade, task outcome
**On screen** Point at the distinction between proof and review.

## 3. Aim and method
**Kirill Kim · 29 seconds**
Our aim was to apply patterns from all three GoF categories in a real system. We inspected the earlier release, identified the responsibility for construction, and refactored it before running the existing tests. We added tests for the new creator roles and checked the interface with isolated browser data.
**Terms** baseline, refactoring, regression
**On screen** Show the version tags if asked.

## 4. The learner workflow
**Kirill Kim · 30 seconds**
The dashboard tells the learner where they stand. The roadmap shows milestones and tasks. Today selects the next work from that plan. Verification Lab is a separate place to check a public commit or CI run. These screenshots show the actual local interface with isolated test responses.
**Terms** roadmap, milestone, daily plan
**On screen** Point to Verification Lab as a separate destination.

## 5. System architecture
**Kirill Kim · 32 seconds**
The browser calls a versioned FastAPI API. Services use SQLAlchemy and PostgreSQL for persistent state. The verification service can use GitHub for evidence and the existing AI provider for grading. The submission service owns the path that writes a reviewed result. This boundary is central to the system.
**Terms** API, provider, persistence
**On screen** Show app/api/v1/verification.py and app/services/submission_service.py.

## 6. Pattern inventory
**Kirill Kim · 29 seconds**
Factory Method is our application-owned creational example. Adapter and Facade are structural examples. Strategy is our main behavioral pattern. Several other mechanisms use frameworks or implement only part of a classic pattern. We list those statuses separately so the evidence stays clear.
**Terms** creational, structural, behavioral
**On screen** Open the 23-pattern inventory if asked.

## 7. Factory Method
**Kirill Kim · 35 seconds**
The old service constructed all strategies when it was created. The new service selects a creator. The base creator runs verification by calling an abstract creation method. A concrete creator builds the appropriate product with its own dependencies. For example, GitHubEvidenceCreator passes its HTTP transport to GitHubEvidenceStrategy. The evidence route can use the same design without an AI provider.
**Terms** creator, concrete creator, product, injection
**On screen** Open VerificationCreator and GitHubEvidenceCreator.

## 8. Strategy
**Kirill Kim · 32 seconds**
Strategy is about behaviour. All four products implement verify and return a VerificationResult. A commit strategy checks the public commit identity. An Actions strategy also checks the run, repository and conclusion. AI returns a grade through the existing workflow. Manual review asks for a human decision.
**Terms** strategy, context, result, delegation
**On screen** Show VerificationStrategy and the four products.

## 9. Strategy in source code
**Kirill Kim · 31 seconds**
The service looks up a creator by the mode key. An unknown key stops the request. The creator builds a product and awaits its verify method. The product returns a typed result. The public evidence serializer and the older grade adapter each enforce the contract needed by their caller.
**Terms** dispatch, protocol, contract
**On screen** Open the clickable app/verification/strategy.py link.

## 10. Structural patterns
**Danil Kim · 29 seconds**
The Adapter turns the new result into the score and feedback expected by the old submission workflow. The Facade combines several dashboard reads behind one service method. The auth guard mediates access to routed content through React. The API also checks authentication itself.
**Terms** adapter, facade, proxy
**On screen** Open review_submission and DashboardService.get_dashboard.

## 11. Other mechanisms
**Danil Kim · 29 seconds**
The app shell listens for goal events through the browser. Submission statuses affect behaviour, but CodeForge has no separate GoF state objects. Axios provides a chain of interceptors. Python caching gives us a shared settings accessor in one process. Those mechanisms support the design and have documented limits.
**Terms** event, lifecycle, interceptor, cached accessor
**On screen** Show app shell, review_state.py, api.ts and config.py.

## 12. SOLID and object orientation
**Danil Kim · 34 seconds**
The route and the algorithms have different responsibilities. Adding a product uses the same strategy contract. A result must still satisfy the semantics expected by its consumer. Evidence has a small interface and AI uses a separate provider port. The result encapsulates conversion, the protocol abstracts behaviour, creators inherit the operation and runtime dispatch provides polymorphism.
**Terms** encapsulation, abstraction, inheritance, polymorphism
**On screen** Show VerificationResult, AIReviewPort and the creator subclasses.

## 13. Before and after
**Danil Kim · 31 seconds**
Before, the service built four concrete strategies in its constructor. Now it registers creators and the selected one builds a product on demand. This adds a few classes and makes dependency wiring explicit. An Abstract Factory would be useful for a family of related products. Our system needs one product for each selected mode.
**Terms** eager construction, Simple Factory, Abstract Factory
**On screen** Open the before-and-after comparison.

## 14. Security and evidence
**Danil Kim · 34 seconds**
The API authenticates the learner and validates the request. It applies a user quota and sends bounded requests to a fixed GitHub API. A successful response confirms metadata, and the output still has zero points. A mismatched run fails validation. Upstream outages return a service error without creating a submission or a grade.
**Terms** JWT, quota, bounded response, read-only
**On screen** Open the evidence route and VerificationResult.to_evidence_check.

## 15. Development and team
**Danil Kim · 27 seconds**
The original fifteen-week plan remains in the repository. The earlier academic release records the semester work, and this version adds a creational pattern and new exam materials. Kirill and Danil will confirm their own contributions with evidence in the team worksheet. This presentation split is a rehearsal plan.
**Terms** milestone, evidence matrix, contribution
**On screen** Open the unchanged plan and team worksheet.

## 16. Testing and results
**Danil Kim · 34 seconds**
We ran 56 backend and 12 frontend cases. The backend total includes one multi-step ASGI test and four migration cases. The database was disposable and external responses were controlled. TypeScript and the production frontend build also passed. Our GitHub Actions screenshot shows the technical run that checked the Factory Method change.
**Terms** ASGI, migration, test fixture, CI
**On screen** Point to the real Actions screenshot.

## 17. Findings and next steps
**Danil Kim · 25 seconds**
The exam implementation covers all three required categories while retaining the application’s grading contract. A public verification report has clear limits: it confirms metadata rather than code quality. With multiple server instances we would evaluate a shared quota. We would also measure provider reliability and review outcomes before making broader claims.
**Terms** maintainability, reliability, shared quota
**On screen** Return to the original aim.

## 18. References and access
**Danil Kim · 21 seconds**
The academic release contains the code, report and this presentation. The linked design catalogue gives implementation details, diagrams and alternatives. Our main sources include the GoF book, work on modular design and SOLID, and official security and API documentation. Thank you for your attention. We are ready for questions.
**Terms** references, release, traceability
**On screen** Show the three QR codes.
