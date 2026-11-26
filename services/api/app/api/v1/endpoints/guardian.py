from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.services.guardian_engine import guardian_engine
from app.schemas.all_schemas import EmergencySimulateRequest, EmergencyCancelRequest, EmergencySOSRequest
from app.models.emergency import EmergencyContact, EmergencyEvent
from app.api.v1.endpoints.auth import get_current_user
from app.models.user import User

router = APIRouter()

@router.post("/simulate-impact")
def simulate_impact(req: EmergencySimulateRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    event = guardian_engine.simulate_telemetry_event(
        user_id=current_user.id,
        user_name=current_user.full_name,
        lat=req.latitude,
        lng=req.longitude,
        speed_kmh=req.speed_kmh or 65.0,
        g_force=req.g_force or 4.2,
        tilt_angle_deg=req.tilt_angle_deg or 78.0,
        is_simulation=True
    )
    return event

@router.post("/cancel-countdown")
def cancel_countdown(req: EmergencyCancelRequest, current_user: User = Depends(get_current_user)):
    result = guardian_engine.confirm_user_safe(req.event_id, req.reason or "I am safe. False alarm.")
    return result

@router.post("/trigger-sos")
def trigger_sos(req: EmergencySOSRequest, current_user: User = Depends(get_current_user)):
    result = guardian_engine.trigger_immediate_sos(
        user_id=current_user.id,
        user_name=current_user.full_name,
        lat=req.latitude,
        lng=req.longitude,
        location_name=req.location_name or "Paratwada Ghat Highway",
        vehicle_model=req.vehicle_model or "Royal Enfield Himalayan 450"
    )
    return result

@router.get("/contacts")
def list_emergency_contacts(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    contacts = db.query(EmergencyContact).filter(EmergencyContact.user_id == current_user.id).all()
    return contacts

@router.post("/contacts")
def add_emergency_contact(contact_data: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    new_c = EmergencyContact(
        user_id=current_user.id,
        name=contact_data.get("name", "Trusted Guardian"),
        relationship_label=contact_data.get("relationship", "Family"),
        phone=contact_data.get("phone", "+91 98000 00000"),
        email=contact_data.get("email"),
        priority_order=contact_data.get("priority_order", 1),
        is_trusted_guardian=True
    )
    db.add(new_c)
    db.commit()
    db.refresh(new_c)
    return {"message": "Emergency contact saved", "id": new_c.id}

@router.post("/share-live-location")
def share_live_location(data: dict, current_user: User = Depends(get_current_user)):
    link = guardian_engine.create_location_share_link(
        user_id=current_user.id,
        journey_title=data.get("journey_title", "Highway Ride"),
        duration_hours=data.get("duration_hours", 4)
    )
    return link
