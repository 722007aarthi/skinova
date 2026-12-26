from pydantic import BaseModel, Field
from typing import Optional, Literal


class AppointmentCreateRequest(BaseModel):
    patient: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=200)
    phone: str = Field(..., min_length=7, max_length=30)
    doctor: str = Field(..., min_length=2, max_length=120)
    doctor_id: Optional[str] = Field(default=None, max_length=100)
    specialization: str = Field(default="Dermatologist", max_length=120)
    location: str = Field(default="Chennai", max_length=120)
    fee: str = Field(default="₹500", max_length=40)
    date: str = Field(..., min_length=4, max_length=30)
    time: str = Field(..., min_length=2, max_length=30)
    notes: Optional[str] = Field(default=None, max_length=500)
    user_id: Optional[str] = None


class AppointmentUpdateRequest(BaseModel):
    status: Literal["accepted", "rejected"] = Field(..., description="New appointment status")
    notes: Optional[str] = Field(default=None, max_length=500, description="Optional notes from doctor")


class NotificationCreate(BaseModel):
    user_id: str = Field(..., min_length=1)
    title: str = Field(..., min_length=1, max_length=200)
    message: str = Field(..., min_length=1, max_length=1000)
    type: str = Field(default="appointment", max_length=50)
    related_id: Optional[str] = Field(default=None, max_length=100)
