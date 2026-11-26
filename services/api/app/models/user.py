from sqlalchemy import Column, String, Boolean, Text, ForeignKey, Integer, JSON, DateTime
from sqlalchemy.orm import relationship
from app.db.session import Base
from app.models.base import TimestampMixin

class User(Base, TimestampMixin):
    __tablename__ = "users"
    
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(String(50), default="traveller", nullable=False)  # traveller, business, admin
    is_active = Column(Boolean, default=True, nullable=False)
    is_verified = Column(Boolean, default=False, nullable=False)
    
    profile = relationship("UserProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    vehicles = relationship("UserVehicle", back_populates="user", cascade="all, delete-orphan")
    emergency_contacts = relationship("EmergencyContact", back_populates="user", cascade="all, delete-orphan")
    medical_profile = relationship("MedicalProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    journeys = relationship("Journey", back_populates="user", cascade="all, delete-orphan")
    rides = relationship("RideParticipant", back_populates="user", cascade="all, delete-orphan")
    expenses = relationship("Expense", back_populates="user", cascade="all, delete-orphan")
    journals = relationship("AdventureJournal", back_populates="user", cascade="all, delete-orphan")
    passport_records = relationship("PassportRecord", back_populates="user", cascade="all, delete-orphan")
    bucket_items = relationship("BucketItem", back_populates="user", cascade="all, delete-orphan")
    reset_tokens = relationship("PasswordResetToken", back_populates="user", cascade="all, delete-orphan")

class UserProfile(Base, TimestampMixin):
    __tablename__ = "user_profiles"
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    phone = Column(String(30), nullable=True)
    bio = Column(Text, nullable=True)
    avatar_url = Column(String(500), nullable=True)
    home_city = Column(String(100), default="Pune", nullable=True)
    home_state = Column(String(100), default="Maharashtra", nullable=True)
    experience_level = Column(String(50), default="Intermediate", nullable=True)  # Beginner, Intermediate, Expert, Seasoned Explorer
    travel_interests = Column(JSON, default=list)  # ["mountains", "coastal", "forts", "dhabas"]
    preferred_pace = Column(String(50), default="Relaxed", nullable=True)  # Relaxed, Brisk, Expedition
    total_km_travelled = Column(Integer, default=0, nullable=False)
    languages = Column(JSON, default=lambda: ["English", "Hindi"])
    
    user = relationship("User", back_populates="profile")


class PasswordResetToken(Base, TimestampMixin):
    __tablename__ = "password_reset_tokens"

    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), index=True, nullable=False)
    code_hash = Column(String(128), nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    used = Column(Boolean, default=False, nullable=False)
    attempts = Column(Integer, default=0, nullable=False)

    user = relationship("User", back_populates="reset_tokens")
