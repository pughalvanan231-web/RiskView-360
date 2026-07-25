from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import History, Organization
from app.schemas.dashboard import HistoryResponse

router = APIRouter(prefix="/history", tags=["history"])


@router.get("", response_model=list[HistoryResponse])
def get_history(
    org_id: str = Query(default=None),
    months: int = Query(default=12),
    db: Session = Depends(get_db),
):
    org = db.query(Organization).first()
    target_id = org_id or (org.id if org else "none")

    records = (
        db.query(History)
        .filter(History.organization_id == target_id)
        .order_by(History.date)
        .limit(months * 30)
        .all()
    )

    return [
        HistoryResponse(
            date=h.date.isoformat(),
            score=h.overall_score,
            attack_coverage=h.attack_coverage or {},
            nist_scores=h.nist_scores or {},
        )
        for h in records
    ]
