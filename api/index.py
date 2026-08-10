import sys
import os

# Add backend directory to path
sys.path.append(os.path.join(os.path.dirname(__file__), "..", "backend"))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

try:
    from app.routers import auth, issues, analytics, notifications, admin, health
    from app.database import engine, Base
    # Create tables if not present
    Base.metadata.create_all(bind=engine)
except Exception as e:
    print(f"Initialization warning: {e}")

app = FastAPI(title="CivicAI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers under /api
try:
    app.include_router(health.router, prefix="/api")
    app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
    app.include_router(issues.router, prefix="/api/issues", tags=["Issues"])
    app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics"])
    app.include_router(notifications.router, prefix="/api/notifications", tags=["Notifications"])
    app.include_router(admin.router, prefix="/api/admin", tags=["Admin"])
except Exception as e:
    print(f"Router mounting warning: {e}")

@app.get("/")
def root():
    return {"message": "CivicAI FastAPI Server Running", "health": "/api/health"}
