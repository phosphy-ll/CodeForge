import asyncio

import httpx
import pytest

from app.verification.strategy import (
    AIReviewCreator,
    AIReviewStrategy,
    AutomatedTestsEvidenceCreator,
    AutomatedTestsEvidenceStrategy,
    GitHubEvidenceCreator,
    GitHubEvidenceStrategy,
    ManualReviewCreator,
    ManualReviewStrategy,
    VerificationContext,
    VerificationCreator,
    VerificationResult,
    VerificationService,
)


@pytest.mark.parametrize(
    ("creator_type", "product_type"),
    [
        (AIReviewCreator, AIReviewStrategy),
        (GitHubEvidenceCreator, GitHubEvidenceStrategy),
        (AutomatedTestsEvidenceCreator, AutomatedTestsEvidenceStrategy),
        (ManualReviewCreator, ManualReviewStrategy),
    ],
)
def test_concrete_creators_build_independent_products(creator_type, product_type):
    dependency = object() if creator_type is AIReviewCreator else httpx.MockTransport(
        lambda request: httpx.Response(500)
    )
    creator = creator_type() if creator_type is ManualReviewCreator else creator_type(dependency)
    first = creator.create_strategy()
    assert isinstance(first, product_type)
    assert creator.create_strategy() is not first
    if isinstance(first, AIReviewStrategy):
        assert first.ai_service is dependency
    elif isinstance(first, (GitHubEvidenceStrategy, AutomatedTestsEvidenceStrategy)):
        assert first.transport is dependency


def test_creator_operation_calls_the_product_through_its_contract():
    context = VerificationContext(task_title="Explain an endpoint")
    result = VerificationResult("manual", "requires_review", "Reviewer decision required.")

    class Product:
        async def verify(self, supplied_context):
            assert supplied_context is context
            return result

    class Creator(VerificationCreator):
        def create_strategy(self):
            return Product()

    assert asyncio.run(Creator().verify(context)) is result


def test_evidence_only_service_does_not_offer_ai_grading():
    service = VerificationService(ai_service=None)
    with pytest.raises(ValueError, match="Unknown verification strategy"):
        asyncio.run(service.verify("ai", VerificationContext()))

    result = asyncio.run(service.verify("manual", VerificationContext())).to_evidence_check()
    assert result["state"] == "requires_review"
    assert result["task_verified"] is False
    assert result["points_awarded"] == 0
