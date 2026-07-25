import uuid
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models import Organization, User, UserResult, Lab, MitreMapping, History, Department
from app.scoring.calculator import calculate_full_posture, calculate_department_scores
from app.scoring.config import load_scoring_config, ENTERPRISE_TACTICS


def generate_alerts(db: Session, org_id: str) -> list[dict]:
    config = load_scoring_config()
    thresholds = config.get("alert_thresholds", {})
    coverage_critical = thresholds.get("coverage_critical", 40)
    coverage_warning = thresholds.get("coverage_warning", 60)
    score_drop = thresholds.get("score_drop", 5)

    alerts = []
    now = datetime.now(timezone.utc)

    posture = calculate_full_posture(db, org_id)
    overall = posture["overall_score"]
    risk = posture["risk_level"]

    if risk in ("High", "Critical"):
        alerts.append({
            "id": str(uuid.uuid4()), "type": "critical", "severity": "high",
            "title": f"Organization posture is {risk}",
            "message": f"Overall score is {overall}/100. Immediate action required.",
            "timestamp": now.isoformat(), "category": "posture",
        })

    for tactic, cov in posture["attack_coverage"]["by_tactic"].items():
        if cov < coverage_critical:
            display = tactic.replace("-", " ").title()
            alerts.append({
                "id": str(uuid.uuid4()), "type": "critical", "severity": "critical",
                "title": f"{display} coverage critically low",
                "message": f"{display} coverage is {cov}%. Below {coverage_critical}% threshold.",
                "timestamp": now.isoformat(), "category": "mitre",
            })
        elif cov < coverage_warning:
            display = tactic.replace("-", " ").title()
            alerts.append({
                "id": str(uuid.uuid4()), "type": "warning", "severity": "medium",
                "title": f"{display} coverage below threshold",
                "message": f"{display} coverage is {cov}%. Below {coverage_warning}% warning level.",
                "timestamp": now.isoformat(), "category": "mitre",
            })

    history = (
        db.query(History)
        .filter(History.organization_id == org_id)
        .order_by(History.date.desc())
        .limit(2)
        .all()
    )
    if len(history) >= 2:
        drop = history[1].overall_score - history[0].overall_score
        if drop > score_drop:
            alerts.append({
                "id": str(uuid.uuid4()), "type": "critical", "severity": "high",
                "title": "Posture score decreased significantly",
                "message": f"Score dropped by {round(drop, 1)} points between periods.",
                "timestamp": now.isoformat(), "category": "posture",
            })

    departments = calculate_department_scores(db, org_id)
    if departments:
        lowest = departments[-1]
        if lowest["average_score"] < 50:
            alerts.append({
                "id": str(uuid.uuid4()), "type": "warning", "severity": "medium",
                "title": f"{lowest['department']} performance below threshold",
                "message": f"Average score is {lowest['average_score']}/100. Training intervention recommended.",
                "timestamp": now.isoformat(), "category": "department",
            })

    total_users = db.query(func.count(User.id)).filter(User.organization_id == org_id).scalar() or 0
    users_with_results = (
        db.query(func.count(func.distinct(UserResult.user_id)))
        .join(User, User.id == UserResult.user_id)
        .filter(User.organization_id == org_id)
        .scalar() or 0
    )
    if users_with_results < total_users:
        alerts.append({
            "id": str(uuid.uuid4()), "type": "info", "severity": "low",
            "title": "New employees require onboarding",
            "message": f"{total_users - users_with_results} employee(s) have not started any labs.",
            "timestamp": now.isoformat(), "category": "training",
        })

    if not alerts:
        alerts.append({
            "id": str(uuid.uuid4()), "type": "success", "severity": "low",
            "title": "All systems nominal",
            "message": "No critical alerts. Organization posture is within acceptable thresholds.",
            "timestamp": now.isoformat(), "category": "system",
        })

    return sorted(alerts, key=lambda a: {"critical": 0, "high": 1, "medium": 2, "low": 3}.get(a["severity"], 4))
