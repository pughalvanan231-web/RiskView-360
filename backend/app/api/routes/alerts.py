from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Organization
from app.services.alert_service import generate_alerts

router = APIRouter(prefix="/alerts", tags=["alerts"])


@router.get("")
def get_alerts(org_id: str = Query(default=None), db: Session = Depends(get_db)):
    org = db.query(Organization).first()
    target_id = org_id or (org.id if org else "none")
    alerts = generate_alerts(db, target_id)
    return {"alerts": alerts, "total": len(alerts), "critical": sum(1 for a in alerts if a["severity"] == "critical"), "warnings": sum(1 for a in alerts if a["severity"] in ("high", "medium"))}
