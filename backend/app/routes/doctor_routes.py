import json
import math
import re
import uuid
from datetime import datetime, timezone
from pathlib import Path
from fastapi import APIRouter, File, Form, HTTPException, Header, Query, UploadFile
from app.core.config import UPLOAD_DIR
from app.database.connection import DB_BACKEND, doctors_collection, appointments_collection, predictions_collection
from app.routes.auth_routes import _create_token, _hash_password, _verify_password

router = APIRouter()

DOCTOR_UPLOAD_DIR = UPLOAD_DIR / "doctors"
DOCTOR_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_PHOTO_BYTES = 5 * 1024 * 1024
EARTH_RADIUS_KM = 6371.0


def _haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (
        math.sin(delta_phi / 2.0) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2
    )
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return round(EARTH_RADIUS_KM * c, 2)


def _parse_fee_amount(raw_fee) -> float | None:
    if raw_fee is None:
        return None
    if isinstance(raw_fee, (int, float)):
        return float(raw_fee)
    cleaned = re.sub(r"[^0-9.]", "", str(raw_fee))
    if not cleaned:
        return None
    try:
        return float(cleaned)
    except ValueError:
        return None


def _parse_rating(raw_rating) -> float | None:
    if raw_rating is None or isinstance(raw_rating, bool):
        return None
    if isinstance(raw_rating, (int, float)):
        value = float(raw_rating)
        return round(value, 1) if 0 < value <= 5 else None
    text = str(raw_rating).strip()
    if not text:
        return None
    try:
        value = float(text)
        return round(value, 1) if 0 < value <= 5 else None
    except ValueError:
        return None


def _parse_coord(value) -> float | None:
    if value is None or isinstance(value, bool):
        return None
    try:
        num = float(str(value).strip())
        return num if math.isfinite(num) else None
    except ValueError:
        return None


def _serialize_doctor(d: dict, distance_km: float | None = None) -> dict:
    city = d.get("city") or d.get("location") or ""
    fee_amount = _parse_fee_amount(d.get("fee"))
    formatted_fee = d.get("fee") or (f"₹{int(fee_amount)}" if fee_amount is not None else "")
    lat = _parse_coord(d.get("latitude"))
    lon = _parse_coord(d.get("longitude"))

    return {
        "id": str(d.get("_id")),
        "name": d.get("name"),
        "email": d.get("email"),
        "phone": d.get("phone"),
        "specialization": d.get("specialization") or "",
        "experience": d.get("experience") or "",
        "hospital_name": d.get("hospital_name") or "",
        "hospital_address": d.get("hospital_address") or "",
        "location": city,
        "city": city,
        "district": d.get("district") or "",
        "area": d.get("area") or "",
        "latitude": lat,
        "longitude": lon,
        "distance_km": distance_km,
        "fee": formatted_fee,
        "fee_amount": fee_amount,
        "rating": _parse_rating(d.get("rating")),
        "review_count": d.get("review_count") if isinstance(d.get("review_count"), int) else None,
        "available_days": d.get("available_days") or [],
        "available_timings": d.get("available_timings") or "",
        "image": d.get("image") or "",
        "is_registered": True,
    }


def _parse_days(raw_days: str) -> list[str]:
    text = (raw_days or "").strip()
    if not text:
        return []
    try:
        parsed = json.loads(text)
        if isinstance(parsed, list):
            return [str(day).strip() for day in parsed if str(day).strip()]
    except json.JSONDecodeError:
        pass
    return [part.strip() for part in text.split(",") if part.strip()]


def _query_doctors(
    *,
    city: str | None = None,
    lat: float | None = None,
    lon: float | None = None,
    max_distance_km: float | None = None,
    specialization: str | None = None,
    max_fee: float | None = None,
    available_day: str | None = None,
) -> dict:
    has_patient_coords = lat is not None and lon is not None

    all_docs = [
        d for d in doctors_collection.find()
        if not d.get("is_sample", False)
    ]

    specializations = sorted(
        {
            (d.get("specialization") or "").strip()
            for d in all_docs
            if (d.get("specialization") or "").strip()
        }
    )

    city_needle = (city or "").strip().lower()
    spec_needle = (specialization or "").strip().lower()
    day_needle = (available_day or "").strip().lower()[:3]

    results = []
    for d in all_docs:
        if city_needle:
            haystack = " ".join(
                [
                    d.get("location") or "",
                    d.get("city") or "",
                    d.get("district") or "",
                    d.get("area") or "",
                    d.get("hospital_name") or "",
                    d.get("hospital_address") or "",
                ]
            ).lower()
            if city_needle not in haystack:
                continue

        if spec_needle:
            doc_spec = (d.get("specialization") or "").strip().lower()
            if spec_needle != doc_spec:
                continue

        if max_fee is not None:
            fee_amount = _parse_fee_amount(d.get("fee"))
            if fee_amount is None or fee_amount > max_fee:
                continue

        if day_needle:
            doc_days = [str(day).strip().lower()[:3] for day in (d.get("available_days") or [])]
            if day_needle not in doc_days:
                continue

        distance_km = None
        if has_patient_coords:
            doc_lat = _parse_coord(d.get("latitude"))
            doc_lon = _parse_coord(d.get("longitude"))
            if doc_lat is not None and doc_lon is not None:
                distance_km = _haversine_km(lat, lon, doc_lat, doc_lon)

        if max_distance_km is not None and has_patient_coords:
            if distance_km is None or distance_km > max_distance_km:
                continue

        results.append((d, distance_km))

    if has_patient_coords:
        results.sort(
            key=lambda item: (
                item[1] is None,
                item[1] if item[1] is not None else float("inf"),
                (item[0].get("name") or "").lower(),
            )
        )
    else:
        results.sort(
            key=lambda item: item[0].get("created_at") or "",
            reverse=True,
        )

    serialized = [_serialize_doctor(doc, dist) for doc, dist in results]
    return {
        "doctors": serialized,
        "total_registered": len(all_docs),
        "total_matched": len(serialized),
        "specializations": specializations,
        "has_coordinates": has_patient_coords,
        "sorted_by": "distance" if has_patient_coords else "recent",
        "database": DB_BACKEND,
    }


@router.get("")
def list_doctors(
    city: str | None = Query(default=None),
    lat: float | None = Query(default=None, ge=-90, le=90),
    lon: float | None = Query(default=None, ge=-180, le=180),
    max_distance_km: float | None = Query(default=None, gt=0),
    specialization: str | None = Query(default=None),
    max_fee: float | None = Query(default=None, ge=0),
    available_day: str | None = Query(default=None),
):
    return _query_doctors(
        city=city,
        lat=lat,
        lon=lon,
        max_distance_km=max_distance_km,
        specialization=specialization,
        max_fee=max_fee,
        available_day=available_day,
    )


@router.get("/nearby")
def search_nearby_doctors(
    lat: float = Query(..., ge=-90, le=90),
    lon: float = Query(..., ge=-180, le=180),
    max_distance_km: float | None = Query(default=None, gt=0),
    specialization: str | None = Query(default=None),
    max_fee: float | None = Query(default=None, ge=0),
    available_day: str | None = Query(default=None),
    city: str | None = Query(default=None),
):
    return _query_doctors(
        city=city,
        lat=lat,
        lon=lon,
        max_distance_km=max_distance_km,
        specialization=specialization,
        max_fee=max_fee,
        available_day=available_day,
    )


@router.post("/register", status_code=201)
async def register_doctor(
    name: str = Form(...),
    email: str = Form(...),
    password: str = Form(...),
    phone: str = Form(...),
    specialization: str = Form(...),
    hospital_name: str = Form(...),
    hospital_address: str = Form(...),
    city: str = Form(...),
    district: str = Form(...),
    area: str = Form(...),
    latitude: str = Form(default=""),
    longitude: str = Form(default=""),
    fee: str = Form(...),
    available_days: str = Form(...),
    available_timings: str = Form(...),
    experience: str = Form(default=""),
    photo: UploadFile | None = File(default=None),
):
    clean_email = email.strip().lower()
    if "@" not in clean_email:
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")

    if len(password) < 8:
        raise HTTPException(status_code=400, detail="Password must contain at least 8 characters.")

    existing = doctors_collection.find_one({"email": clean_email})
    if existing:
        raise HTTPException(status_code=409, detail="A doctor account with this email already exists.")

    days_list = _parse_days(available_days)
    if not days_list:
        raise HTTPException(status_code=400, detail="Please select at least one available appointment day.")

    parsed_lat = None
    parsed_lon = None
    if latitude.strip() or longitude.strip():
        try:
            parsed_lat = round(float(latitude.strip()), 6)
            parsed_lon = round(float(longitude.strip()), 6)
            if not (-90 <= parsed_lat <= 90 and -180 <= parsed_lon <= 180):
                raise ValueError("Out of range")
        except ValueError as exc:
            raise HTTPException(
                status_code=400,
                detail="Please enter valid GPS latitude (-90 to 90) and longitude (-180 to 180).",
            ) from exc

    formatted_fee = fee.strip()
    if formatted_fee and not formatted_fee.startswith("₹"):
        formatted_fee = f"₹{formatted_fee}"

    photo_url = ""
    if photo and photo.filename:
        if not photo.content_type or not photo.content_type.startswith("image/"):
            raise HTTPException(status_code=400, detail="Profile photo must be a valid image file.")
        content = await photo.read()
        if len(content) > MAX_PHOTO_BYTES:
            raise HTTPException(status_code=400, detail="Profile photo must be smaller than 5 MB.")
        DOCTOR_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
        ext = Path(photo.filename).suffix.lower() or ".jpg"
        file_name = f"{uuid.uuid4()}{ext}"
        (DOCTOR_UPLOAD_DIR / file_name).write_bytes(content)
        photo_url = f"/uploads/doctors/{file_name}"

    clean_city = city.strip()
    doc = {
        "role": "doctor",
        "name": name.strip(),
        "email": clean_email,
        "password_hash": _hash_password(password),
        "phone": phone.strip(),
        "specialization": specialization.strip(),
        "experience": experience.strip(),
        "hospital_name": hospital_name.strip(),
        "hospital_address": hospital_address.strip(),
        "location": clean_city,
        "city": clean_city,
        "district": district.strip(),
        "area": area.strip(),
        "latitude": parsed_lat,
        "longitude": parsed_lon,
        "fee": formatted_fee,
        "rating": None,
        "review_count": None,
        "available_days": days_list,
        "available_timings": available_timings.strip(),
        "image": photo_url,
        "is_sample": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }

    inserted = doctors_collection.insert_one(doc)
    doc["_id"] = str(inserted.inserted_id)

    token = _create_token(doc["_id"], clean_email)
    return {
        "message": "Doctor account registered successfully.",
        "token": token,
        "doctor": _serialize_doctor(doc),
    }


@router.post("/login")
def login_doctor(
    email: str = Form(...),
    password: str = Form(...),
):
    """Login endpoint for doctors."""
    clean_email = email.strip().lower()
    
    doctor = doctors_collection.find_one({"email": clean_email})
    if not doctor:
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    
    if not _verify_password(password, doctor.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid email or password.")
    
    token = _create_token(str(doctor["_id"]), clean_email)
    
    return {
        "message": "Login successful.",
        "token": token,
        "doctor": _serialize_doctor(doctor),
    }


@router.get("/me")
def get_doctor_profile(authorization: str | None = Header(default=None)):
    """Get the authenticated doctor's profile."""
    from app.routes.auth_routes import _decode_token
    
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated.")
    
    token = authorization.split(" ", 1)[1].strip()
    payload = _decode_token(token)
    
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token.")
    
    doctor = doctors_collection.find_one({"email": payload.get("email", "").lower()})
    
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found.")
    
    return {"doctor": _serialize_doctor(doctor)}


@router.get("/dashboard")
def get_doctor_dashboard(authorization: str | None = Header(default=None)):
    """
    Get doctor's dashboard with appointment statistics and recent activity.
    """
    from app.routes.auth_routes import _decode_token
    from app.core.notifications import get_unread_notification_count
    
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated.")
    
    token = authorization.split(" ", 1)[1].strip()
    payload = _decode_token(token)
    
    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token.")
    
    doctor = doctors_collection.find_one({"email": payload.get("email", "").lower()})
    
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found.")
    
    doctor_id = str(doctor.get("_id"))
    doctor_name = doctor.get("name", "")
    
    # Get appointments for this doctor
    all_appointments = appointments_collection.find()
    
    doctor_appointments = []
    for apt in all_appointments:
        if apt.get("doctor_id") == doctor_id or apt.get("doctor", "").lower() == doctor_name.lower():
            doctor_appointments.append(apt)
    
    # Calculate statistics
    stats = {
        "total_appointments": len(doctor_appointments),
        "pending": 0,
        "accepted": 0,
        "rejected": 0,
        "cancelled": 0,
    }
    
    for apt in doctor_appointments:
        status = apt.get("status", "pending").lower()
        if status in stats:
            stats[status] += 1
    
    # Get recent appointments
    sorted_appointments = sorted(
        doctor_appointments,
        key=lambda x: x.get("created_at", ""),
        reverse=True,
    )
    
    recent_appointments = []
    for apt in sorted_appointments[:10]:
        recent_appointments.append({
            "id": str(apt.get("_id")),
            "patient": apt.get("patient"),
            "email": apt.get("email"),
            "phone": apt.get("phone"),
            "date": apt.get("date"),
            "time": apt.get("time"),
            "status": apt.get("status", "pending"),
            "created_at": apt.get("created_at"),
        })
    
    # Get unread notification count
    unread_notifications = get_unread_notification_count(doctor_id)
    
    return {
        "doctor": _serialize_doctor(doctor),
        "stats": stats,
        "recent_appointments": recent_appointments,
        "unread_notifications": unread_notifications,
    }
