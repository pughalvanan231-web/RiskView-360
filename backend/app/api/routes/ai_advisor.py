from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Organization
from app.services.ai_advisor_service import generate_ai_summary

router = APIRouter(prefix="/ai-advisor", tags=["ai-advisor"])


@router.get("")
def get_ai_summary(org_id: str = Query(default=None), db: Session = Depends(get_db)):
    org = db.query(Organization).first()
    target_id = org_id or (org.id if org else "none")
    return generate_ai_summary(db, target_id)
