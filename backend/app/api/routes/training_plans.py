from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Organization
from app.services.training_plan_service import generate_training_plans

router = APIRouter(prefix="/training-plans", tags=["training-plans"])


@router.get("")
def get_training_plans(org_id: str = Query(default=None), db: Session = Depends(get_db)):
    org = db.query(Organization).first()
    target_id = org_id or (org.id if org else "none")
    return {"plans": generate_training_plans(db, target_id)}
