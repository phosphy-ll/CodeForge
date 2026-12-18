# Object-oriented principles in CodeForge

## Encapsulation

An object can own the state and operations that protect its invariant. VerificationResult converts its internal result into the public evidence representation.

~~~python
if self.strategy not in {"github", "automated_tests", "manual"} or self.score is not None:
    raise ValueError("Only evidence-only results may use this contract")
if self.evidence_confirmed != (self.state == "evidence_found"):
    raise ValueError("Inconsistent evidence result")
~~~

The caller receives a guarded shape with zero points regardless of the provider payload. Dataclass fields remain accessible, so the invariant is checked at conversion. [VerificationResult](../app/verification/strategy.py)

## Abstraction

A named contract describes the operation a client needs while hiding implementation details.

~~~python
class VerificationStrategy(Protocol):
    async def verify(self, context: VerificationContext) -> VerificationResult: ...
~~~

The creator can await any compatible product. URL parsing, HTTP calls and scoring details live in the implementations. [VerificationStrategy](../app/verification/strategy.py)

## Inheritance

A derived class can reuse or refine base-class behavior.

~~~python
class GitHubEvidenceCreator(VerificationCreator):
    def __init__(self, transport: httpx.AsyncBaseTransport | None = None):
        self._transport = transport

    def create_strategy(self) -> VerificationStrategy:
        return GitHubEvidenceStrategy(self._transport)
~~~

The subclass supplies dependency-aware construction while inheriting the shared verification operation. GitHub products also share the bounded HTTP helper through a separate hierarchy. [Concrete creators](../app/verification/strategy.py)

## Polymorphism

The same operation can dispatch to different implementations according to the runtime object.

~~~python
creator = self._creators.get(strategy)
if creator is None:
    raise ValueError("Unknown verification strategy")
return await creator.verify(context)
~~~

One call can activate an Actions check or return a manual-review requirement. The caller receives the same result abstraction, and downstream callers enforce the result kind. [VerificationService](../app/verification/strategy.py) · [Delegation test](../tests/test_verification_factory_method.py)
