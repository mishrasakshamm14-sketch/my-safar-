from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timezone, timedelta
from app.db.session import get_db
from app.models.community import CommunityRide, RideParticipant, Message
from app.schemas.all_schemas import RideCreate, MessageCreate
from app.api.v1.endpoints.auth import get_current_user
from app.models.user import User, UserProfile
from app.services.community_engine import calculate_rider_compatibility

router = APIRouter()

@router.get("/rides")
def list_community_rides(db: Session = Depends(get_db)):
    rides = db.query(CommunityRide).order_by(CommunityRide.id.desc()).all()
    results = []
    for r in rides:
        results.append({
            "id": r.id,
            "title": r.title,
            "description": r.description,
            "ride_type": r.ride_type,
            "start_city": r.start_city,
            "destination_name": r.destination_name,
            "meeting_point": r.meeting_point,
            "departure_time": r.departure_time.isoformat(),
            "expected_duration_hours": r.expected_duration_hours,
            "total_distance_km": r.total_distance_km,
            "vehicle_category": r.vehicle_category,
            "riding_pace": r.riding_pace,
            "max_riders": r.max_riders,
            "current_riders_count": r.current_riders_count,
            "estimated_budget_per_rider": r.estimated_budget_per_rider,
            "cover_photo": r.cover_photo,
            "status": r.status
        })
    return results

@router.get("/rides/{ride_id}")
def get_ride_details(ride_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    ride = db.query(CommunityRide).filter(CommunityRide.id == ride_id).first()
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not found")
        
    profile = db.query(UserProfile).filter_by(user_id=current_user.id).first()
    user_p = {
        "preferred_pace": profile.preferred_pace if profile else "Relaxed",
        "primary_vehicle": "Motorcycle",
        "travel_interests": profile.travel_interests if profile else ["mountains", "ghats"]
    }
    ride_p = {
        "riding_pace": ride.riding_pace,
        "vehicle_category": ride.vehicle_category
    }
    compat = calculate_rider_compatibility(user_p, ride_p)
    
    participants = db.query(RideParticipant).filter(RideParticipant.ride_id == ride.id).all()
    part_list = []
    is_joined = False
    for p in participants:
        u = p.user
        if u.id == current_user.id:
            is_joined = True
        part_list.append({
            "user_id": u.id,
            "name": u.full_name,
            "vehicle": p.vehicle_info,
            "is_organizer": p.is_organizer
        })
        
    return {
        "ride": ride,
        "is_joined": is_joined,
        "participants": part_list,
        "compatibility": compat
    }

@router.post("/rides")
def create_community_ride(ride_in: RideCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    new_ride = CommunityRide(
        organizer_id=current_user.id,
        title=ride_in.title,
        description=ride_in.description,
        ride_type=ride_in.ride_type or "Sunday Ride",
        start_city=ride_in.start_city,
        destination_name=ride_in.destination_name,
        meeting_point=ride_in.meeting_point,
        departure_time=datetime.now(timezone.utc) + timedelta(days=2, hours=6),
        expected_duration_hours=ride_in.expected_duration_hours,
        total_distance_km=ride_in.total_distance_km,
        vehicle_category=ride_in.vehicle_category or "Motorcycles & Cars",
        riding_pace=ride_in.riding_pace or "Relaxed & Safe",
        max_riders=ride_in.max_riders or 10,
        current_riders_count=1,
        estimated_budget_per_rider=ride_in.estimated_budget_per_rider or 1200,
        cover_photo=ride_in.cover_photo or "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800&auto=format&fit=crop&q=80",
        status="Open"
    )
    db.add(new_ride)
    db.commit()
    db.refresh(new_ride)
    
    # Add organizer as participant
    rp = RideParticipant(
        ride_id=new_ride.id,
        user_id=current_user.id,
        vehicle_info="Royal Enfield Himalayan 450",
        status="Joined",
        is_organizer=True
    )
    db.add(rp)
    db.commit()
    
    return {"message": "Community ride created successfully", "ride_id": new_ride.id}

@router.post("/rides/{ride_id}/join")
def join_community_ride(ride_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    ride = db.query(CommunityRide).filter(CommunityRide.id == ride_id).first()
    if not ride:
        raise HTTPException(status_code=404, detail="Ride not found")
        
    existing = db.query(RideParticipant).filter_by(ride_id=ride.id, user_id=current_user.id).first()
    if existing:
        return {"message": "Already a participant in this ride"}
        
    participant = RideParticipant(
        ride_id=ride.id,
        user_id=current_user.id,
        vehicle_info="Rider Vehicle",
        status="Joined",
        is_organizer=False
    )
    ride.current_riders_count += 1
    db.add(participant)
    db.commit()
    return {"message": "Successfully joined community ride", "ride_id": ride.id}

@router.get("/rides/{ride_id}/messages")
def get_ride_messages(ride_id: int, db: Session = Depends(get_db)):
    messages = db.query(Message).filter(Message.ride_id == ride_id).order_by(Message.id.asc()).all()
    return messages

@router.post("/rides/{ride_id}/messages")
def send_ride_message(ride_id: int, msg_in: MessageCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    msg = Message(
        ride_id=ride_id,
        sender_id=current_user.id,
        sender_name=current_user.full_name,
        content=msg_in.content,
        message_type=msg_in.message_type or "text",
        metadata_json=msg_in.metadata_json or {}
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg
