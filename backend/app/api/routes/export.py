import json
from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from io import BytesIO
from app.database import get_db
from app.models import Organization
from app.services.export_service import generate_posture_export, generate_posture_pdf, generate_posture_csv

router = APIRouter(prefix="/riskview360", tags=["export"])


@router.get("/posture-export")
def get_posture_export(org_id: str = Query(default=None), db: Session = Depends(get_db)):
    org = db.query(Organization).first()
    target_id = org_id or (org.id if org else "none")
    return generate_posture_export(db, target_id)


@router.get("/posture-export/json")
def download_posture_json(org_id: str = Query(default=None), db: Session = Depends(get_db)):
    org = db.query(Organization).first()
    target_id = org_id or (org.id if org else "none")
    data = generate_posture_export(db, target_id)
    content = json.dumps(data, indent=2)
    return StreamingResponse(BytesIO(content.encode()), media_type="application/json", headers={"Content-Disposition": "attachment; filename=riskview360_posture.json"})


@router.get("/posture-export/pdf")
def download_posture_pdf(org_id: str = Query(default=None), db: Session = Depends(get_db)):
    org = db.query(Organization).first()
    target_id = org_id or (org.id if org else "none")
    pdf_bytes = generate_posture_pdf(db, target_id)
    return StreamingResponse(BytesIO(pdf_bytes), media_type="application/pdf", headers={"Content-Disposition": "attachment; filename=riskview360_posture.pdf"})


@router.get("/posture-export/csv")
def download_posture_csv(org_id: str = Query(default=None), db: Session = Depends(get_db)):
    org = db.query(Organization).first()
    target_id = org_id or (org.id if org else "none")
    csv_data = generate_posture_csv(db, target_id)
    return StreamingResponse(BytesIO(csv_data.encode()), media_type="text/csv", headers={"Content-Disposition": "attachment; filename=riskview360_posture.csv"})
