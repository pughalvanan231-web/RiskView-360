from pydantic import BaseModel, ConfigDict
from typing import Optional


class OrganizationBase(BaseModel):
    name: str
    industry: str = "Technology"
    size: str = "Medium"


class OrganizationResponse(OrganizationBase):
    model_config = ConfigDict(from_attributes=True)
    id: str
    created_at: str


class DepartmentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    organization_id: str
    department_name: str
    manager: str


class UserBase(BaseModel):
    name: str
    email: str
    role: str
    department: str
    employee_role: str = "SOC Analyst"
    experience: str = "Beginner"
    skill_level: float = 0.5


class UserResponse(UserBase):
    model_config = ConfigDict(from_attributes=True)
    id: str
    organization_id: str
    joining_date: str = ""
    created_at: str


class UserDetail(UserResponse):
    completed_labs: int = 0
    total_labs: int = 0
    average_score: float = 0.0
    completion_rate: float = 0.0
    risk_level: str = "Unknown"
    weak_areas: list[dict] = []
    strengths: list[dict] = []
    lab_history: list[dict] = []
    skill_radar: list[dict] = []
    learning_path: list[dict] = []


class LabBase(BaseModel):
    title: str
    category: str
    difficulty: str
    description: str = ""
    estimated_time: int = 60


class LabResponse(LabBase):
    model_config = ConfigDict(from_attributes=True)
    id: str
    created_at: str


class MitreTacticResponse(BaseModel):
    id: str
    name: str
    shortname: str
    coverage_pct: float
    technique_count: int
    covered_count: int
    weak_techniques: list[dict] = []
    affected_employees: int = 0


class MitreTechniqueResponse(BaseModel):
    technique_id: str
    technique_name: str
    tactic: str
    covered: bool


class NistFunctionResponse(BaseModel):
    function: str
    score: float
    categories: list[dict]


class PostureResponse(BaseModel):
    overall_score: float
    risk_level: str
    attack_coverage: dict
    nist_scores: dict
    lab_completion: float
    score_average: float
    departments: list[dict]


class DashboardResponse(BaseModel):
    overall_score: float
    risk_level: str
    total_users: int
    total_labs: int
    labs_completed: int
    attack_coverage_pct: float
    nist_maturity: float
    critical_gaps: int
    top_risks: list[dict]
    recommendations: list[dict]
    departments: list[dict]
    recent_alerts: list[dict]
    executive_summary: dict = {}


class HistoryResponse(BaseModel):
    date: str
    score: float
    attack_coverage: dict
    nist_scores: dict


class RecommendationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    risk_area: str
    recommended_lab: str
    priority: str
    reason: str


class GenerateResponse(BaseModel):
    organization: str
    users: int
    labs: int
    results: int
    history_months: int
    overall_score: float
    risk_level: str


class ExportResponse(BaseModel):
    schema_version: str
    export_date: str
    organization: dict
    overall_posture: dict
    attack_coverage: dict
    nist_csf_scores: dict
    coverage_gaps: list[dict]
    department_scores: list[dict]
    historical_trend: list[dict]
    recommended_learning_paths: list[dict]


class ForecastResponse(BaseModel):
    forecasts: list[dict]
    current_score: float
    trend: str
    confidence: float
    slope: float = 0.0
    historical_dates: list[str] = []
    historical_scores: list[float] = []


class AlertResponse(BaseModel):
    id: str
    type: str
    severity: str
    title: str
    message: str
    timestamp: str
    category: str


class AIDvisorResponse(BaseModel):
    organization_score: float
    risk_level: str
    total_employees: int
    total_labs: int
    labs_completed: int
    top_risks: list[dict]
    weak_departments: list[dict]
    strong_departments: list[dict]
    weak_techniques: list[dict]
    recommendations: list[dict]
    training_priority: str
    estimated_improvement: float
    business_summary: str


class TrainingPlanResponse(BaseModel):
    id: str
    tactic: str
    tactic_id: str
    current_coverage: float
    gap: float
    priority: str
    recommended_labs: list[dict]
    affected_employees: list[dict]
    affected_count: int
    estimated_completion_time: str
    expected_improvement: str
    business_impact: str


class CoverageGapResponse(BaseModel):
    tactic: str
    tactic_id: str
    shortname: str
    coverage: float
    total_techniques: int
    covered_techniques: int
    missing_techniques: list[dict]
    mapped_labs: list[dict]
    employees_covered: int
    total_employees: int
    employee_coverage_pct: float
    departments_covered: int
    total_departments: int
    risk_level: str
    mitigation_suggestions: list[str]
