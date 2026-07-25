from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import User, UserResult, MitreMapping, Lab
from app.schemas.dashboard import UserResponse, UserDetail
from app.scoring.calculator import determine_risk_level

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
            department=u.department, employee_role=u.employee_role,
            experience=u.experience, skill_level=u.skill_level,
            organization_id=u.organization_id,
            joining_date=u.joining_date.isoformat() if u.joining_date else "",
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
    completion_rate = (len(completed) / len(results) * 100) if results else 0

    category_scores = {}
    for r in results:
        lab = db.query(Lab).filter(Lab.id == r.lab_id).first()
        if lab:
            cat = lab.category
            if cat not in category_scores:
                category_scores[cat] = []
            category_scores[cat].append(r.score)

    weak_areas = []
    strengths = []
    for cat, sc in category_scores.items():
        avg = sum(sc) / len(sc) if sc else 0
        entry = {"category": cat, "score": round(avg, 1), "attempts": len(sc)}
        if avg < 60:
            weak_areas.append(entry)
        elif avg >= 80:
            strengths.append(entry)
    weak_areas.sort(key=lambda x: x["score"])
    strengths.sort(key=lambda x: x["score"], reverse=True)

    skill_radar = []
    for cat, sc in category_scores.items():
        skill_radar.append({"subject": cat, "value": round(sum(sc) / len(sc) if sc else 0, 1)})

    learning_path = []
    for w in weak_areas[:3]:
        related = db.query(Lab).join(MitreMapping, MitreMapping.lab_id == Lab.id).filter(Lab.category == w["category"]).distinct().limit(2).all()
        for lab in related:
            learning_path.append({"lab_id": lab.id, "title": lab.title, "category": lab.category, "difficulty": lab.difficulty.value if hasattr(lab.difficulty, 'value') else str(lab.difficulty), "reason": f"Addresses weakness in {w['category']}"})

    lab_history = []
    for r in results:
        lab = db.query(Lab).filter(Lab.id == r.lab_id).first()
        lab_history.append({
            "lab_id": r.lab_id, "lab_title": lab.title if lab else "Unknown",
            "category": lab.category if lab else "Unknown",
            "difficulty": lab.difficulty.value if lab and hasattr(lab.difficulty, 'value') else str(lab.difficulty) if lab else "unknown",
            "score": r.score, "completed": r.completed, "attempts": r.attempts,
            "completion_time": r.completion_time,
        })

    risk_level = determine_risk_level(avg_score)

    return UserDetail(
        id=user.id, name=user.name, email=user.email,
        role=user.role.value if hasattr(user.role, 'value') else str(user.role),
        department=user.department, employee_role=user.employee_role,
        experience=user.experience, skill_level=user.skill_level,
        organization_id=user.organization_id,
        joining_date=user.joining_date.isoformat() if user.joining_date else "",
        created_at=user.created_at.isoformat() if user.created_at else "",
        completed_labs=len(completed), total_labs=len(results),
        average_score=round(avg_score, 1), completion_rate=round(completion_rate, 1),
        risk_level=risk_level,
        weak_areas=weak_areas[:5], strengths=strengths[:5],
        lab_history=lab_history, skill_radar=skill_radar,
        learning_path=learning_path,
    )
