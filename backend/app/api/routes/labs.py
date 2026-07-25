from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Lab, MitreMapping
from app.schemas.dashboard import LabResponse

router = APIRouter(prefix="/labs", tags=["labs"])


@router.get("", response_model=list[LabResponse])
def list_labs(
    category: str = Query(default=None),
    difficulty: str = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(Lab)
    if category:
        query = query.filter(Lab.category == category)
    if difficulty:
        query = query.filter(Lab.difficulty == difficulty)
    labs = query.all()
    return [
        LabResponse(
            id=l.id, title=l.title, category=l.category,
            difficulty=l.difficulty.value if hasattr(l.difficulty, 'value') else str(l.difficulty),
            description=l.description or "",
            created_at=l.created_at.isoformat() if l.created_at else "",
        )
        for l in labs
    ]


@router.get("/categories")
def list_categories(db: Session = Depends(get_db)):
    cats = db.query(Lab.category).distinct().all()
    return [c[0] for c in cats]


@router.get("/{lab_id}")
def get_lab(lab_id: str, db: Session = Depends(get_db)):
    lab = db.query(Lab).filter(Lab.id == lab_id).first()
    if not lab:
        return {"error": "Not found"}
    mappings = db.query(MitreMapping).filter(MitreMapping.lab_id == lab_id).all()
    return {
        "id": lab.id,
        "title": lab.title,
        "category": lab.category,
        "difficulty": lab.difficulty.value if hasattr(lab.difficulty, 'value') else str(lab.difficulty),
        "description": lab.description,
        "mitre_mappings": [
            {"tactic": m.tactic, "technique": m.technique, "technique_id": m.technique_id}
            for m in mappings
        ],
    }
