from fastapi import APIRouter
from app.api.routes import dashboard, users, labs, mitre, nist, posture, history, recommendations, export, generate, departments, analytics, forecast, alerts, ai_advisor, training_plans, gap_explorer

api_router = APIRouter(prefix="/api")

api_router.include_router(dashboard.router)
api_router.include_router(users.router)
api_router.include_router(labs.router)
api_router.include_router(mitre.router)
api_router.include_router(nist.router)
api_router.include_router(posture.router)
api_router.include_router(history.router)
api_router.include_router(recommendations.router)
api_router.include_router(export.router)
api_router.include_router(generate.router)
api_router.include_router(departments.router)
api_router.include_router(analytics.router)
api_router.include_router(forecast.router)
api_router.include_router(alerts.router)
api_router.include_router(ai_advisor.router)
api_router.include_router(training_plans.router)
api_router.include_router(gap_explorer.router)
