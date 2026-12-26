import base64
import hashlib
import hmac
import json
import secrets
import time
from datetime import datetime, timezone
from fastapi import APIRouter, Header, HTTPException
from app.core.config import SECRET_KEY
from app.database.connection import users_collection, appointments_collection, predictions_collection
from app.schemas.user_schema import RegisterRequest, LoginRequest

router = APIRouter()


def _hash_password(password: str, salt: str | None = None) -> str:
    if salt is None:
        salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 100_000)
    return f"{salt}${dk.hex()}"


def _verify_password(password: str, stored_hash: str) -> bool:
    if "$" not in stored_hash:
        return False
    salt, expected = stored_hash.split("$", 1)
    candidate = _hash_password(password, salt).split("$", 1)[1]
    return hmac.compare_digest(candidate, expected)


def _create_token(user_id: str, email: str) -> str:
    payload = {
        "sub": str(user_id),
        "email": email,
        "exp": int(time.time()) + 60 * 60 * 24 * 7,
    }
    encoded = base64.urlsafe_b64encode(json.dumps(payload).encode("utf-8")).decode("utf-8")
    sig = hmac.new(SECRET_KEY.encode("utf-8"), encoded.encode("utf-8"), hashlib.sha256).hexdigest()
    return f"{encoded}.{sig}"


def _decode_token(token: str) -> dict | None:
    try:
        encoded, sig = token.split(".", 1)
        expected = hmac.new(SECRET_KEY.encode("utf-8"), encoded.encode("utf-8"), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig, expected):
            return None
        payload = json.loads(base64.urlsafe_b64decode(encoded.encode("utf-8")).decode("utf-8"))
        if payload.get("exp", 0) < int(time.time()):
            return None
        return payload
    except Exception:
        return None


def _public_user(user: dict) -> dict:
    return {
        "id": str(user.get("_id")),
        "name": user.get("name"),
        "email": user.get("email"),
        "phone": user.get("phone"),
        "created_at": user.get("created_at"),
    }


def get_optional_user(authorization: str | None) -> dict | None:
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    token = authorization.split(" ", 1)[1].strip()
    payload = _decode_token(token)
    if not payload:
        return None
    return users_collection.find_one({"email": payload["email"]})


@router.post("/register", status_code=201)
def register(payload: RegisterRequest):
    email = payload.email.strip().lower()
    if "@" not in email:
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")

    existing = users_collection.find_one({"email": email})
    if existing:
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    user_doc = {
        "name": payload.name.strip(),
        "email": email,
        "phone": payload.phone.strip(),
        "password_hash": _hash_password(payload.password),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    inserted = users_collection.insert_one(user_doc)
    user_doc["_id"] = str(inserted.inserted_id)

    token = _create_token(user_doc["_id"], email)
    return {
        "message": "Account created successfully.",
        "token": token,
        "user": _public_user(user_doc),
    }


@router.post("/login")
def login(payload: LoginRequest):
    email = payload.email.strip().lower()
    user = users_collection.find_one({"email": email})
    if not user or not _verify_password(payload.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    token = _create_token(str(user["_id"]), email)
    return {
        "message": "Login successful.",
        "token": token,
        "user": _public_user(user),
    }


@router.get("/me")
def me(authorization: str | None = Header(default=None)):
    user = get_optional_user(authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated.")
    return {"user": _public_user(user)}


@router.get("/dashboard")
def dashboard(authorization: str | None = Header(default=None)):
    user = get_optional_user(authorization)
    if user:
        email = user.get("email")
        user_id = str(user.get("_id"))
        analyses = [
            p for p in predictions_collection.find()
            if p.get("user_id") == user_id or (email and p.get("user_email") == email)
        ]
        appointments = [
            a for a in appointments_collection.find()
            if a.get("user_id") == user_id or (email and a.get("email") == email)
        ]
    else:
        analyses = predictions_collection.find()
        appointments = appointments_collection.find()

    analyses_sorted = sorted(analyses, key=lambda x: x.get("created_at", ""), reverse=True)
    appointments_sorted = sorted(appointments, key=lambda x: x.get("created_at", ""), reverse=True)

    recent_activity = []
    for item in analyses_sorted[:5]:
        recent_activity.append({
            "type": "analysis",
            "title": f"Skin screening: {item.get('image_name', 'Uploaded image')}",
            "subtitle": item.get("symptoms") or "Image screening submitted",
            "status": item.get("result", {}).get("status", "completed"),
            "created_at": item.get("created_at"),
        })
    for appt in appointments_sorted[:5]:
        recent_activity.append({
            "type": "appointment",
            "title": f"Appointment with {appt.get('doctor')}",
            "subtitle": f"{appt.get('date')} at {appt.get('time')} · {appt.get('location')}",
            "status": appt.get("status", "Confirmed"),
            "created_at": appt.get("created_at"),
        })
    recent_activity.sort(key=lambda x: x.get("created_at") or "", reverse=True)

    return {
        "user": _public_user(user) if user else None,
        "stats": {
            "analyses_count": len(analyses),
            "appointments_count": len(appointments),
            "reports_count": len(analyses),
        },
        "recent_activity": recent_activity[:6],
    }
