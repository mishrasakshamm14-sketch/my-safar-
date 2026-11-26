from sqlalchemy import Column, String, Float, Integer, Boolean, ForeignKey, JSON, Text, Date
from sqlalchemy.orm import relationship
from app.db.session import Base
from app.models.base import TimestampMixin

class PassportRecord(Base, TimestampMixin):
    __tablename__ = "passport_records"
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    destination_name = Column(String(255), nullable=False)
    state = Column(String(100), nullable=False)
    stamp_code = Column(String(50), nullable=False)  # e.g. "MAH-CHIKHALDARA-2026", "LAD-KHARDUNG-2026"
    date_visited = Column(Date, nullable=False)
    distance_logged_km = Column(Float, default=0.0)
    badge_title = Column(String(100), default="Mountain Conqueror")
    stamp_icon_url = Column(String(500), nullable=True)
    
    user = relationship("User", back_populates="passport_records")

class AdventureJournal(Base, TimestampMixin):
    __tablename__ = "adventure_journals"
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)
    route_summary = Column(String(255), default="Amravati - Melghat - Chikhaldara")
    entry_date = Column(Date, nullable=False)
    notes = Column(Text, nullable=False)
    favorite_moment = Column(Text, nullable=True)
    lessons_learned = Column(Text, nullable=True)
    photos = Column(JSON, default=list)
    total_km = Column(Float, default=0.0)
    actual_expense_inr = Column(Float, default=0.0)
    is_public = Column(Boolean, default=False)
    
    user = relationship("User", back_populates="journals")

class RoadStory(Base, TimestampMixin):
    __tablename__ = "road_stories"
    
    author_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    author_name = Column(String(100), default="Solo Rider")
    title = Column(String(255), nullable=False)
    tagline = Column(String(255), nullable=True)
    content = Column(Text, nullable=False)
    cover_image_url = Column(String(500), nullable=True)
    region = Column(String(100), default="Satpura Range, Maharashtra")
    read_time_mins = Column(Integer, default=5)
    likes_count = Column(Integer, default=24)
    tags = Column(JSON, default=list)  # ["Monsoon", "Melghat", "Himalayan 450", "Ghats"]
    is_featured = Column(Boolean, default=True)
