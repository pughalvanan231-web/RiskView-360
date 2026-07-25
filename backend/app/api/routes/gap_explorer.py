from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Organization
from app.services.gap_explorer_service import get_coverage_gaps

router = APIRouter(prefix="/coverage-gaps", tags=["coverage-gaps"])


@router.get("")
def get_gaps(org_id: str = Query(default=None), db: Session = Depends(get_db)):
    org = db.query(Organization).first()
    target_id = org_id or (org.id if org else "none")
    return {"gaps": get_coverage_gaps(db, target_id)}
