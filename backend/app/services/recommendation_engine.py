import uuid
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models import Recommendation, MitreMapping, UserResult, User, Lab
from app.scoring.config import ENTERPRISE_TACTICS


def generate_recommendations(db: Session, org_id: str) -> list[Recommendation]:
    db.query(Recommendation).filter(Recommendation.organization_id == org_id).delete()
    db.flush()

    weak_tactics = []
    for tactic in ENTERPRISE_TACTICS:
        total_in_tactic = (
            db.query(func.count(func.distinct(MitreMapping.technique_id)))
            .filter(MitreMapping.tactic == tactic["shortname"])
            .scalar()
            or 1
        )
        covered = (
            db.query(func.count(func.distinct(MitreMapping.technique_id)))
            .join(UserResult, UserResult.lab_id == MitreMapping.lab_id)
            .join(User, User.id == UserResult.user_id)
            .filter(
                User.organization_id == org_id,
                UserResult.completed == True,
                MitreMapping.tactic == tactic["shortname"],
            )
            .scalar()
            or 0
        )
        coverage_pct = (covered / total_in_tactic) * 100
        if coverage_pct < 70:
            weak_tactics.append({
                "tactic": tactic["shortname"],
                "name": tactic["name"],
                "coverage": round(coverage_pct, 1),
                "gap": round(100 - coverage_pct, 1),
            })

    weak_tactics.sort(key=lambda x: x["gap"], reverse=True)

    recs = []
    for weak in weak_tactics[:5]:
        related_labs = (
            db.query(Lab)
            .join(MitreMapping, MitreMapping.lab_id == Lab.id)
            .filter(MitreMapping.tactic == weak["tactic"])
            .distinct()
            .all()
        )
        if not related_labs:
            continue

        uncompleted_labs = []
        for lab in related_labs:
            completed_count = (
                db.query(func.count(UserResult.id))
                .join(User, User.id == UserResult.user_id)
                .filter(
                    User.organization_id == org_id,
                    UserResult.lab_id == lab.id,
                    UserResult.completed == True,
                )
                .scalar()
                or 0
            )
            if completed_count == 0:
                uncompleted_labs.append(lab)

        target_labs = uncompleted_labs if uncompleted_labs else related_labs
        priority = "high" if weak["gap"] > 50 else "medium" if weak["gap"] > 30 else "low"

        for lab in target_labs[:2]:
            rec = Recommendation(
                id=str(uuid.uuid4()),
                organization_id=org_id,
                risk_area=f"{weak['name']} (Coverage: {weak['coverage']}%)",
                recommended_lab=lab.title,
                priority=priority,
                reason=f"Low coverage in {weak['name']}. Only {weak['coverage']}% of techniques covered. Gap: {weak['gap']}%.",
            )
            db.add(rec)
            recs.append(rec)

    db.flush()
    return recs
