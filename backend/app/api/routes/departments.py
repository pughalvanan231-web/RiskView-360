from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import Department, User, UserResult, Organization
from app.scoring.calculator import calculate_department_scores

router = APIRouter(prefix="/departments", tags=["departments"])


@router.get("")
def list_departments(org_id: str = Query(default=None), db: Session = Depends(get_db)):
    org = db.query(Organization).first()
    target_id = org_id or (org.id if org else "none")
    departments = db.query(Department).filter(Department.organization_id == target_id).all()
    scores = calculate_department_scores(db, target_id)
    score_map = {s["department"]: s for s in scores}

    result = []
    for dept in departments:
        s = score_map.get(dept.department_name, {"average_score": 0, "completion_rate": 0, "user_count": 0})
        result.append({
            "id": dept.id, "department_name": dept.department_name, "manager": dept.manager,
            "organization_id": dept.organization_id,
            "average_score": s["average_score"], "completion_rate": s["completion_rate"],
            "employee_count": s["user_count"],
        })
    return {"departments": result}


@router.get("/{department_id}")
def get_department(department_id: str, db: Session = Depends(get_db)):
    dept = db.query(Department).filter(Department.id == department_id).first()
    if not dept:
        return {"error": "Not found"}
    scores = calculate_department_scores(db, dept.organization_id)
    score_data = next((s for s in scores if s["department"] == dept.department_name), {"average_score": 0, "completion_rate": 0, "user_count": 0})

    users = db.query(User).filter(User.organization_id == dept.organization_id, User.department == dept.department_name).all()
    user_list = []
    for u in users:
        results = db.query(UserResult).filter(UserResult.user_id == u.id).all()
        completed = [r for r in results if r.completed]
        avg = sum(r.score for r in completed) / len(completed) if completed else 0
        user_list.append({
            "id": u.id, "name": u.name, "role": u.role.value if hasattr(u.role, 'value') else str(u.role),
            "employee_role": u.employee_role, "experience": u.experience,
            "average_score": round(avg, 1), "labs_completed": len(completed),
        })

    return {
        "id": dept.id, "department_name": dept.department_name, "manager": dept.manager,
        "organization_id": dept.organization_id,
        "average_score": score_data["average_score"], "completion_rate": score_data["completion_rate"],
        "employee_count": score_data["user_count"],
        "employees": sorted(user_list, key=lambda x: x["average_score"], reverse=True),
    }
