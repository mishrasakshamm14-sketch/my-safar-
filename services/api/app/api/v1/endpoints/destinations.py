from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional, List
from app.db.session import get_db
from app.models.destination import Destination, RoadReport
import random

router = APIRouter()

@router.get("/")
def list_destinations(
    mood: Optional[str] = None, 
    category: Optional[str] = None, 
    q: Optional[str] = None,
    budget_max: Optional[int] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Destination)
    if q and q.strip():
        search_term = f"%{q.strip()}%"
        query = query.filter(
            (Destination.name.ilike(search_term)) |
            (Destination.tagline.ilike(search_term)) |
            (Destination.description.ilike(search_term)) |
            (Destination.terrain.ilike(search_term)) |
            (Destination.nearest_city.ilike(search_term)) |
            (Destination.category.ilike(search_term))
        )
    if category and category.lower() != "all":
        query = query.filter(Destination.category.ilike(f"%{category}%"))
    if budget_max:
        query = query.filter(Destination.estimated_budget_inr <= budget_max)
    destinations = query.all()
    if mood:
        destinations = [d for d in destinations if any(mood.lower() in m.lower() for m in d.travel_moods)]
    return destinations

@router.get("/search")
def search_destinations(q: str = Query("", min_length=0), db: Session = Depends(get_db)):
    if not q.strip():
        return db.query(Destination).all()
    search_term = f"%{q.strip()}%"
    return db.query(Destination).filter(
        (Destination.name.ilike(search_term)) |
        (Destination.tagline.ilike(search_term)) |
        (Destination.description.ilike(search_term)) |
        (Destination.terrain.ilike(search_term)) |
        (Destination.nearest_city.ilike(search_term)) |
        (Destination.category.ilike(search_term))
    ).all()

@router.get("/surprise-me")
def surprise_me_adventure(budget: Optional[int] = 5000, start_city: Optional[str] = "Amravati", db: Session = Depends(get_db)):
    all_destinations = db.query(Destination).all()
    if not all_destinations:
        return {"error": "No destinations found"}
    
    # Filter by budget if provided, ensuring feasible recommendation
    if budget:
        max_limit = max(budget * 2, 8000)
        feasible = [d for d in all_destinations if d.estimated_budget_inr <= max_limit]
        destinations = feasible if feasible else all_destinations
    else:
        destinations = all_destinations

    selected = random.choice(destinations)
    return {
        "destination": selected,
        "matched_reason": f"Feasible scenic road trip starting from {start_city} well within ₹{budget} budget.",
        "estimated_fuel_inr": round(selected.distance_from_base_km * 2 * (106.05 / 27.0), 0),
        "packing_recommendations": [
            "Tubeless puncture kit & air inflator",
            "Rain liner / windcheater for ghat altitude",
            "Clear helmet visor for morning mist"
        ]
    }

@router.get("/road-reports")
def list_road_reports(db: Session = Depends(get_db)):
    return db.query(RoadReport).filter(RoadReport.is_active == True).order_by(RoadReport.id.desc()).all()

@router.post("/road-reports")
def submit_road_report(report_data: dict, db: Session = Depends(get_db)):
    rr = RoadReport(
        highway_or_road=report_data.get("highway_or_road", "State Highway"),
        latitude=report_data.get("latitude", 21.3650),
        longitude=report_data.get("longitude", 77.3820),
        report_type=report_data.get("report_type", "Pothole"),
        severity=report_data.get("severity", "Moderate"),
        description=report_data.get("description", "Road surface issue observed."),
        reported_by=report_data.get("reported_by", "Safar Rider"),
        upvotes=1,
        is_active=True
    )
    db.add(rr)
    db.commit()
    db.refresh(rr)
    return {"message": "Road condition report shared with Safar community", "id": rr.id}
