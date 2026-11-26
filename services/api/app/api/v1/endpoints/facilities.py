from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional, List
from app.db.session import get_db
from app.models.facility import Business, Review
from app.services.routing_engine import haversine_distance_km

router = APIRouter()

@router.get("/corridor")
def search_highway_corridor(
    category: Optional[str] = None,
    highway: Optional[str] = None,
    lat: Optional[float] = None,
    lng: Optional[float] = None,
    radius_km: float = 80.0,
    is_pure_veg: Optional[bool] = None,
    has_washrooms: Optional[bool] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Business)
    if category and category.lower() != "all":
        query = query.filter(Business.category == category.lower())
    if is_pure_veg:
        query = query.filter(Business.is_pure_veg == True)
    if has_washrooms:
        query = query.filter(Business.has_clean_washrooms == True)
        
    facilities = query.all()
    
    # Calculate detour distance and sort
    results = []
    base_lat = lat or 21.2950  # Near Paratwada / Amravati
    base_lng = lng or 77.5120
    
    for f in facilities:
        dist = round(haversine_distance_km(base_lat, base_lng, f.latitude, f.longitude), 1)
        results.append({
            "id": f.id,
            "name": f.name,
            "category": f.category,
            "sub_category": f.sub_category,
            "latitude": f.latitude,
            "longitude": f.longitude,
            "address": f.address,
            "city": f.city,
            "highway": f.highway,
            "phone": f.phone,
            "opening_hours": f.opening_hours,
            "is_verified": f.is_verified,
            "is_family_friendly": f.is_family_friendly,
            "has_clean_washrooms": f.has_clean_washrooms,
            "has_motorcycle_parking": f.has_motorcycle_parking,
            "has_car_parking": f.has_car_parking,
            "is_pure_veg": f.is_pure_veg,
            "price_indicator": f.price_indicator,
            "avg_rating": f.avg_rating,
            "review_count": f.review_count,
            "photos": f.photos,
            "services_offered": f.services_offered,
            "detour_distance_km": dist,
            "data_source": f.data_source
        })
        
    results.sort(key=lambda x: x["detour_distance_km"])
    return results
