from datetime import datetime, timezone
from fastapi import APIRouter, Header, HTTPException, Query
from app.database.connection import appointments_collection, requests_collection, doctors_collection, users_collection
from app.routes.auth_routes import get_optional_user
from app.schemas.appointment_schema import AppointmentCreateRequest, AppointmentUpdateRequest
from app.schemas.user_schema import ConsultationRequest
from app.core.notifications import (
    create_notification,
    get_user_notifications,
    mark_notification_read,
    mark_all_notifications_read,
    get_unread_notification_count,
    send_appointment_status_sms,
)

router = APIRouter()


def _serialize_appointment(doc: dict) -> dict:
    return {
        "id": str(doc.get("_id")),
        "patient": doc.get("patient"),
        "email": doc.get("email"),
        "phone": doc.get("phone"),
        "doctor": doc.get("doctor"),
        "doctor_id": doc.get("doctor_id"),
        "specialization": doc.get("specialization"),
        "location": doc.get("location"),
        "fee": doc.get("fee"),
        "date": doc.get("date"),
        "time": doc.get("time"),
        "status": doc.get("status", "pending"),
        "notes": doc.get("notes"),
        "doctor_notes": doc.get("doctor_notes"),
        "user_id": doc.get("user_id"),
        "created_at": doc.get("created_at"),
        "updated_at": doc.get("updated_at"),
    }


def _get_doctor_from_auth(authorization: str | None) -> dict | None:
    """Extract doctor from authorization header."""
    if not authorization or not authorization.lower().startswith("bearer "):
        return None
    
    from app.routes.auth_routes import _decode_token
    
    token = authorization.split(" ", 1)[1].strip()
    payload = _decode_token(token)
    if not payload:
        return None
    
    # Check if user is a doctor
    doctor = doctors_collection.find_one({"email": payload.get("email", "").lower()})
    return doctor


# ============================================================================
# PATIENT ENDPOINTS
# ============================================================================

@router.get("")
def list_appointments(
    email: str | None = Query(default=None),
    authorization: str | None = Header(default=None),
):
    """List appointments for a patient (authenticated or by email)."""
    user = get_optional_user(authorization)
    all_appointments = appointments_collection.find()

    if user:
        user_id = str(user.get("_id"))
        user_email = user.get("email", "").lower()
        filtered = [
            a for a in all_appointments
            if a.get("user_id") == user_id or a.get("email", "").lower() == user_email
        ]
    elif email:
        needle = email.strip().lower()
        filtered = [a for a in all_appointments if a.get("email", "").lower() == needle]
    else:
        filtered = all_appointments

    filtered.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return {"appointments": [_serialize_appointment(a) for a in filtered]}


@router.post("", status_code=201)
def create_appointment(
    payload: AppointmentCreateRequest,
    authorization: str | None = Header(default=None),
):
    """
    Create a new appointment request.
    Status is 'pending' until doctor accepts or rejects.
    """
    user = get_optional_user(authorization)
    
    # Verify doctor exists if doctor_id is provided
    doctor_info = None
    if payload.doctor_id:
        lookup_ids = [payload.doctor_id]
        try:
            from bson import ObjectId
            lookup_ids.append(ObjectId(payload.doctor_id))
        except Exception:
            pass
        for candidate_id in lookup_ids:
            doctor_info = doctors_collection.find_one({"_id": candidate_id})
            if doctor_info:
                break
        if not doctor_info:
            raise HTTPException(status_code=404, detail="Doctor not found.")
    
    doc = {
        "patient": payload.patient.strip(),
        "email": payload.email.strip().lower(),
        "phone": payload.phone.strip(),
        "doctor": payload.doctor.strip(),
        "doctor_id": payload.doctor_id,
        "specialization": payload.specialization.strip(),
        "location": payload.location.strip(),
        "fee": payload.fee.strip(),
        "date": payload.date.strip(),
        "time": payload.time.strip(),
        "notes": payload.notes.strip() if payload.notes else None,
        "status": "pending",  # Changed from "Confirmed" to "pending"
        "user_id": str(user["_id"]) if user else payload.user_id,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": None,
    }
    
    inserted = appointments_collection.insert_one(doc)
    doc["_id"] = str(inserted.inserted_id)
    
    # Create notification for the doctor
    if doctor_info:
        create_notification(
            user_id=doctor_info["_id"],
            title="New Appointment Request",
            message=f"{payload.patient} has requested an appointment on {payload.date} at {payload.time}.",
            notification_type="appointment",
            related_id=str(doc["_id"]),
        )
    
    return {
        "message": "Appointment request submitted. Waiting for doctor confirmation.",
        "appointment": _serialize_appointment(doc),
    }


@router.patch("/{appointment_id}/cancel")
def cancel_appointment(appointment_id: str, authorization: str | None = Header(default=None)):
    """Cancel an appointment (by patient)."""
    lookup_ids = [appointment_id]
    try:
        from bson import ObjectId
        lookup_ids.append(ObjectId(appointment_id))
    except Exception:
        pass

    existing = None
    matched_id = None
    for candidate_id in lookup_ids:
        existing = appointments_collection.find_one({"_id": candidate_id})
        if existing:
            matched_id = candidate_id
            break

    if not existing:
        raise HTTPException(status_code=404, detail="Appointment not found.")

    # Check if appointment can be cancelled
    current_status = existing.get("status", "")
    if current_status == "cancelled":
        raise HTTPException(status_code=400, detail="Appointment is already cancelled.")
    
    # Optional: Verify ownership if user is authenticated
    user = get_optional_user(authorization)
    if user:
        user_id = str(user.get("_id"))
        user_email = user.get("email", "").lower()
        if existing.get("user_id") != user_id and existing.get("email", "").lower() != user_email:
            raise HTTPException(status_code=403, detail="You can only cancel your own appointments.")

    appointments_collection.update_one(
        {"_id": matched_id},
        {"$set": {
            "status": "cancelled",
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }},
    )
    existing["status"] = "cancelled"
    
    return {
        "message": "Appointment cancelled successfully.",
        "appointment": _serialize_appointment(existing),
    }


@router.post("/request", status_code=201)
def submit_consultation_request(payload: ConsultationRequest):
    """Submit a general consultation request."""
    doc = {
        "name": payload.name.strip(),
        "email": payload.email.strip().lower(),
        "phone": payload.phone.strip(),
        "service": payload.service.strip(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    inserted = requests_collection.insert_one(doc)
    return {
        "message": "Request submitted successfully.",
        "request_id": str(inserted.inserted_id),
    }


# ============================================================================
# DOCTOR ENDPOINTS
# ============================================================================

@router.get("/doctor")
def get_doctor_appointments(
    status: str | None = Query(default=None, description="Filter by status: pending, accepted, rejected, cancelled"),
    authorization: str | None = Header(default=None),
):
    """
    Get all appointments for the authenticated doctor.
    Doctors can view and manage their incoming appointment requests.
    """
    doctor = _get_doctor_from_auth(authorization)
    if not doctor:
        raise HTTPException(status_code=401, detail="Doctor authentication required.")
    
    doctor_id = str(doctor.get("_id"))
    doctor_name = doctor.get("name", "")
    doctor_email = doctor.get("email", "").lower()
    
    # Find appointments for this doctor
    all_appointments = appointments_collection.find()
    
    filtered = []
    for apt in all_appointments:
        # Match by doctor_id or doctor name
        if apt.get("doctor_id") == doctor_id:
            filtered.append(apt)
        elif apt.get("doctor", "").lower() == doctor_name.lower():
            filtered.append(apt)
        elif apt.get("doctor_email", "").lower() == doctor_email:
            filtered.append(apt)
    
    # Filter by status if provided
    if status:
        status_lower = status.lower()
        filtered = [a for a in filtered if a.get("status", "").lower() == status_lower]
    
    # Sort by created_at descending
    filtered.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    
    return {
        "doctor": {
            "id": doctor_id,
            "name": doctor_name,
            "email": doctor_email,
        },
        "appointments": [_serialize_appointment(a) for a in filtered],
        "total": len(filtered),
    }


@router.get("/doctor/stats")
def get_doctor_appointment_stats(authorization: str | None = Header(default=None)):
    """Get appointment statistics for the authenticated doctor."""
    doctor = _get_doctor_from_auth(authorization)
    if not doctor:
        raise HTTPException(status_code=401, detail="Doctor authentication required.")
    
    doctor_id = str(doctor.get("_id"))
    doctor_name = doctor.get("name", "")
    
    # Find appointments for this doctor
    all_appointments = appointments_collection.find()
    
    filtered = []
    for apt in all_appointments:
        if apt.get("doctor_id") == doctor_id or apt.get("doctor", "").lower() == doctor_name.lower():
            filtered.append(apt)
    
    stats = {
        "total": len(filtered),
        "pending": 0,
        "accepted": 0,
        "rejected": 0,
        "cancelled": 0,
    }
    
    for apt in filtered:
        status = apt.get("status", "pending").lower()
        if status in stats:
            stats[status] += 1
    
    return stats


@router.patch("/{appointment_id}/status")
def update_appointment_status(
    appointment_id: str,
    payload: AppointmentUpdateRequest,
    authorization: str | None = Header(default=None),
):
    """
    Update appointment status (accept or reject) by the doctor.
    Sends in-app notification and SMS to the patient.
    """
    doctor = _get_doctor_from_auth(authorization)
    if not doctor:
        raise HTTPException(status_code=401, detail="Doctor authentication required.")
    
    # Find the appointment
    lookup_ids = [appointment_id]
    try:
        from bson import ObjectId
        lookup_ids.append(ObjectId(appointment_id))
    except Exception:
        pass

    existing = None
    matched_id = None
    for candidate_id in lookup_ids:
        existing = appointments_collection.find_one({"_id": candidate_id})
        if existing:
            matched_id = candidate_id
            break

    if not existing:
        raise HTTPException(status_code=404, detail="Appointment not found.")

    # Verify this doctor owns this appointment
    doctor_id = str(doctor.get("_id"))
    doctor_name = doctor.get("name", "")
    
    is_owner = (
        existing.get("doctor_id") == doctor_id or
        existing.get("doctor", "").lower() == doctor_name.lower()
    )
    
    if not is_owner:
        raise HTTPException(status_code=403, detail="You can only update your own appointments.")

    # Check current status
    current_status = existing.get("status", "pending")
    if current_status != "pending":
        raise HTTPException(
            status_code=400, 
            detail=f"Cannot update appointment. Current status is '{current_status}'. Only pending appointments can be accepted or rejected."
        )

    # Update the appointment
    new_status = payload.status.lower()
    update_data = {
        "status": new_status,
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    
    if payload.notes:
        update_data["doctor_notes"] = payload.notes.strip()
    
    appointments_collection.update_one(
        {"_id": matched_id},
        {"$set": update_data},
    )
    
    # Update the existing doc for response
    existing.update(update_data)
    
    # Get patient info for notifications
    patient_name = existing.get("patient", "Patient")
    patient_phone = existing.get("phone", "")
    patient_email = existing.get("email", "")
    patient_user_id = existing.get("user_id")
    
    # Create in-app notification for the patient
    if patient_user_id:
        doc_label = doctor_name if doctor_name.lower().startswith(("dr.", "dr ")) else f"Dr. {doctor_name}"
        notification_title = "Appointment Accepted" if new_status == "accepted" else "Appointment Rejected"
        notification_message = (
            f"Your appointment with {doc_label} on {existing.get('date')} at {existing.get('time')} has been {new_status}."
        )
        if payload.notes:
            notification_message += f" Note: {payload.notes}"
        
        create_notification(
            user_id=patient_user_id,
            title=notification_title,
            message=notification_message,
            notification_type="appointment",
            related_id=appointment_id,
        )
    
    # Send SMS notification to patient
    sms_result = None
    if patient_phone:
        hospital_name = doctor.get("hospital_name", "")
        sms_result = send_appointment_status_sms(
            patient_name=patient_name,
            patient_phone=patient_phone,
            doctor_name=doctor_name,
            appointment_date=existing.get("date", ""),
            appointment_time=existing.get("time", ""),
            status=new_status,
            hospital_name=hospital_name,
        )
    
    return {
        "message": f"Appointment {new_status} successfully.",
        "appointment": _serialize_appointment(existing),
        "notification_sent": patient_user_id is not None,
        "sms_sent": sms_result.get("success", False) if sms_result else False,
        "sms_details": sms_result if sms_result else None,
    }


# ============================================================================
# NOTIFICATION ENDPOINTS
# ============================================================================

@router.get("/notifications")
def list_notifications(
    authorization: str | None = Header(default=None),
    unread_only: bool = Query(default=False),
):
    """Get notifications for the authenticated user (patient or doctor)."""
    user = get_optional_user(authorization)
    doctor = _get_doctor_from_auth(authorization)
    
    if not user and not doctor:
        raise HTTPException(status_code=401, detail="Authentication required.")
    
    # Use user_id or doctor_id
    entity = user or doctor
    user_id = str(entity.get("_id"))
    
    notifications = get_user_notifications(user_id, unread_only=unread_only)
    
    return {
        "notifications": [
            {
                "id": str(n.get("_id")),
                "title": n.get("title"),
                "message": n.get("message"),
                "type": n.get("type"),
                "read": n.get("read", False),
                "created_at": n.get("created_at"),
            }
            for n in notifications
        ],
        "unread_count": get_unread_notification_count(user_id),
    }


@router.patch("/notifications/{notification_id}/read")
def mark_single_notification_read(
    notification_id: str,
    authorization: str | None = Header(default=None),
):
    """Mark a single notification as read."""
    user = get_optional_user(authorization)
    doctor = _get_doctor_from_auth(authorization)
    
    if not user and not doctor:
        raise HTTPException(status_code=401, detail="Authentication required.")
    
    entity = user or doctor
    user_id = str(entity.get("_id"))
    
    success = mark_notification_read(notification_id, user_id)
    
    if not success:
        raise HTTPException(status_code=404, detail="Notification not found.")
    
    return {"message": "Notification marked as read."}


@router.post("/notifications/read-all")
def mark_all_read(authorization: str | None = Header(default=None)):
    """Mark all notifications as read for the authenticated user."""
    user = get_optional_user(authorization)
    doctor = _get_doctor_from_auth(authorization)
    
    if not user and not doctor:
        raise HTTPException(status_code=401, detail="Authentication required.")
    
    entity = user or doctor
    user_id = str(entity.get("_id"))
    
    count = mark_all_notifications_read(user_id)
    
    return {
        "message": f"Marked {count} notifications as read.",
        "count": count,
    }
