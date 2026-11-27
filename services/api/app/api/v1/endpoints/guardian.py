from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import urllib.parse
from app.db.session import get_db
from app.services.guardian_engine import guardian_engine
from app.services.email_service import send_sos_emergency_email
from app.schemas.all_schemas import EmergencySimulateRequest, EmergencyCancelRequest, EmergencySOSRequest
from app.models.emergency import EmergencyContact
from app.api.v1.endpoints.auth import get_current_user
from app.models.user import User

router = APIRouter()
MAX_EMERGENCY_CONTACTS = 5


def _build_live_sos_message(user_name: str, vehicle_model: str, location_name: str, lat: float, lng: float, reason: str) -> str:
    maps_link = f"https://www.google.com/maps?q={lat:.6f},{lng:.6f}"
    return (
        f"EMERGENCY SOS ({reason}): {user_name} needs urgent road assistance! "
        f"Vehicle: {vehicle_model}. Location: {location_name} ({lat:.5f}, {lng:.5f}). "
        f"Live Map: {maps_link} | Call Ambulance 108 / Police 100 / 112."
    )


@router.post("/simulate-impact")
def simulate_impact(
    req: EmergencySimulateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    contacts = db.query(EmergencyContact).filter(EmergencyContact.user_id == current_user.id).order_by(EmergencyContact.priority_order.asc()).all()
    event = guardian_engine.simulate_telemetry_event(
        user_id=current_user.id,
        user_name=current_user.full_name,
        lat=req.latitude,
        lng=req.longitude,
        speed_kmh=req.speed_kmh or 65.0,
        g_force=req.g_force or 4.2,
        tilt_angle_deg=req.tilt_angle_deg or 78.0,
        is_simulation=True,
    )
    # Replace placeholder recipients with user's REAL registered emergency contacts + Ambulance + Police
    real_notifications = []
    for c in contacts:
        real_notifications.append({
            "channel": "EMERGENCY_CONTACT_SMS_EMAIL",
            "recipient": f"{c.name} ({c.relationship_label}: {c.phone})",
            "phone": c.phone,
            "email": c.email,
            "status": "PENDING_COUNTDOWN",
        })
    real_notifications.extend([
        {
            "channel": "AMBULANCE_108",
            "recipient": "Emergency Ambulance Service (Dial 108)",
            "phone": "108",
            "status": "READY_ON_COUNTDOWN_END",
        },
        {
            "channel": "POLICE_100_112",
            "recipient": "Highway Police & Unified Emergency (100 / 112)",
            "phone": "112",
            "status": "READY_ON_COUNTDOWN_END",
        },
    ])
    event["notifications"] = real_notifications
    return event


@router.post("/cancel-countdown")
def cancel_countdown(req: EmergencyCancelRequest, current_user: User = Depends(get_current_user)):
    return guardian_engine.confirm_user_safe(req.event_id, req.reason or "I am safe. False alarm.")


@router.post("/trigger-sos")
def trigger_sos(
    req: EmergencySOSRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    contacts = (
        db.query(EmergencyContact)
        .filter(EmergencyContact.user_id == current_user.id)
        .order_by(EmergencyContact.priority_order.asc())
        .all()
    )
    vehicle_label = req.vehicle_model or "Connected Vehicle"
    loc_label = req.location_name or f"GPS {req.latitude:.5f}, {req.longitude:.5f}"
    sos_text = _build_live_sos_message(
        user_name=current_user.full_name,
        vehicle_model=vehicle_label,
        location_name=loc_label,
        lat=req.latitude,
        lng=req.longitude,
        reason="Vehicle Collision / Road Emergency",
    )

    notifications = []
    contact_phones = []
    whatsapp_links = []

    for c in contacts:
        clean_digits = "".join(ch for ch in (c.phone or "") if ch.isdigit())
        if clean_digits:
            contact_phones.append(c.phone)
            wa_num = clean_digits if len(clean_digits) > 10 else f"91{clean_digits}"
            whatsapp_links.append({
                "name": c.name,
                "phone": c.phone,
                "url": f"https://wa.me/{wa_num}?text={urllib.parse.quote(sos_text)}",
            })

        email_status = "SMS / WhatsApp Dispatch Ready"
        if c.email:
            mail_res = send_sos_emergency_email(
                to_email=c.email,
                contact_name=c.name,
                traveller_name=current_user.full_name,
                lat=req.latitude,
                lng=req.longitude,
                location_name=loc_label,
                vehicle_info=vehicle_label,
            )
            email_status = "LIVE EMAIL SENT" if mail_res.get("sent") else "SMS / WhatsApp Ready (Add Email Key for Auto-Email)"

        notifications.append({
            "channel": "EMERGENCY_CONTACT",
            "recipient": f"{c.name} ({c.relationship_label} · {c.phone})",
            "status": email_status,
            "body": sos_text,
        })

    notifications.append({
        "channel": "AMBULANCE_DISPATCH",
        "recipient": "Emergency Medical Ambulance (108)",
        "status": "1-TAP CALL READY (tel:108)",
        "body": sos_text,
    })
    notifications.append({
        "channel": "POLICE_DISPATCH",
        "recipient": "Police Control Room & National ERSS (100 / 112)",
        "status": "1-TAP CALL READY (tel:112 / tel:100)",
        "body": sos_text,
    })

    sms_recipients = ",".join(p.replace(" ", "") for p in contact_phones)
    sms_uri = f"sms:{sms_recipients}?body={urllib.parse.quote(sos_text)}" if sms_recipients else f"sms:112?body={urllib.parse.quote(sos_text)}"

    result = guardian_engine.trigger_immediate_sos(
        user_id=current_user.id,
        user_name=current_user.full_name,
        lat=req.latitude,
        lng=req.longitude,
        location_name=loc_label,
        vehicle_model=vehicle_label,
    )
    result["notifications"] = notifications
    result["sos_message"] = sos_text
    result["sms_uri"] = sms_uri
    result["whatsapp_links"] = whatsapp_links
    result["ambulance_tel"] = "tel:108"
    result["police_tel"] = "tel:100"
    result["emergency_112_tel"] = "tel:112"
    result["contacts_alerted_count"] = len(contacts)
    return result


@router.get("/contacts")
def list_emergency_contacts(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(EmergencyContact)
        .filter(EmergencyContact.user_id == current_user.id)
        .order_by(EmergencyContact.priority_order.asc(), EmergencyContact.id.asc())
        .all()
    )


@router.post("/contacts")
def add_emergency_contact(
    contact_data: dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    existing_count = db.query(EmergencyContact).filter(EmergencyContact.user_id == current_user.id).count()
    if existing_count >= MAX_EMERGENCY_CONTACTS:
        raise HTTPException(
            status_code=400,
            detail=f"Maximum limit of {MAX_EMERGENCY_CONTACTS} emergency contacts reached. Remove one before adding another.",
        )

    name = str(contact_data.get("name", "")).strip()[:80]
    phone = str(contact_data.get("phone", "")).strip()[:30]
    if len(name) < 2 or len(phone) < 7:
        raise HTTPException(status_code=400, detail="Please enter a valid contact name and phone number.")

    new_c = EmergencyContact(
        user_id=current_user.id,
        name=name,
        relationship_label=str(contact_data.get("relationship", contact_data.get("relationship_label", "Family"))).strip()[:50],
        phone=phone,
        email=(str(contact_data.get("email", "")).strip()[:120] or None),
        priority_order=existing_count + 1,
        is_trusted_guardian=True,
    )
    db.add(new_c)
    db.commit()
    db.refresh(new_c)
    return {
        "message": "Emergency contact saved",
        "id": new_c.id,
        "name": new_c.name,
        "relationship_label": new_c.relationship_label,
        "phone": new_c.phone,
        "email": new_c.email,
        "priority_order": new_c.priority_order,
    }


@router.delete("/contacts/{contact_id}")
def delete_emergency_contact(
    contact_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    contact = (
        db.query(EmergencyContact)
        .filter(EmergencyContact.id == contact_id, EmergencyContact.user_id == current_user.id)
        .first()
    )
    if not contact:
        raise HTTPException(status_code=404, detail="Emergency contact not found.")
    db.delete(contact)
    db.commit()
    return {"message": "Emergency contact removed"}


@router.post("/share-live-location")
def share_live_location(data: dict, current_user: User = Depends(get_current_user)):
    return guardian_engine.create_location_share_link(
        user_id=current_user.id,
        journey_title=data.get("journey_title", "Live Highway Journey"),
        duration_hours=data.get("duration_hours", 4),
    )
