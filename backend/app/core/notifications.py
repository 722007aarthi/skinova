"""
Notification service for Skinova AI.
Handles in-app notifications and SMS notifications via Twilio.
"""
import os
from datetime import datetime, timezone
from typing import Optional
from app.core.config import BASE_DIR
from app.database.connection import notifications_collection


# SMS Configuration (Twilio)
TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID", "")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN", "")
TWILIO_PHONE_NUMBER = os.getenv("TWILIO_PHONE_NUMBER", "")


def _is_sms_configured() -> bool:
    """Check if Twilio SMS is properly configured."""
    return bool(TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN and TWILIO_PHONE_NUMBER)


def create_notification(
    user_id: str,
    title: str,
    message: str,
    notification_type: str = "appointment",
    related_id: Optional[str] = None,
) -> dict:
    """
    Create an in-app notification for a user.
    
    Args:
        user_id: The user's ID
        title: Notification title
        message: Notification message
        notification_type: Type of notification (appointment, system, etc.)
        related_id: Optional related entity ID (e.g., appointment_id)
    
    Returns:
        The created notification document
    """
    notification = {
        "user_id": str(user_id),
        "title": title,
        "message": message,
        "type": notification_type,
        "related_id": related_id,
        "read": False,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    
    inserted = notifications_collection.insert_one(notification)
    notification["_id"] = str(inserted.inserted_id)
    
    return notification


def get_user_notifications(
    user_id: str,
    unread_only: bool = False,
    limit: int = 50,
) -> list[dict]:
    """
    Get notifications for a user.
    
    Args:
        user_id: The user's ID
        unread_only: If True, only return unread notifications
        limit: Maximum number of notifications to return
    
    Returns:
        List of notification documents
    """
    query = {"user_id": str(user_id)}
    if unread_only:
        query["read"] = False
    
    notifications = notifications_collection.find(query)
    
    # Sort by created_at descending
    sorted_notifications = sorted(
        notifications,
        key=lambda x: x.get("created_at", ""),
        reverse=True,
    )
    
    return sorted_notifications[:limit]


def mark_notification_read(notification_id: str, user_id: str) -> bool:
    """
    Mark a notification as read.
    
    Args:
        notification_id: The notification ID
        user_id: The user's ID (for verification)
    
    Returns:
        True if successful, False otherwise
    """
    result = notifications_collection.update_one(
        {"_id": notification_id, "user_id": str(user_id)},
        {"$set": {"read": True, "read_at": datetime.now(timezone.utc).isoformat()}},
    )
    
    # For SQLite fallback, update_one returns boolean
    if isinstance(result, bool):
        return result
    
    return result.modified_count > 0


def mark_all_notifications_read(user_id: str) -> int:
    """
    Mark all notifications as read for a user.
    
    Args:
        user_id: The user's ID
    
    Returns:
        Number of notifications marked as read
    """
    notifications = notifications_collection.find({"user_id": str(user_id), "read": False})
    count = 0
    
    for notification in notifications:
        success = notifications_collection.update_one(
            {"_id": notification["_id"]},
            {"$set": {"read": True, "read_at": datetime.now(timezone.utc).isoformat()}},
        )
        if success:
            count += 1
    
    return count


def send_sms(to_phone: str, message: str) -> dict:
    """
    Send an SMS notification using Twilio.
    
    Args:
        to_phone: The recipient's phone number (with country code)
        message: The SMS message content
    
    Returns:
        Dict with success status and details
    """
    if not _is_sms_configured():
        return {
            "success": False,
            "error": "SMS service not configured. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER environment variables.",
        }
    
    # Clean phone number
    clean_phone = to_phone.strip()
    if not clean_phone.startswith("+"):
        # Assume India country code if not provided
        clean_phone = f"+91{clean_phone}"
    
    try:
        from twilio.rest import Client
        
        client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
        
        message_obj = client.messages.create(
            body=message,
            from_=TWILIO_PHONE_NUMBER,
            to=clean_phone,
        )
        
        return {
            "success": True,
            "message_sid": message_obj.sid,
            "status": message_obj.status,
            "to": clean_phone,
        }
        
    except ImportError:
        return {
            "success": False,
            "error": "Twilio library not installed. Run: pip install twilio",
        }
    except Exception as e:
        return {
            "success": False,
            "error": str(e),
        }


def _format_doctor_name(name: str) -> str:
    clean = (name or "Doctor").strip()
    if clean.lower().startswith("dr.") or clean.lower().startswith("dr "):
        return clean
    return f"Dr. {clean}"


def send_appointment_status_sms(
    patient_name: str,
    patient_phone: str,
    doctor_name: str,
    appointment_date: str,
    appointment_time: str,
    status: str,
    hospital_name: str = "",
) -> dict:
    """
    Send appointment status update SMS to patient.
    """
    doc_label = _format_doctor_name(doctor_name)
    if status == "accepted":
        message = (
            f"Dear {patient_name}, your appointment with {doc_label} "
            f"on {appointment_date} at {appointment_time} has been CONFIRMED. "
        )
        if hospital_name:
            message += f"Venue: {hospital_name}. "
        message += "Thank you for using Skinova AI."
    else:
        message = (
            f"Dear {patient_name}, unfortunately your appointment request with "
            f"{doc_label} on {appointment_date} at {appointment_time} could not be confirmed. "
            f"Please book another appointment or contact the clinic directly. - Skinova AI"
        )
    
    return send_sms(patient_phone, message)


def get_unread_notification_count(user_id: str) -> int:
    """
    Get count of unread notifications for a user.
    
    Args:
        user_id: The user's ID
    
    Returns:
        Number of unread notifications
    """
    notifications = notifications_collection.find({"user_id": str(user_id), "read": False})
    return len(list(notifications))
