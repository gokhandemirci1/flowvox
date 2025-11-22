from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from typing import List
from datetime import datetime
from database import get_db
from models import Appointment
from routes.auth import get_current_admin

router = APIRouter(prefix="/api", tags=["appointments"])

class AppointmentCreate(BaseModel):
    name: str
    phone: str
    email: EmailStr
    service_type: str
    appointment_date: str
    appointment_time: str
    notes: str = None

class AppointmentResponse(BaseModel):
    id: int
    name: str
    phone: str
    email: str
    service_type: str
    appointment_date: str
    appointment_time: str
    notes: str = None
    created_at: str

    class Config:
        from_attributes = True

@router.post("/appointment", response_model=dict)
def create_appointment(appointment: AppointmentCreate, db: Session = Depends(get_db)):
    """
    Create a new appointment
    """
    # Validate service type
    if appointment.service_type not in ["Bireysel", "Kurumsal"]:
        raise HTTPException(status_code=400, detail="Service type must be 'Bireysel' or 'Kurumsal'")
    
    # Create appointment object
    db_appointment = Appointment(
        name=appointment.name,
        phone=appointment.phone,
        email=appointment.email,
        service_type=appointment.service_type,
        appointment_date=appointment.appointment_date,
        appointment_time=appointment.appointment_time,
        notes=appointment.notes
    )
    
    # Save to database
    db.add(db_appointment)
    db.commit()
    db.refresh(db_appointment)
    
    return {
        "success": True,
        "message": "Randevu talebinizi aldık, en kısa sürede dönüş yapacağız.",
        "id": db_appointment.id
    }

@router.get("/appointments", response_model=List[AppointmentResponse])
def get_appointments(
    db: Session = Depends(get_db),
    current_admin: dict = Depends(get_current_admin)
):
    """
    Get all appointments (Admin only)
    """
    appointments = db.query(Appointment).order_by(Appointment.created_at.desc()).all()
    return [appointment.to_dict() for appointment in appointments]

