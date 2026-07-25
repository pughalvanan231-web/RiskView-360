from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import Organization
from app.services.data_generator import generate_all
from app.schemas.dashboard import GenerateResponse

router = APIRouter(prefix="/generate", tags=["generate"])


@router.post("/data", response_model=GenerateResponse)
def generate_all_data(db: Session = Depends(get_db)):
    result = generate_all(db)
    return GenerateResponse(**result)


@router.post("/users")
def generate_users_only(db: Session = Depends(get_db)):
    from app.services.data_generator import generate_users
    org = db.query(Organization).first()
    if not org:
        return {"error": "No organization found. Run /api/generate/data first."}
    users = generate_users(db, org.id)
    db.commit()
    return {"message": f"Generated {len(users)} users", "count": len(users)}


@router.post("/labs")
def generate_labs_only(db: Session = Depends(get_db)):
    from app.services.data_generator import generate_labs
    labs = generate_labs(db)
    db.commit()
    return {"message": f"Generated {len(labs)} labs", "count": len(labs)}
