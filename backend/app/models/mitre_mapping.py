import uuid
from datetime import datetime, timezone
from sqlalchemy import String, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class MitreMapping(Base):
    __tablename__ = "mitre_mappings"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    lab_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("labs.id"), nullable=False
    )
    tactic: Mapped[str] = mapped_column(String(100), nullable=False)
    tactic_id: Mapped[str] = mapped_column(String(10), nullable=False)
    technique: Mapped[str] = mapped_column(String(255), nullable=False)
    technique_id: Mapped[str] = mapped_column(String(20), nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    lab: Mapped["Lab"] = relationship(back_populates="mitre_mappings")
