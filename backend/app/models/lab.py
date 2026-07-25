import uuid
from datetime import datetime, timezone
from sqlalchemy import String, DateTime, Text, Integer, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base
import enum


class LabDifficulty(str, enum.Enum):
    beginner = "beginner"
    intermediate = "intermediate"
    advanced = "advanced"
    expert = "expert"


class Lab(Base):
    __tablename__ = "labs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=False)
    difficulty: Mapped[LabDifficulty] = mapped_column(
        SAEnum("beginner", "intermediate", "advanced", "expert", name="lab_difficulty_enum"),
        nullable=False,
    )
    estimated_time: Mapped[int] = mapped_column(Integer, nullable=False, default=60)
    description: Mapped[str] = mapped_column(Text, nullable=False, default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    results: Mapped[list["UserResult"]] = relationship(back_populates="lab")
    mitre_mappings: Mapped[list["MitreMapping"]] = relationship(back_populates="lab")
    nist_mappings: Mapped[list["NistMapping"]] = relationship(back_populates="lab")
