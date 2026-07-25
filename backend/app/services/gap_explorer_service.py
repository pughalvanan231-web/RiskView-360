from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models import MitreMapping, UserResult, User, Lab, Department
from app.scoring.calculator import calculate_full_posture
from app.scoring.config import ENTERPRISE_TACTICS


def get_coverage_gaps(db: Session, org_id: str) -> list[dict]:
    posture = calculate_full_posture(db, org_id)
    gaps = []

    for tactic in ENTERPRISE_TACTICS:
        shortname = tactic["shortname"]
        total_techniques = (
            db.query(func.count(func.distinct(MitreMapping.technique_id)))
            .filter(MitreMapping.tactic == shortname).scalar() or 0
        )
        covered_techniques = (
            db.query(func.count(func.distinct(MitreMapping.technique_id)))
            .join(UserResult, UserResult.lab_id == MitreMapping.lab_id)
            .join(User, User.id == UserResult.user_id)
            .filter(User.organization_id == org_id, UserResult.completed == True, MitreMapping.tactic == shortname)
            .scalar() or 0
        )
        cov = posture["attack_coverage"]["by_tactic"].get(shortname, 0)

        techniques = (
            db.query(MitreMapping.technique_id, MitreMapping.technique)
            .filter(MitreMapping.tactic == shortname).distinct().all()
        )
        missing_techniques = []
        for tech_id, tech_name in techniques:
            has_result = (
                db.query(func.count(UserResult.id))
                .join(MitreMapping, MitreMapping.lab_id == UserResult.lab_id)
                .join(User, User.id == UserResult.user_id)
                .filter(User.organization_id == org_id, UserResult.completed == True,
                        MitreMapping.technique_id == tech_id, MitreMapping.tactic == shortname)
                .scalar() or 0
            )
            if has_result == 0:
                missing_techniques.append({"id": tech_id, "name": tech_name})

        mapped_labs = (
            db.query(Lab.id, Lab.title, Lab.difficulty)
            .join(MitreMapping, MitreMapping.lab_id == Lab.id)
            .filter(MitreMapping.tactic == shortname).distinct().all()
        )

        employees_covered = (
            db.query(func.count(func.distinct(User.id)))
            .join(UserResult, UserResult.user_id == User.id)
            .join(MitreMapping, MitreMapping.lab_id == UserResult.lab_id)
            .filter(User.organization_id == org_id, UserResult.completed == True, MitreMapping.tactic == shortname)
            .scalar() or 0
        )
        total_employees = db.query(func.count(User.id)).filter(User.organization_id == org_id).scalar() or 1

        departments_covered = (
            db.query(func.count(func.distinct(User.department)))
            .join(UserResult, UserResult.user_id == User.id)
            .join(MitreMapping, MitreMapping.lab_id == UserResult.lab_id)
            .filter(User.organization_id == org_id, UserResult.completed == True, MitreMapping.tactic == shortname)
            .scalar() or 0
        )
        total_departments = db.query(func.count(func.distinct(User.department))).filter(User.organization_id == org_id).scalar() or 1

        risk_level = "Critical" if cov < 40 else "High" if cov < 60 else "Medium" if cov < 75 else "Low"

        gaps.append({
            "tactic": tactic["name"],
            "tactic_id": tactic["id"],
            "shortname": shortname,
            "coverage": cov,
            "total_techniques": total_techniques,
            "covered_techniques": covered_techniques,
            "missing_techniques": missing_techniques,
            "mapped_labs": [{"id": l[0], "title": l[1], "difficulty": l[2].value if hasattr(l[2], 'value') else str(l[2])} for l in mapped_labs],
            "employees_covered": employees_covered,
            "total_employees": total_employees,
            "employee_coverage_pct": round((employees_covered / total_employees) * 100, 1),
            "departments_covered": departments_covered,
            "total_departments": total_departments,
            "risk_level": risk_level,
            "mitigation_suggestions": [
                f"Assign {tactic['name']} labs to uncovered employees",
                f"Schedule department training sessions",
                f"Create hands-on exercises for missing techniques",
            ],
        })

    gaps.sort(key=lambda g: g["coverage"])
    return gaps
