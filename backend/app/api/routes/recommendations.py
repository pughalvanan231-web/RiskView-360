from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Organization, Recommendation
from app.schemas.dashboard import RecommendationResponse
from app.services.recommendation_engine import generate_recommendations

router = APIRouter(prefix="/recommendations", tags=["recommendations"])


@router.get("", response_model=list[RecommendationResponse])
def get_recommendations(
    org_id: str = Query(default=None),
    db: Session = Depends(get_db),
):
    org = db.query(Organization).first()
    target_id = org_id or (org.id if org else "none")

    existing = db.query(Recommendation).filter(
        Recommendation.organization_id == target_id
    ).count()
    if existing == 0:
        generate_recommendations(db, target_id)
        db.commit()

    recs = (
        db.query(Recommendation)
        .filter(Recommendation.organization_id == target_id)
        .order_by(Recommendation.priority.desc())
        .all()
    )
    return [
        RecommendationResponse(
            id=r.id,
            risk_area=r.risk_area,
            recommended_lab=r.recommended_lab,
            priority=r.priority,
            reason=r.reason,
        )
        for r in recs
    ]
