from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Organization
from app.scoring.calculator import calculate_nist_scores
from app.scoring.config import NIST_FUNCTIONS, NIST_FUNCTION_TO_CATEGORIES

router = APIRouter(prefix="/nist", tags=["nist"])


@router.get("")
def get_nist_scores(
    org_id: str = None,
    db: Session = Depends(get_db),
):
    org = db.query(Organization).first()
    target_id = org_id or (org.id if org else None)

    if target_id:
        scores = calculate_nist_scores(db, target_id)
    else:
        scores = {f: 0.0 for f in NIST_FUNCTIONS}

    functions = []
    for func_name in NIST_FUNCTIONS:
        categories = NIST_FUNCTION_TO_CATEGORIES.get(func_name, [])
        functions.append({
            "function": func_name,
            "score": scores.get(func_name, 0),
            "categories": [
                {"id": cat, "name": cat, "score": scores.get(func_name, 0)}
                for cat in categories
            ],
        })

    return {"functions": functions, "overall": round(sum(scores.values()) / len(scores), 1) if scores else 0}
