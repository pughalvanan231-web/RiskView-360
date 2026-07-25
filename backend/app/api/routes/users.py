from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import User, UserResult, MitreMapping, Lab
from app.schemas.dashboard import UserResponse, UserDetail

router = APIRouter(prefix="/users", tags=["users"])


@router.get("", response_model=list[UserResponse])
def list_users(
    department: str = Query(default=None),
    role: str = Query(default=None),
    org_id: str = Query(default=None),
    db: Session = Depends(get_db),
):
    query = db.query(User)
    if department:
        query = query.filter(User.department == department)
    if role:
        query = query.filter(User.role == role)
    if org_id:
        query = query.filter(User.organization_id == org_id)
    users = query.all()
    return [
        UserResponse(
            id=u.id, name=u.name, email=u.email,
            role=u.role.value if hasattr(u.role, 'value') else str(u.role),
            department=u.department, organization_id=u.organization_id,
            created_at=u.created_at.isoformat() if u.created_at else "",
        )
        for u in users
    ]


@router.get("/{user_id}", response_model=UserDetail)
def get_user(user_id: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        return None

    results = db.query(UserResult).filter(UserResult.user_id == user_id).all()
    completed = [r for r in results if r.completed]
    scores = [r.score for r in completed]
    avg_score = sum(scores) / len(scores) if scores else 0

    weak_areas = []
    for r in results:
        if not r.completed or r.score < 60:
            lab = db.query(Lab).filter(Lab.id == r.lab_id).first()
            if lab:
                weak_areas.append(lab.category)
    weak_areas = list(set(weak_areas))[:5]

    lab_history = []
    for r in results:
        lab = db.query(Lab).filter(Lab.id == r.lab_id).first()
        lab_history.append({
            "lab_id": r.lab_id,
            "lab_title": lab.title if lab else "Unknown",
            "category": lab.category if lab else "Unknown",
            "difficulty": lab.difficulty.value if hasattr(lab.difficulty, 'value') else str(lab.difficulty) if lab else "unknown",
            "score": r.score,
            "completed": r.completed,
            "attempts": r.attempts,
            "completion_time": r.completion_time,
        })

    return UserDetail(
        id=user.id, name=user.name, email=user.email,
        role=user.role.value if hasattr(user.role, 'value') else str(user.role),
        department=user.department, organization_id=user.organization_id,
        created_at=user.created_at.isoformat() if user.created_at else "",
        completed_labs=len(completed),
        total_labs=len(results),
        average_score=round(avg_score, 1),
        weak_areas=weak_areas,
        lab_history=lab_history,
    )
