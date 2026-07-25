import uuid
from datetime import datetime, timezone
from sqlalchemy import String, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class NistMapping(Base):
    __tablename__ = "nist_mappings"

    id: Mapped[str] = mapped_column(
        String(36), primary_key=True, default=lambda: str(uuid.uuid4())
    )
    lab_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("labs.id"), nullable=False
    )
    function: Mapped[str] = mapped_column(
        String(20), nullable=False
    )
    category: Mapped[str] = mapped_column(String(50), nullable=False, default="")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )

    lab: Mapped["Lab"] = relationship(back_populates="nist_mappings")
