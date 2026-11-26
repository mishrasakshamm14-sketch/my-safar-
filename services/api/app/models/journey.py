from sqlalchemy import Column, String, Float, Integer, ForeignKey, JSON, Text, Boolean
from sqlalchemy.orm import relationship
from app.db.session import Base
from app.models.base import TimestampMixin

class Journey(Base, TimestampMixin):
    __tablename__ = "journeys"
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)
    origin_name = Column(String(255), nullable=False)
    origin_lat = Column(Float, nullable=False)
    origin_lng = Column(Float, nullable=False)
    destination_name = Column(String(255), nullable=False)
    destination_lat = Column(Float, nullable=False)
    destination_lng = Column(Float, nullable=False)
    
    vehicle_name = Column(String(100), nullable=False)
    vehicle_type = Column(String(50), default="Motorcycle")  # Motorcycle, Car, SUV
    fuel_type = Column(String(50), default="Petrol")
    fuel_efficiency_kmpl = Column(Float, default=30.0)
    
    total_distance_km = Column(Float, nullable=False)
    estimated_duration_mins = Column(Integer, nullable=False)
    
    fuel_required_litres = Column(Float, default=0.0)
    estimated_fuel_cost = Column(Float, default=0.0)
    estimated_toll_cost = Column(Float, default=0.0)
    estimated_food_cost = Column(Float, default=0.0)
    estimated_stay_cost = Column(Float, default=0.0)
    estimated_misc_cost = Column(Float, default=0.0)
    emergency_reserve = Column(Float, default=0.0)
    total_estimated_cost = Column(Float, default=0.0)
    
    selected_route_profile = Column(String(50), default="Fastest")  # Fastest, Scenic, Cheapest, Roadside Support
    route_geometry = Column(JSON, nullable=True)  # GeoJSON LineString coordinates
    itinerary_stops = Column(JSON, default=list)  # list of stops with timing
    feasibility_score = Column(Integer, default=85)  # 0 to 100
    feasibility_notes = Column(JSON, default=list)
    is_saved_offline = Column(Boolean, default=False)
    is_completed = Column(Boolean, default=False)
    
    user = relationship("User", back_populates="journeys")
    expenses = relationship("Expense", back_populates="journey")
