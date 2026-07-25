from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Organization
from app.schemas.dashboard import PostureResponse
from app.scoring.calculator import calculate_full_posture, calculate_department_scores

router = APIRouter(prefix="/posture", tags=["posture"])


@router.get("", response_model=PostureResponse)
def get_posture(
    org_id: str = None,
    db: Session = Depends(get_db),
):
    org = db.query(Organization).first()
    target_id = org_id or (org.id if org else "none")

    posture = calculate_full_posture(db, target_id)
    departments = calculate_department_scores(db, target_id)

    return PostureResponse(
        overall_score=posture["overall_score"],
        risk_level=posture["risk_level"],
        attack_coverage=posture["attack_coverage"],
        nist_scores=posture["nist_scores"],
        lab_completion=posture["lab_completion"],
        score_average=posture["score_average"],
        departments=departments,
    )
