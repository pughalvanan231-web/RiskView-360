from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models import User, UserResult, MitreMapping, NistMapping, Lab, Organization
from app.scoring.config import (
    WEIGHTS,
    RISK_THRESHOLDS,
    ATTACK_TACTIC_WEIGHTS,
    NIST_FUNCTION_WEIGHTS,
    ENTERPRISE_TACTICS,
    NIST_FUNCTIONS,
)


def calculate_attack_coverage(db: Session, org_id: str) -> dict:
    total_techniques = (
        db.query(func.count(func.distinct(MitreMapping.technique_id)))
        .scalar()
        or 1
    )
    covered_techniques = (
        db.query(func.count(func.distinct(MitreMapping.technique_id)))
        .join(UserResult, UserResult.lab_id == MitreMapping.lab_id)
        .join(User, User.id == UserResult.user_id)
        .filter(User.organization_id == org_id, UserResult.completed == True)
        .scalar()
        or 0
    )
    overall_coverage = (covered_techniques / total_techniques) * 100

    tactic_coverage = {}
    for tactic in ENTERPRISE_TACTICS:
        total_in_tactic = (
            db.query(func.count(func.distinct(MitreMapping.technique_id)))
            .filter(MitreMapping.tactic == tactic["shortname"])
            .scalar()
            or 1
        )
        covered_in_tactic = (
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
        tactic_coverage[tactic["shortname"]] = round(
            (covered_in_tactic / total_in_tactic) * 100, 1
        )

    return {
        "overall": round(overall_coverage, 1),
        "by_tactic": tactic_coverage,
        "covered_techniques": covered_techniques,
        "total_techniques": total_techniques,
    }


def calculate_nist_scores(db: Session, org_id: str) -> dict:
    nist_scores = {}
    for function_name in NIST_FUNCTIONS:
        mapped_labs = (
            db.query(NistMapping.lab_id)
            .filter(NistMapping.function == function_name)
            .distinct()
            .all()
        )
        mapped_lab_ids = [r[0] for r in mapped_labs]
        if not mapped_lab_ids:
            nist_scores[function_name] = 0.0
            continue
        completed_count = (
            db.query(func.count(UserResult.id))
            .join(User, User.id == UserResult.user_id)
            .filter(
                User.organization_id == org_id,
                UserResult.lab_id.in_(mapped_lab_ids),
                UserResult.completed == True,
            )
            .scalar()
            or 0
        )
        total_possible = (
            db.query(func.count(UserResult.id))
            .join(User, User.id == UserResult.user_id)
            .filter(
                User.organization_id == org_id,
                UserResult.lab_id.in_(mapped_lab_ids),
            )
            .scalar()
            or 1
        )
        nist_scores[function_name] = round(
            (completed_count / total_possible) * 100, 1
        )
    return nist_scores


def calculate_lab_completion(db: Session, org_id: str) -> float:
    total = (
        db.query(func.count(UserResult.id))
        .join(User, User.id == UserResult.user_id)
        .filter(User.organization_id == org_id)
        .scalar()
        or 1
    )
    completed = (
        db.query(func.count(UserResult.id))
        .join(User, User.id == UserResult.user_id)
        .filter(User.organization_id == org_id, UserResult.completed == True)
        .scalar()
        or 0
    )
    return round((completed / total) * 100, 1)


def calculate_score_average(db: Session, org_id: str) -> float:
    avg = (
        db.query(func.avg(UserResult.score))
        .join(User, User.id == UserResult.user_id)
        .filter(User.organization_id == org_id, UserResult.completed == True)
        .scalar()
    )
    return round(float(avg or 0), 1)


def calculate_overall_score(
    attack_coverage: float,
    nist_scores: dict,
    lab_completion: float,
    score_average: float,
) -> float:
    avg_nist = (
        sum(nist_scores.values()) / len(nist_scores) if nist_scores else 0
    )
    overall = (
        WEIGHTS["attack_coverage"] * attack_coverage
        + WEIGHTS["nist_maturity"] * avg_nist
        + WEIGHTS["lab_completion"] * lab_completion
        + WEIGHTS["score_average"] * score_average
    )
    return round(min(100.0, max(0.0, overall)), 1)


def determine_risk_level(score: float) -> str:
    if score >= RISK_THRESHOLDS["good"]:
        return "Low"
    elif score >= RISK_THRESHOLDS["medium"]:
        return "Medium"
    elif score >= RISK_THRESHOLDS["high"]:
        return "High"
    else:
        return "Critical"


def calculate_full_posture(db: Session, org_id: str) -> dict:
    attack = calculate_attack_coverage(db, org_id)
    nist = calculate_nist_scores(db, org_id)
    lab_comp = calculate_lab_completion(db, org_id)
    score_avg = calculate_score_average(db, org_id)
    overall = calculate_overall_score(
        attack["overall"], nist, lab_comp, score_avg
    )
    risk = determine_risk_level(overall)

    return {
        "overall_score": overall,
        "risk_level": risk,
        "attack_coverage": attack,
        "nist_scores": nist,
        "lab_completion": lab_comp,
        "score_average": score_avg,
    }


def calculate_department_scores(db: Session, org_id: str) -> list[dict]:
    departments = (
        db.query(User.department)
        .filter(User.organization_id == org_id)
        .distinct()
        .all()
    )
    results = []
    for (dept,) in departments:
        dept_users = (
            db.query(User.id)
            .filter(User.organization_id == org_id, User.department == dept)
            .all()
        )
        user_ids = [u[0] for u in dept_users]
        if not user_ids:
            continue
        avg_score = (
            db.query(func.avg(UserResult.score))
            .filter(
                UserResult.user_id.in_(user_ids),
                UserResult.completed == True,
            )
            .scalar()
        )
        completed = (
            db.query(func.count(UserResult.id))
            .filter(
                UserResult.user_id.in_(user_ids),
                UserResult.completed == True,
            )
            .scalar()
            or 0
        )
        total = (
            db.query(func.count(UserResult.id))
            .filter(UserResult.user_id.in_(user_ids))
            .scalar()
            or 1
        )
        results.append({
            "department": dept,
            "average_score": round(float(avg_score or 0), 1),
            "completion_rate": round((completed / total) * 100, 1),
            "user_count": len(user_ids),
        })
    return sorted(results, key=lambda x: x["average_score"], reverse=True)
