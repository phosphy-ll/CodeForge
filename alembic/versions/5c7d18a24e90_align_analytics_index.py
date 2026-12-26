"""Align the historical analytics migration with the frozen local baseline."""

from alembic import op

revision = "5c7d18a24e90"
down_revision = "b84a9b9d8e4f"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_index("ix_analytics_events_user_id", "analytics_events", ["user_id"], if_not_exists=True)


def downgrade() -> None:
    # The index is already part of the frozen baseline. Preserve pre-existing indexes.
    pass
