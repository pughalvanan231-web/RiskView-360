from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models import Organization, User, UserResult, Lab, MitreMapping, Department
from app.scoring.calculator import calculate_full_posture, calculate_department_scores
from app.scoring.config import ENTERPRISE_TACTICS


def generate_ai_summary(db: Session, org_id: str) -> dict:
    posture = calculate_full_posture(db, org_id)
    departments = calculate_department_scores(db, org_id)
    overall = posture["overall_score"]
    risk = posture["risk_level"]

    weak_tactics = []
    for tactic, cov in posture["attack_coverage"]["by_tactic"].items():
        if cov < 70:
            weak_tactics.append({"tactic": tactic, "name": tactic.replace("-", " ").title(), "coverage": cov, "gap": round(100 - cov, 1)})
    weak_tactics.sort(key=lambda x: x["gap"], reverse=True)

    weak_departments = [d for d in departments if d["average_score"] < 70]
    weak_departments.sort(key=lambda x: x["average_score"])

    strong_departments = [d for d in departments if d["average_score"] >= 80]

    total_users = db.query(func.count(User.id)).filter(User.organization_id == org_id).scalar() or 0
    total_labs = db.query(func.count(Lab.id)).scalar() or 0
    completed = (
        db.query(func.count(UserResult.id))
        .join(User, User.id == UserResult.user_id)
        .filter(User.organization_id == org_id, UserResult.completed == True)
        .scalar() or 0
    )

    recommendations = []
    if weak_tactics:
        top_weak = weak_tactics[0]
        top_dept = weak_departments[0] if weak_departments else None
        dept_text = f" and {top_dept['department']}" if top_dept else ""
        recommendations.append({
            "priority": "critical" if overall < 60 else "high",
            "area": top_weak["name"],
            "action": f"Deploy targeted training in {top_weak['name']} for {top_dept['department'] if top_dept else 'all teams'}",
            "impact": f"Estimated {round(top_weak['gap'] * 0.3, 1)} point improvement",
        })

    for tactic in weak_tactics[1:3]:
        recommendations.append({
            "priority": "high",
            "area": tactic["name"],
            "action": f"Schedule {tactic['name']} labs for underperforming departments",
            "impact": f"Estimated {round(tactic['gap'] * 0.2, 1)} point improvement",
        })

    if overall >= 75:
        recommendations.append({
            "priority": "medium",
            "area": "Advanced Threats",
            "action": "Focus on expert-level labs to push score above 90",
            "impact": "Estimated 3-5 point improvement",
        })

    if weak_tactics:
        top_weak = weak_tactics[0]
        dept_names = [d["department"] for d in weak_departments[:2]]
        dept_str = " and ".join(dept_names) if dept_names else "all teams"
        business_summary = (
            f"{top_weak['name']} coverage is critically low at {top_weak['coverage']}%. "
            f"{dept_str} require immediate {top_weak['name']} training. "
            f"Completing recommended labs is estimated to improve the organization posture by "
            f"{round(top_weak['gap'] * 0.3, 1)} points."
        )
    else:
        business_summary = f"Organization posture is {risk} at {overall}/100. All ATT&CK tactics have adequate coverage. Focus on advanced training to reach excellence."

    top_risks = []
    for t in weak_tactics[:3]:
        related_labs = (
            db.query(Lab.title)
            .join(MitreMapping, MitreMapping.lab_id == Lab.id)
            .filter(MitreMapping.tactic == t["tactic"])
            .distinct().limit(3).all()
        )
        top_risks.append({
            "area": t["name"],
            "coverage": t["coverage"],
            "gap": t["gap"],
            "affected_employees": total_users,
            "recommended_labs": [l[0] for l in related_labs],
        })

    return {
        "organization_score": overall,
        "risk_level": risk,
        "total_employees": total_users,
        "total_labs": total_labs,
        "labs_completed": completed,
        "top_risks": top_risks,
        "weak_departments": [{"name": d["department"], "score": d["average_score"], "completion": d["completion_rate"]} for d in weak_departments],
        "strong_departments": [{"name": d["department"], "score": d["average_score"], "completion": d["completion_rate"]} for d in strong_departments],
        "weak_techniques": [{"name": t["name"], "coverage": t["coverage"], "gap": t["gap"]} for t in weak_tactics],
        "recommendations": recommendations,
        "training_priority": "Critical" if overall < 60 else "High" if overall < 75 else "Medium" if overall < 90 else "Low",
        "estimated_improvement": round(sum(t["gap"] for t in weak_tactics[:3]) * 0.25, 1) if weak_tactics else 0,
        "business_summary": business_summary,
    }
