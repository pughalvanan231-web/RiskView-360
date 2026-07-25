import numpy as np
from sqlalchemy.orm import Session
from app.models import History, Organization
from app.scoring.config import load_scoring_config


def generate_forecast(db: Session, org_id: str) -> dict:
    config = load_scoring_config()
    forecast_config = config.get("forecast", {})
    months_ahead = forecast_config.get("months_ahead", 3)
    confidence_base = forecast_config.get("confidence_base", 0.85)

    records = (
        db.query(History)
        .filter(History.organization_id == org_id)
        .order_by(History.date)
        .all()
    )
    if len(records) < 3:
        return {"forecasts": [], "current_score": 0, "trend": "stable", "confidence": 0}

    scores = [r.overall_score for r in records]
    dates = [r.date.isoformat() for r in records]
    x = np.arange(len(scores))
    coeffs = np.polyfit(x, scores, 1)
    slope = float(coeffs[0])
    intercept = float(coeffs[1])

    current_score = scores[-1]
    forecasts = []
    for i in range(1, months_ahead + 1):
        predicted = float(np.clip(intercept + slope * (len(scores) + i - 1), 0, 100))
        confidence = max(0.5, confidence_base - (i * 0.05))
        forecasts.append({
            "month_offset": i,
            "predicted_score": round(predicted, 1),
            "confidence": round(confidence, 2),
        })

    trend = "improving" if slope > 0.3 else "declining" if slope < -0.3 else "stable"
    return {
        "forecasts": forecasts,
        "current_score": round(current_score, 1),
        "trend": trend,
        "slope": round(slope, 3),
        "confidence": round(confidence_base, 2),
        "historical_dates": dates[-12:],
        "historical_scores": scores[-12:],
    }
