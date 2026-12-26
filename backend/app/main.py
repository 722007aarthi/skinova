from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.core.config import CORS_ORIGINS, UPLOAD_DIR
from app.database.connection import DB_BACKEND
from app.ai.predict import get_model_status
from app.routes.auth_routes import router as auth_router
from app.routes.doctor_routes import router as doctor_router
from app.routes.appointment_routes import router as appointment_router
from app.routes.skin_routes import router as skin_router
from app.routes.location_routes import router as location_router


app = FastAPI(
    title="Skinova AI",
    description="AI-powered skin health screening application",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])
app.include_router(doctor_router, prefix="/api/doctors", tags=["Doctors"])
app.include_router(appointment_router, prefix="/api/appointments", tags=["Appointments"])
app.include_router(skin_router, prefix="/api/skin", tags=["Skin Analysis"])
app.include_router(location_router, prefix="/api/location", tags=["Location"])

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(UPLOAD_DIR)), name="uploads")


@app.get("/")
def home():
    return {
        "message": "Welcome to Skinova AI Backend",
        "status": "Running",
        "database": DB_BACKEND,
        "ai_model": get_model_status()["status"],
    }


@app.get("/health")
def health_check():
    return {
        "status": "Healthy",
        "database": DB_BACKEND,
        "ai_model": get_model_status(),
    }
