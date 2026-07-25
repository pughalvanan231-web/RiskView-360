from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models import MitreMapping, UserResult, User
from app.scoring.config import ENTERPRISE_TACTICS

router = APIRouter(prefix="/mitre", tags=["mitre"])


@router.get("")
def get_mitre_coverage(
    org_id: str = None,
    db: Session = Depends(get_db),
):
    tactics_data = []
    for tactic in ENTERPRISE_TACTICS:
        total = (
            db.query(func.count(func.distinct(MitreMapping.technique_id)))
            .filter(MitreMapping.tactic == tactic["shortname"])
            .scalar()
            or 0
        )
        if org_id:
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
        else:
            covered = (
                db.query(func.count(func.distinct(MitreMapping.technique_id)))
                .join(UserResult, UserResult.lab_id == MitreMapping.lab_id)
                .filter(UserResult.completed == True, MitreMapping.tactic == tactic["shortname"])
                .scalar()
                or 0
            )
        pct = round((covered / total) * 100, 1) if total > 0 else 0
        tactics_data.append({
            "id": tactic["id"],
            "name": tactic["name"],
            "shortname": tactic["shortname"],
            "coverage_pct": pct,
            "technique_count": total,
            "covered_count": covered,
        })

    return {"tactics": tactics_data}


@router.get("/techniques")
def get_techniques(
    tactic: str = None,
    org_id: str = None,
    db: Session = Depends(get_db),
):
    query = db.query(MitreMapping)
    if tactic:
        query = query.filter(MitreMapping.tactic == tactic)
    mappings = query.all()

    techniques = []
    seen = set()
    for m in mappings:
        if m.technique_id in seen:
            continue
        seen.add(m.technique_id)

        if org_id:
            covered = (
                db.query(func.count(UserResult.id))
                .join(User, User.id == UserResult.user_id)
                .filter(
                    User.organization_id == org_id,
                    UserResult.lab_id == m.lab_id,
                    UserResult.completed == True,
                )
                .scalar()
                or 0
            ) > 0
        else:
            covered = (
                db.query(func.count(UserResult.id))
                .filter(UserResult.lab_id == m.lab_id, UserResult.completed == True)
                .scalar()
                or 0
            ) > 0

        techniques.append({
            "technique_id": m.technique_id,
            "technique_name": m.technique,
            "tactic": m.tactic,
            "covered": covered,
        })

    return {"techniques": techniques}
