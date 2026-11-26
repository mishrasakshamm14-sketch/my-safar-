from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.services.routing_engine import plan_journey_routes
from app.schemas.all_schemas import JourneyPlanRequest, NaturalLanguagePlanRequest
from app.models.journey import Journey
from app.models.admin import FuelPriceState
from app.api.v1.endpoints.auth import get_current_user
from app.models.user import User

router = APIRouter()

@router.post("/plan")
def plan_journey(plan_req: JourneyPlanRequest, db: Session = Depends(get_db)):
    # Retrieve applicable fuel price for Maharashtra default or destination state
    fuel_state = db.query(FuelPriceState).filter_by(state_name="Maharashtra").first()
    price = 106.05
    if fuel_state:
        if plan_req.fuel_type.lower() == "diesel":
            price = fuel_state.diesel_price
        elif plan_req.fuel_type.lower() == "electric":
            price = fuel_state.ev_kwh_price
        else:
            price = fuel_state.petrol_price
            
    result = plan_journey_routes(
        origin_name=plan_req.origin,
        dest_name=plan_req.destination,
        vehicle_model=plan_req.vehicle_model or "Royal Enfield Himalayan 450",
        vehicle_type=plan_req.vehicle_type or "Motorcycle",
        fuel_type=plan_req.fuel_type or "Petrol",
        mileage_kmpl=plan_req.mileage_kmpl or 27.0,
        fuel_price_per_unit=price,
        budget_max=plan_req.budget_max
    )
    return result

@router.post("/natural-language-plan")
def natural_language_plan(req: NaturalLanguagePlanRequest, db: Session = Depends(get_db)):
    """
    Extracts structured travel parameters deterministically from prompt:
    e.g. "I have a Himalayan 450, ₹2,000 and a free Sunday. Plan a scenic ride."
    """
    q = req.query.lower()
    
    # Defaults
    origin = "Amravati"
    destination = "Chikhaldara"
    vehicle = "Royal Enfield Himalayan 450"
    v_type = "Motorcycle"
    mileage = 27.0
    budget = 2000.0
    
    if "pune" in q and "goa" in q:
        origin = "Pune"
        destination = "Goa"
        vehicle = "Diesel SUV / Car"
        v_type = "Car"
        mileage = 16.0
        budget = 9000.0
    elif "mumbai" in q and ("lonavala" in q or "malshej" in q):
        origin = "Mumbai"
        destination = "Malshej Ghat" if "malshej" in q else "Lonavala"
        vehicle = "Motorcycle"
        mileage = 32.0
    elif "delhi" in q and "manali" in q:
        origin = "New Delhi"
        destination = "Manali"
        vehicle = "SUV"
        v_type = "SUV"
        mileage = 13.0
        budget = 14000.0
    elif "himalayan" in q:
        vehicle = "Royal Enfield Himalayan 450"
        v_type = "Motorcycle"
        mileage = 26.5
    elif "swift" in q:
        vehicle = "Maruti Suzuki Swift"
        v_type = "Car"
        mileage = 18.0
    elif "nexon ev" in q:
        vehicle = "Tata Nexon EV"
        v_type = "EV"
        mileage = 7.8
        
    result = plan_journey_routes(
        origin_name=origin,
        dest_name=destination,
        vehicle_model=vehicle,
        vehicle_type=v_type,
        mileage_kmpl=mileage,
        fuel_price_per_unit=106.05,
        budget_max=budget
    )
    
    return {
        "parsed_parameters": {
            "origin": origin,
            "destination": destination,
            "vehicle": vehicle,
            "budget": budget,
            "matched_intent": "Scenic Weekend Road Trip with verified fuel & toll optimization"
        },
        "plan": result
    }

@router.post("/save")
def save_journey(journey_data: dict, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    new_journey = Journey(
        user_id=current_user.id,
        title=journey_data.get("title", f"{journey_data.get('origin_name')} to {journey_data.get('destination_name')}"),
        origin_name=journey_data.get("origin_name", "Amravati"),
        origin_lat=journey_data.get("origin_lat", 20.9374),
        origin_lng=journey_data.get("origin_lng", 77.7796),
        destination_name=journey_data.get("destination_name", "Chikhaldara"),
        destination_lat=journey_data.get("destination_lat", 21.4035),
        destination_lng=journey_data.get("destination_lng", 77.3242),
        vehicle_name=journey_data.get("vehicle_name", "Royal Enfield Himalayan 450"),
        total_distance_km=journey_data.get("distance_km", 85.0),
        estimated_duration_mins=journey_data.get("duration_mins", 105),
        total_estimated_cost=journey_data.get("total_cost", 850.0),
        selected_route_profile=journey_data.get("route_profile", "Fastest"),
        route_geometry=journey_data.get("geometry", []),
        is_saved_offline=True
    )
    db.add(new_journey)
    db.commit()
    db.refresh(new_journey)
    return {"message": "Journey successfully saved to your Safar account and offline storage", "journey_id": new_journey.id}

@router.get("/saved")
def get_saved_journeys(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    journeys = db.query(Journey).filter(Journey.user_id == current_user.id).order_by(Journey.id.desc()).all()
    return journeys
