from datetime import datetime, timezone
from fastapi import APIRouter, UploadFile, File, Form, Header, HTTPException
from fastapi.concurrency import run_in_threadpool
from app.database.connection import predictions_collection
from app.routes.auth_routes import get_optional_user
from app.services.image_service import save_image
from app.services.prediction_service import get_prediction
from app.ai.predict import warmup_model_in_background, get_model_status

router = APIRouter()


@router.post("/warmup")
def warmup_model():
    """Start loading the AI model in the background when a user opens Skin Analysis."""
    status = get_model_status()
    if status.get("status") == "idle":
        warmup_model_in_background()
    return get_model_status()


@router.post("/analyze")
async def analyze_skin(
    file: UploadFile = File(...),
    symptoms: str = Form(default=""),
    language: str = Form(default="English"),
    duration: str = Form(default=""),
    authorization: str | None = Header(default=None),
):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Please upload a valid image.")

    image_path = await save_image(file)
    result = await run_in_threadpool(get_prediction, image_path)

    user = get_optional_user(authorization)
    record = {
        "image_name": file.filename or "uploaded_image",
        "symptoms": symptoms.strip(),
        "language": language.strip() or "English",
        "duration": duration.strip(),
        "result": result,
        "user_id": str(user["_id"]) if user else None,
        "user_email": user.get("email") if user else None,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    inserted = predictions_collection.insert_one(record)

    return {
        "message": "Image uploaded successfully",
        "report_id": str(inserted.inserted_id),
        "created_at": record["created_at"],
        "result": result,
    }


@router.get("/history")
def get_analysis_history(authorization: str | None = Header(default=None)):
    user = get_optional_user(authorization)
    records = predictions_collection.find()
    if user:
        user_id = str(user.get("_id"))
        user_email = user.get("email")
        records = [
            r for r in records
            if r.get("user_id") == user_id or (user_email and r.get("user_email") == user_email)
        ]

    records.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return {
        "reports": [
            {
                "id": str(r.get("_id")),
                "image_name": r.get("image_name"),
                "symptoms": r.get("symptoms"),
                "language": r.get("language"),
                "duration": r.get("duration"),
                "result": r.get("result"),
                "created_at": r.get("created_at"),
            }
            for r in records
        ]
    }
