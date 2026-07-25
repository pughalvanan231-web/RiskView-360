from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import Organization, User, Lab, UserResult, Recommendation
from app.schemas.dashboard import DashboardResponse
from app.scoring.calculator import calculate_full_posture, calculate_department_scores
from app.services.recommendation_engine import generate_recommendations
from app.services.alert_service import generate_alerts

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("", response_model=DashboardResponse)
def get_dashboard(org_id: str = Query(default=None), db: Session = Depends(get_db)):
    org = db.query(Organization).first()
    if not org:
        return DashboardResponse(
            overall_score=0, risk_level="Unknown", total_users=0, total_labs=0,
            labs_completed=0, attack_coverage_pct=0, nist_maturity=0, critical_gaps=0,
            top_risks=[], recommendations=[], departments=[], recent_alerts=[],
        )
    target_id = org_id or org.id
    posture = calculate_full_posture(db, target_id)
    departments = calculate_department_scores(db, target_id)
    total_users = db.query(func.count(User.id)).filter(User.organization_id == target_id).scalar() or 0
    total_labs = db.query(func.count(Lab.id)).scalar() or 0
    labs_completed = db.query(func.count(UserResult.id)).join(User, User.id == UserResult.user_id).filter(User.organization_id == target_id, UserResult.completed == True).scalar() or 0

    existing_recs = db.query(Recommendation).filter(Recommendation.organization_id == target_id).all()
    if not existing_recs:
        generate_recommendations(db, target_id)
        db.commit()

    recs = db.query(Recommendation).filter(Recommendation.organization_id == target_id).order_by(Recommendation.priority.desc()).limit(5).all()
    recs_data = [{"risk_area": r.risk_area, "recommended_lab": r.recommended_lab, "priority": r.priority} for r in recs]

    top_risks = []
    critical_gaps = 0
    for tactic, cov in posture["attack_coverage"]["by_tactic"].items():
        if cov < 70:
            display = tactic.replace("-", " ").title()
            top_risks.append({"area": display, "coverage": cov, "gap": round(100 - cov, 1)})
            if cov < 40:
                critical_gaps += 1
    top_risks.sort(key=lambda x: x["gap"], reverse=True)

    avg_nist = sum(posture["nist_scores"].values()) / len(posture["nist_scores"]) if posture["nist_scores"] else 0
    alerts = generate_alerts(db, target_id)[:5]

    best_dept = departments[0] if departments else {"department": "N/A", "average_score": 0}
    worst_dept = departments[-1] if departments else {"department": "N/A", "average_score": 0}

    executive_summary = {
        "current_posture": posture["overall_score"],
        "risk_level": posture["risk_level"],
        "highest_risk_department": worst_dept["department"],
        "most_improved_department": best_dept["department"],
        "top_risk_area": top_risks[0]["area"] if top_risks else "None",
        "recommended_action": f"Focus on {top_risks[0]['area']} training" if top_risks else "Maintain current posture",
        "estimated_improvement": round(sum(r["gap"] for r in top_risks[:3]) * 0.25, 1) if top_risks else 0,
    }

    return DashboardResponse(
        overall_score=posture["overall_score"], risk_level=posture["risk_level"],
        total_users=total_users, total_labs=total_labs, labs_completed=labs_completed,
        attack_coverage_pct=posture["attack_coverage"]["overall"],
        nist_maturity=round(avg_nist, 1), critical_gaps=critical_gaps,
        top_risks=top_risks[:5], recommendations=recs_data,
        departments=departments, recent_alerts=alerts,
        executive_summary=executive_summary,
    )
