from fastapi import APIRouter
from app.api.routes import dashboard, users, labs, mitre, nist, posture, history, recommendations, export, generate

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
