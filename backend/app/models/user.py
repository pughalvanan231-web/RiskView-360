import uuid
from datetime import datetime, timezone
from sqlalchemy import String, DateTime, Float, Date, ForeignKey, Enum as SAEnum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base
import enum


class UserRole(str, enum.Enum):
    admin = "admin"
    ciso = "ciso"
    manager = "manager"
    team_lead = "team_lead"
    employee = "employee"


class EmployeeRole(str, enum.Enum):
    soc_analyst = "SOC Analyst"
    security_engineer = "Security Engineer"
    cloud_security_engineer = "Cloud Security Engineer"
    devsecops_engineer = "DevSecOps Engineer"
    threat_hunter = "Threat Hunter"
    incident_responder = "Incident Responder"


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id: Mapped[str] = mapped_column(String(36), ForeignKey("organizations.id"), nullable=False)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False)
    role: Mapped[UserRole] = mapped_column(
        SAEnum("admin", "ciso", "manager", "team_lead", "employee", name="user_role_enum"),
        nullable=False, default=UserRole.employee,
    )
    department: Mapped[str] = mapped_column(String(100), nullable=False)
    employee_role: Mapped[str] = mapped_column(String(100), nullable=False, default="SOC Analyst")
    experience: Mapped[str] = mapped_column(String(50), nullable=False, default="Beginner")
    skill_level: Mapped[float] = mapped_column(Float, nullable=False, default=0.5)
    joining_date: Mapped[datetime | None] = mapped_column(Date, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    organization: Mapped["Organization"] = relationship(back_populates="users")
    results: Mapped[list["UserResult"]] = relationship(back_populates="user")
