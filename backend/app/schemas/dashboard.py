from pydantic import BaseModel, ConfigDict
from typing import Optional


class OrganizationBase(BaseModel):
    name: str
    industry: str = "Technology"


class OrganizationResponse(OrganizationBase):
    model_config = ConfigDict(from_attributes=True)
    id: str
    created_at: str


class UserBase(BaseModel):
    name: str
    email: str
    role: str
    department: str


class UserResponse(UserBase):
    model_config = ConfigDict(from_attributes=True)
    id: str
    organization_id: str
    created_at: str


class UserDetail(UserResponse):
    completed_labs: int = 0
    total_labs: int = 0
    average_score: float = 0.0
    weak_areas: list[str] = []
    lab_history: list[dict] = []


class LabBase(BaseModel):
    title: str
    category: str
    difficulty: str
    description: str = ""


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
    attack_coverage_pct: float
    nist_maturity: float
    top_risks: list[dict]
    recommendations: list[dict]
    departments: list[dict]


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
