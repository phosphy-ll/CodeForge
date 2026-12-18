# Design alternatives and architectural comparison

| Comparison | Distinction and appropriate use | CodeForge choice and trade-off |
| --- | --- | --- |
| Strategy and State | Strategy selects an algorithm for an operation. State changes an object's actions over its lifetime, often with state objects and explicit transitions. | Request strategy selection fits evidence. Submission transitions span attempts, scores, feedback and persistence. Named statuses and a focused explanation helper preserve a visible write path. State objects would need a demonstrated gain and a full transition matrix. |
| Strategy and Template Method | Strategy delegates to a composed algorithm. Template Method fixes an algorithm's skeleton in a base class and exposes subclass hooks. | The verification algorithms have different input and result semantics. Shared GitHub I/O is a helper. The creator's overridable construction hook supports Factory Method without imposing a shared verification algorithm. |
| Factory Method and Abstract Factory | Factory Method lets a creator override construction of one product used by its own operation. Abstract Factory creates a family of related products with a consistent variant. | Each creator builds one strategy. The system has no parallel family of clients, formatters and repositories that must change together. |
| Factory Method and Simple Factory | A simple factory centralizes selection and construction in one function or object. Factory Method allows derived creators to define construction. | The small registry selects creators. Each creator owns dependency wiring and inherits the product-using operation. This adds classes while keeping concrete creation out of dispatch and allowing direct tests. |
| Adapter and Facade | An adapter translates an existing interface. A facade offers a simpler entry point over several operations. | The review adapter retains its caller's argument and result shape. The dashboard facade assembles repositories and services behind one route. Contract conversions still need regression coverage. |
| Adapter and Proxy | An adapter changes the caller-facing API. A proxy mediates access to another operation or component. | Legacy review translates data. The React auth guard gates content, while FastAPI checks access independently. The wrapper is framework-based and remains a UI mechanism. |
| Observer and Mediator | Observer broadcasts to subscribed listeners. A mediator coordinates related peers through a central collaborator. | Goal mutations dispatch browser events so the shell can refresh its derived state. Loose coupling suits a one-way notification. String event names and lost in-memory events are trade-offs. |
| Chain of Responsibility and conditional validation | A chain composes independently ordered handlers, which can stop or pass a request. Straight-line guards show a fixed sequence in the operation. | Axios provides a framework-level chain. The evidence route's small fixed guard sequence stays explicit. Introducing a standalone security chain would obscure order and add change risk. |

## Before and after

| Aspect | Academic release v1.0.0 | Final exam extension |
| --- | --- | --- |
| Strategy construction | VerificationService eagerly instantiated four concrete products. | VerificationService selects a creator. The shared creator operation requests one product through an overridable creation method. Evidence-only service instances never register AI. |
| Provider dependencies | Service passed AI and HTTP transport into product constructors. | Concrete creators own product wiring. AI and transport are still injected through the existing service constructor. |
| Operations and invariants | Four modes, separate evidence and grade serializers. | Four modes and the same API shapes, result invariants and grading rules. |
| Checks | Existing Strategy, staging and migration coverage. | Six focused Factory Method cases establish product types, dependency forwarding, independent construction, contract delegation and the absence of an AI creator in evidence-only service. |

The comparison uses observable responsibilities and test cases. Latency, throughput and complexity improvement percentages were not measured. [Before](https://github.com/phosphy-ll/CodeForge/blob/v1.0.0-academic/app/verification/strategy.py) · [After](../app/verification/strategy.py) · [Tests](../tests/test_verification_factory_method.py)
