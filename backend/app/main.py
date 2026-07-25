from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_settings
from app.database import engine, Base, SessionLocal
from app.api.router import api_router
from app.services.data_generator import generate_all

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        from app.models import Organization
        existing = db.query(Organization).first()
        if not existing:
            print("[RiskView360] No data found. Auto-seeding database...")
            result = generate_all(db)
            print(f"[RiskView360] Seeded: {result['users']} employees, {result['labs']} labs, {result['results']} results, {result['history_months']} months history, score={result['overall_score']}, risk={result['risk_level']}")
        else:
            from app.models import User, Lab, UserResult
            user_count = db.query(User).count()
            lab_count = db.query(Lab).count()
            result_count = db.query(UserResult).count()
            print(f"[RiskView360] Database populated: {user_count} employees, {lab_count} labs, {result_count} results")
    except Exception as e:
        print(f"[RiskView360] Seeding check failed: {e}")
    finally:
        db.close()
    yield
    engine.dispose()


app = FastAPI(
    title=settings.app_name,
    version=settings.app_version,
    description="RiskView360 - Enterprise Security Posture Intelligence Platform",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)


@app.get("/api/health")
def health_check():
    return {"status": "healthy", "version": settings.app_version}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
