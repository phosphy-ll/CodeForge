# SOLID principles in CodeForge

The examples below concern the verification and dashboard boundaries. Robert C. Martin’s [Design Principles and Design Patterns](https://wnmurphy.com/assets/pdf/Robert_C._Martin_-_2000_-_Principles_and_Patterns.pdf) provides the terminology. Liskov and Wing provide the behavioural basis for substitution.

## Single responsibility

A module should have a coherent reason to change. The route authenticates and enforces quota. Products interpret evidence. The submission service owns grading and writes through repositories.

~~~python
result = await service.verify(
    data.strategy,
    VerificationContext(
        user=current_user,
        submission_link=data.submission_link,
        workflow_run_id=data.workflow_run_id,
    ),
)
~~~

A provider response can change without moving quota or write logic into a strategy. The route still owns the schema and HTTP status translation together, and VerificationService also exposes legacy methods. [API](../app/api/v1/verification.py) · [Submission service](../app/services/submission_service.py) · [Repositories](../app/repositories/)

## Open/closed

Stable algorithms should remain reusable when an additional verification implementation is introduced.

~~~python
class ManualReviewCreator(VerificationCreator):
    def create_strategy(self) -> VerificationStrategy:
        return ManualReviewStrategy()
~~~

A new algorithm adds a product and creator through the same contract. Exposing it publicly also requires registration, an API schema choice and matching frontend validation. The system has a deliberate composition root. [Creation and delegation](../app/verification/strategy.py) · [Frontend contract](../codeforge-frontend/src/lib/evidence-verification.ts)

## Liskov substitution

Clients of an abstraction can substitute implementations while keeping the abstraction’s behavioural guarantees.

~~~python
class VerificationStrategy(Protocol):
    async def verify(self, context: VerificationContext) -> VerificationResult: ...
~~~

All four products return a result through this operation. Only an AI result can be converted to a legacy grade. A commit strategy therefore substitutes for AI at the verification interface, while the grading consumer requires the stronger AI-specific result contract. Runtime serializers and tests guard semantics that a return annotation cannot express. [Contract](../app/verification/strategy.py) · [Contract cases](../tests/test_verification_strategy.py) · [Liskov and Wing](https://www.cs.cmu.edu/afs/cs/usr/wing/www/publications/LiskovWing94.pdf)

## Interface segregation

Clients should depend on operations they use. Evidence products implement a one-operation contract. The AI compatibility path uses a separate port.

~~~python
class AIReviewPort(Protocol):
    async def review_submission(self, **kwargs: Any) -> dict[str, Any]: ...
    async def precheck_submission(self, user: Any, **kwargs: Any) -> dict[str, Any]: ...
~~~

Manual review and GitHub evidence never implement precheck. The two AI operations share a port because the existing submission caller uses both. Keyword dictionaries weaken static validation at this compatibility boundary. [Protocols and adapter](../app/verification/strategy.py)

## Dependency inversion

High-level orchestration works through abstractions. Dependency injection supplies the provider or HTTP transport.

~~~python
async def verify(self, context: VerificationContext) -> VerificationResult:
    return await self.create_strategy().verify(context)
~~~

The creator operation uses VerificationStrategy. A MockTransport can drive real product behavior in tests. The composition code still chooses concrete creators and production instantiation still occurs in the submission service. [Creator](../app/verification/strategy.py) · [Factory tests](../tests/test_verification_factory_method.py)
