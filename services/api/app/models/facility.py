from sqlalchemy import Column, String, Float, Integer, Boolean, ForeignKey, JSON, Text
from sqlalchemy.orm import relationship
from app.db.session import Base
from app.models.base import TimestampMixin

class Business(Base, TimestampMixin):
    __tablename__ = "businesses"
    
    name = Column(String(255), index=True, nullable=False)
    category = Column(String(100), index=True, nullable=False)  # mechanic, dhaba, stay, puncture, towing, petrol_pump, ev_station, hospital, police
    sub_category = Column(String(100), nullable=True)  # motorcycle_specialist, pure_veg, homestay, 24x7_emergency
    latitude = Column(Float, index=True, nullable=False)
    longitude = Column(Float, index=True, nullable=False)
    address = Column(String(500), nullable=False)
    city = Column(String(100), index=True, nullable=True)
    state = Column(String(100), index=True, nullable=True)
    highway = Column(String(100), index=True, nullable=True)  # NH44, NH48, Old Mumbai-Pune, etc.
    
    phone = Column(String(50), nullable=True)
    opening_hours = Column(String(100), default="24/7" )
    is_verified = Column(Boolean, default=False)
    is_family_friendly = Column(Boolean, default=False)
    has_clean_washrooms = Column(Boolean, default=False)
    has_motorcycle_parking = Column(Boolean, default=True)
    has_car_parking = Column(Boolean, default=True)
    is_pure_veg = Column(Boolean, default=False)
    price_indicator = Column(String(10), default="₹₹")  # ₹, ₹₹, ₹₹₹
    avg_rating = Column(Float, default=4.5)
    review_count = Column(Integer, default=0)
    photos = Column(JSON, default=list)
    services_offered = Column(JSON, default=list)  # ["puncture_repair", "engine_tune", "towing", "battery_jump"]
    data_source = Column(String(50), default="verified_network")  # live, verified_network, community, seed

    reviews = relationship("Review", back_populates="business", cascade="all, delete-orphan")

class Review(Base, TimestampMixin):
    __tablename__ = "reviews"
    
    business_id = Column(Integer, ForeignKey("businesses.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    author_name = Column(String(100), default="Traveller")
    rating = Column(Integer, nullable=False)  # 1 to 5
    title = Column(String(200), nullable=True)
    content = Column(Text, nullable=False)
    washroom_cleanliness = Column(Integer, default=4)
    parking_safety = Column(Integer, default=5)
    photos = Column(JSON, default=list)
    is_verified_visit = Column(Boolean, default=True)
    
    business = relationship("Business", back_populates="reviews")
