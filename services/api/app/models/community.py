from sqlalchemy import Column, String, Float, Integer, Boolean, ForeignKey, JSON, Text, DateTime
from sqlalchemy.orm import relationship
from app.db.session import Base
from app.models.base import TimestampMixin

class CommunityRide(Base, TimestampMixin):
    __tablename__ = "community_rides"
    
    organizer_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)  # e.g. "Sunday Ghats Ride: Amravati to Chikhaldara"
    description = Column(Text, nullable=False)
    ride_type = Column(String(50), default="Sunday Ride")  # Sunday Ride, Weekend Tour, Breakfast Ride, Expedition
    start_city = Column(String(100), default="Amravati", nullable=False)
    destination_name = Column(String(255), default="Chikhaldara", nullable=False)
    meeting_point = Column(String(255), default="Rajapeth Bridge Bypass", nullable=False)
    departure_time = Column(DateTime, nullable=False)
    expected_duration_hours = Column(Float, default=6.0)
    total_distance_km = Column(Float, default=170.0)
    
    vehicle_category = Column(String(50), default="Motorcycles & Cars")  # Motorcycle, Car, Any
    riding_pace = Column(String(50), default="Relaxed & Safe")  # Relaxed & Safe, Steady, Brisk
    max_riders = Column(Integer, default=12)
    current_riders_count = Column(Integer, default=1)
    estimated_budget_per_rider = Column(Integer, default=1200)
    
    cover_photo = Column(String(500), nullable=True)
    status = Column(String(50), default="Open")  # Open, Full, In_Progress, Completed
    
    participants = relationship("RideParticipant", back_populates="ride", cascade="all, delete-orphan")
    messages = relationship("Message", back_populates="ride", cascade="all, delete-orphan")

class RideParticipant(Base, TimestampMixin):
    __tablename__ = "ride_participants"
    
    ride_id = Column(Integer, ForeignKey("community_rides.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    vehicle_info = Column(String(100), default="Royal Enfield Himalayan 450")
    status = Column(String(50), default="Joined")  # Pending, Joined, Declined
    is_organizer = Column(Boolean, default=False)
    
    ride = relationship("CommunityRide", back_populates="participants")
    user = relationship("User", back_populates="rides")

class Message(Base, TimestampMixin):
    __tablename__ = "messages"
    
    ride_id = Column(Integer, ForeignKey("community_rides.id", ondelete="CASCADE"), nullable=True)
    sender_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    sender_name = Column(String(100), nullable=False)
    recipient_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=True)
    content = Column(Text, nullable=False)
    message_type = Column(String(20), default="text")  # text, location_share, checkpoint, image
    metadata_json = Column(JSON, default=dict)
    
    ride = relationship("CommunityRide", back_populates="messages")
