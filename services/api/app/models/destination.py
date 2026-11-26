from sqlalchemy import Column, String, Float, Integer, Boolean, ForeignKey, JSON, Text
from sqlalchemy.orm import relationship
from app.db.session import Base
from app.models.base import TimestampMixin

class Destination(Base, TimestampMixin):
    __tablename__ = "destinations"
    
    name = Column(String(255), index=True, nullable=False)
    tagline = Column(String(255), nullable=True)
    description = Column(Text, nullable=False)
    category = Column(String(100), index=True, nullable=False)  # Hill Station, Ghat Road, Coastal, Fort, Forest, Waterfall
    terrain = Column(String(100), default="Mountain Ghats")
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    nearest_city = Column(String(100), nullable=False)
    distance_from_base_km = Column(Float, default=120.0)
    ideal_duration = Column(String(50), default="2 Days / 1 Night")
    best_season = Column(String(100), default="Monsoon & Winter")
    travel_moods = Column(JSON, default=list)  # ["Monsoon adventures", "Into the wild", "Roads through history"]
    estimated_budget_inr = Column(Integer, default=4500)
    vehicle_suitability = Column(JSON, default=list)  # ["Motorcycle", "Car", "SUV"]
    highlights = Column(JSON, default=list)
    road_condition = Column(String(100), default="Good asphalt with twisty ghat sections")
    fuel_availability_note = Column(String(255), default="Fuel available at base town. High altitude segment has no pumps.")
    photos = Column(JSON, default=list)
    is_hidden_gem = Column(Boolean, default=False)
    is_weekend_escape = Column(Boolean, default=True)

class RoadReport(Base, TimestampMixin):
    __tablename__ = "road_reports"
    
    highway_or_road = Column(String(255), index=True, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    report_type = Column(String(50), nullable=False)  # Pothole, Landslide, Road Work, Waterlogging, Police Check, Fog
    severity = Column(String(20), default="Moderate")  # Low, Moderate, High, Severe
    description = Column(Text, nullable=False)
    reported_by = Column(String(100), default="Community Rider")
    upvotes = Column(Integer, default=1)
    is_active = Column(Boolean, default=True)

class BucketItem(Base, TimestampMixin):
    __tablename__ = "bucket_items"
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    destination_name = Column(String(255), nullable=False)
    target_season = Column(String(100), default="Next Winter")
    estimated_budget = Column(Integer, default=5000)
    notes = Column(Text, nullable=True)
    is_completed = Column(Boolean, default=False)
    
    user = relationship("User", back_populates="bucket_items")
