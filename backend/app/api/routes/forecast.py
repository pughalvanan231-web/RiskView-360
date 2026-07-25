from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Organization
from app.services.forecast_service import generate_forecast

router = APIRouter(prefix="/forecast", tags=["forecast"])


@router.get("")
def get_forecast(org_id: str = Query(default=None), db: Session = Depends(get_db)):
    org = db.query(Organization).first()
    target_id = org_id or (org.id if org else "none")
    return generate_forecast(db, target_id)
