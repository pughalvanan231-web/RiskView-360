import uuid
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models import User, UserResult, Lab, MitreMapping, Recommendation
from app.scoring.calculator import calculate_full_posture
from app.scoring.config import ENTERPRISE_TACTICS


def generate_training_plans(db: Session, org_id: str) -> list[dict]:
    posture = calculate_full_posture(db, org_id)
    plans = []

    for tactic in ENTERPRISE_TACTICS:
        tactic_name = tactic["name"]
        shortname = tactic["shortname"]
        cov = posture["attack_coverage"]["by_tactic"].get(shortname, 0)
        if cov >= 80:
            continue

        related_labs = (
            db.query(Lab)
            .join(MitreMapping, MitreMapping.lab_id == Lab.id)
            .filter(MitreMapping.tactic == shortname)
            .distinct().all()
        )

        affected_users = []
        for lab in related_labs:
            uncovered = (
                db.query(User.id, User.name, User.department)
                .join(UserResult, UserResult.user_id == User.id)
                .filter(User.organization_id == org_id, UserResult.lab_id == lab.id, UserResult.completed == False)
                .all()
            )
            for u in uncovered:
                if u[0] not in [a["id"] for a in affected_users]:
                    affected_users.append({"id": u[0], "name": u[1], "department": u[2]})

        total_time = sum(l.estimated_time for l in related_labs)
        gap = round(100 - cov, 1)

        priority = "critical" if cov < 40 else "high" if cov < 60 else "medium" if cov < 75 else "low"
        expected_improvement = round(gap * 0.3, 1)

        plans.append({
            "id": str(uuid.uuid4()),
            "tactic": tactic_name,
            "tactic_id": tactic["id"],
            "current_coverage": cov,
            "gap": gap,
            "priority": priority,
            "recommended_labs": [
                {"id": l.id, "title": l.title, "difficulty": l.difficulty.value if hasattr(l.difficulty, 'value') else str(l.difficulty), "estimated_time": l.estimated_time}
                for l in related_labs
            ],
            "affected_employees": affected_users[:5],
            "affected_count": len(affected_users),
            "estimated_completion_time": f"{total_time} minutes",
            "expected_improvement": f"+{expected_improvement} points",
            "business_impact": f"Addressing {tactic_name} gaps will improve overall posture and reduce organizational risk exposure.",
        })

    plans.sort(key=lambda p: {"critical": 0, "high": 1, "medium": 2, "low": 3}.get(p["priority"], 4))
    return plans
