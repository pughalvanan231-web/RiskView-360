from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Organization, History, User, UserResult, MitreMapping, Lab
from app.scoring.calculator import calculate_full_posture, calculate_department_scores
from app.scoring.config import ENTERPRISE_TACTICS, NIST_FUNCTIONS

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("")
def get_analytics(org_id: str = Query(default=None), db: Session = Depends(get_db)):
    org = db.query(Organization).first()
    target_id = org_id or (org.id if org else "none")
    posture = calculate_full_posture(db, target_id)
    departments = calculate_department_scores(db, target_id)

    history = db.query(History).filter(History.organization_id == target_id).order_by(History.date).all()
    scores = [h.overall_score for h in history]
    dates = [h.date.isoformat() for h in history]

    avg_score = sum(scores) / len(scores) if scores else 0
    improvement = scores[-1] - scores[0] if len(scores) >= 2 else 0

    gaps = []
    for tactic, cov in posture["attack_coverage"]["by_tactic"].items():
        if cov < 70:
            gaps.append({"area": tactic.replace("-", " ").title(), "coverage": cov, "gap": round(100 - cov, 1)})
    gaps.sort(key=lambda x: x["gap"], reverse=True)

    skill_dist = {"excellent": 0, "good": 0, "average": 0, "needs_improvement": 0}
    users = db.query(User).filter(User.organization_id == target_id).all()
    for u in users:
        results = db.query(UserResult).filter(UserResult.user_id == u.id, UserResult.completed == True).all()
        avg = sum(r.score for r in results) / len(results) if results else 0
        if avg >= 85: skill_dist["excellent"] += 1
        elif avg >= 70: skill_dist["good"] += 1
        elif avg >= 55: skill_dist["average"] += 1
        else: skill_dist["needs_improvement"] += 1

    return {
        "average_score": round(avg_score, 1),
        "improvement": round(improvement, 1),
        "current_posture": posture["overall_score"],
        "risk_level": posture["risk_level"],
        "historical_dates": dates, "historical_scores": scores,
        "department_comparison": departments,
        "coverage_gaps": gaps[:10],
        "skill_distribution": skill_dist,
        "risk_distribution": {"low": sum(1 for s in scores if s >= 90), "medium": sum(1 for s in scores if 75 <= s < 90), "high": sum(1 for s in scores if 60 <= s < 75), "critical": sum(1 for s in scores if s < 60)},
        "top_weak_skills": [g["area"] for g in gaps[:5]],
        "top_strong_skills": [t["name"] for t in ENTERPRISE_TACTICS if posture["attack_coverage"]["by_tactic"].get(t["shortname"], 0) >= 80][:5],
    }
