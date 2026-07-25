import uuid
from datetime import datetime, date, timezone
from sqlalchemy import String, DateTime, Date, Float, JSON, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class History(Base):
    __tablename__ = "history"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    organization_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("organizations.id"), nullable=False
    )
    date: Mapped[date] = mapped_column(Date, nullable=False)
    overall_score: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    attack_coverage: Mapped[dict] = mapped_column(JSON, nullable=True, default=dict)
    nist_scores: Mapped[dict] = mapped_column(JSON, nullable=True, default=dict)

    organization: Mapped["Organization"] = relationship(back_populates="history")
