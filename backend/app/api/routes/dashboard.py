from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import Organization, User, Lab, UserResult, Recommendation
from app.schemas.dashboard import DashboardResponse
from app.scoring.calculator import (
    calculate_full_posture,
    calculate_department_scores,
)
from app.services.recommendation_engine import generate_recommendations

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("", response_model=DashboardResponse)
def get_dashboard(
    org_id: str = Query(default=None),
    db: Session = Depends(get_db),
):
    org = db.query(Organization).first()
    if not org:
        return DashboardResponse(
            overall_score=0, risk_level="Unknown", total_users=0, total_labs=0,
            attack_coverage_pct=0, nist_maturity=0, top_risks=[],
            recommendations=[], departments=[],
        )

    target_id = org_id or org.id
    posture = calculate_full_posture(db, target_id)
    departments = calculate_department_scores(db, target_id)
    total_users = db.query(func.count(User.id)).filter(User.organization_id == target_id).scalar() or 0
    total_labs = db.query(func.count(Lab.id)).scalar() or 0

    existing_recs = db.query(Recommendation).filter(
        Recommendation.organization_id == target_id
    ).all()
    if not existing_recs:
        generate_recommendations(db, target_id)
        db.commit()

    recs = (
        db.query(Recommendation)
        .filter(Recommendation.organization_id == target_id)
        .order_by(Recommendation.priority.desc())
        .limit(5)
        .all()
    )
    recs_data = [
        {"risk_area": r.risk_area, "recommended_lab": r.recommended_lab, "priority": r.priority}
        for r in recs
    ]

    top_risks = []
    for tactic, cov in posture["attack_coverage"]["by_tactic"].items():
        if cov < 70:
            display = tactic.replace("-", " ").title()
            top_risks.append({"area": display, "coverage": cov, "gap": round(100 - cov, 1)})
    top_risks.sort(key=lambda x: x["gap"], reverse=True)

    avg_nist = sum(posture["nist_scores"].values()) / len(posture["nist_scores"]) if posture["nist_scores"] else 0

    return DashboardResponse(
        overall_score=posture["overall_score"],
        risk_level=posture["risk_level"],
        total_users=total_users,
        total_labs=total_labs,
        attack_coverage_pct=posture["attack_coverage"]["overall"],
        nist_maturity=round(avg_nist, 1),
        top_risks=top_risks[:5],
        recommendations=recs_data,
        departments=departments,
    )
