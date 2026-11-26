from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from app.db.session import get_db
from app.models.vehicle import VehicleSpecification, UserVehicle
from app.api.v1.endpoints.auth import get_current_user
from app.models.user import User

router = APIRouter()

@router.get("/specs")
def list_vehicle_specs(category: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(VehicleSpecification)
    if category and category.lower() != "all":
        query = query.filter(VehicleSpecification.category.ilike(category))
    return query.all()

@router.get("/garage")
def list_user_garage(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    vehicles = db.query(UserVehicle).filter(UserVehicle.user_id == current_user.id).all()
    results = []
    for v in vehicles:
        spec = v.specification
        results.append({
            "id": v.id,
            "nickname": v.nickname,
            "make": spec.make if spec else v.custom_make or "Custom",
            "model": spec.model if spec else v.custom_model or "Vehicle",
            "registration_number": v.registration_number,
            "year": v.year,
            "current_odometer_km": v.current_odometer_km,
            "fuel_type": v.fuel_type,
            "mileage_kmpl": v.custom_mileage_kmpl or (spec.real_world_mileage_kmpl if spec else 25.0),
            "claimed_mileage_kmpl": spec.claimed_mileage_kmpl if spec else 30.0,
            "tank_capacity": spec.fuel_tank_capacity_litres if spec else 14.0,
            "insurance_expiry": v.insurance_expiry.isoformat() if v.insurance_expiry else None,
            "puc_expiry": v.puc_expiry.isoformat() if v.puc_expiry else None,
            "last_service_date": v.last_service_date.isoformat() if v.last_service_date else None,
            "photo_url": v.photo_url or (spec.image_url if spec else None),
            "notes": v.notes
        })
    return results

@router.post("/garage")
def add_user_vehicle(vehicle_data: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    make = str(vehicle_data.get("make", "Custom Make")).strip()[:80] or "Custom Make"
    model = str(vehicle_data.get("model", "Custom Model")).strip()[:80] or "Custom Model"
    category = str(vehicle_data.get("category", "Motorcycle")).strip()[:40] or "Motorcycle"
    fuel_type = str(vehicle_data.get("fuel_type", "Petrol")).strip()[:30] or "Petrol"
    try:
        claimed_mileage = max(float(vehicle_data.get("claimed_mileage", vehicle_data.get("mileage_kmpl", 30.0))), 1.0)
        real_mileage = max(float(vehicle_data.get("custom_mileage_kmpl", vehicle_data.get("mileage_kmpl", 26.0))), 1.0)
        tank_capacity = max(float(vehicle_data.get("tank_capacity", 14.0)), 1.0)
        year_val = min(max(int(vehicle_data.get("year", 2023)), 1950), 2035)
        odometer_val = max(float(vehicle_data.get("odometer", vehicle_data.get("current_odometer_km", 0.0))), 0.0)
    except (ValueError, TypeError):
        raise HTTPException(status_code=400, detail="Invalid numeric vehicle specification provided.")

    # If spec_id not provided, check or create custom spec
    spec_id = vehicle_data.get("spec_id")
    if not spec_id:
        existing_spec = db.query(VehicleSpecification).filter_by(make=make, model=model).first()
        if existing_spec:
            spec_id = existing_spec.id
        else:
            new_spec = VehicleSpecification(
                make=make,
                model=model,
                variant=vehicle_data.get("variant", "Custom"),
                category=category,
                fuel_type=fuel_type,
                claimed_mileage_kmpl=claimed_mileage,
                real_world_mileage_kmpl=real_mileage,
                fuel_tank_capacity_litres=tank_capacity,
                tyre_type=vehicle_data.get("tyre_type", "Tubeless"),
                cooling_system=vehicle_data.get("cooling_system", "Air-Cooled"),
                image_url=vehicle_data.get("photo_url", "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=600&auto=format&fit=crop&q=80"),
                is_verified=True
            )
            db.add(new_spec)
            db.commit()
            db.refresh(new_spec)
            spec_id = new_spec.id

    new_v = UserVehicle(
        user_id=current_user.id,
        spec_id=spec_id,
        nickname=vehicle_data.get("nickname", f"{make} {model}"),
        custom_make=make,
        custom_model=model,
        registration_number=vehicle_data.get("registration_number", "MH-XX-XX-0000"),
        custom_mileage_kmpl=real_mileage,
        fuel_type=fuel_type,
        year=year_val,
        current_odometer_km=odometer_val,
        notes=vehicle_data.get("notes", "Personal custom vehicle added to Safar Garage."),
        photo_url=vehicle_data.get("photo_url")
    )
    db.add(new_v)
    db.commit()
    db.refresh(new_v)
    return {
        "message": "Vehicle added to garage successfully",
        "id": new_v.id,
        "nickname": new_v.nickname,
        "make": make,
        "model": model,
        "real_world_mileage_kmpl": real_mileage
    }
