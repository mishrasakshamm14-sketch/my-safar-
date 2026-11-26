from sqlalchemy import Column, String, Float, Integer, Boolean, ForeignKey, JSON, Text, DateTime
from sqlalchemy.orm import relationship
from app.db.session import Base
from app.models.base import TimestampMixin

class EmergencyContact(Base, TimestampMixin):
    __tablename__ = "emergency_contacts"
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(100), nullable=False)
    relationship_label = Column(String(50), default="Family")  # Parent, Spouse, Sibling, Riding Buddy, Friend
    phone = Column(String(30), nullable=False)
    email = Column(String(100), nullable=True)
    priority_order = Column(Integer, default=1)
    is_trusted_guardian = Column(Boolean, default=True)
    
    user = relationship("User", back_populates="emergency_contacts")

class MedicalProfile(Base, TimestampMixin):
    __tablename__ = "medical_profiles"
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    blood_group = Column(String(10), default="O+")
    allergies = Column(Text, default="None known")
    current_medications = Column(Text, default="None")
    emergency_notes = Column(Text, default="Carries emergency tool kit in pannier.")
    organ_donor = Column(Boolean, default=False)
    emergency_qr_code = Column(String(500), nullable=True)
    
    user = relationship("User", back_populates="medical_profile")

class EmergencyEvent(Base, TimestampMixin):
    __tablename__ = "emergency_events"
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    event_type = Column(String(50), default="MANUAL_SOS")  # MANUAL_SOS, SUSPECTED_COLLISION, HIGH_DECELERATION, ROLLOVER, MISSED_CHECKIN
    status = Column(String(50), default="COUNTDOWN")  # COUNTDOWN, CANCELLED_SAFE, DISPATCHED_SIMULATED, ACKNOWLEDGED
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    location_name = Column(String(255), default="Highway Location")
    telemetry_snapshot = Column(JSON, default=dict)  # speed, g_force, tilt_degrees
    countdown_seconds_remaining = Column(Integer, default=30)
    cancellation_reason = Column(String(255), nullable=True)
    notifications_sent = Column(JSON, default=list)  # list of delivery status records
    is_simulation = Column(Boolean, default=True)

class TelemetryDevice(Base, TimestampMixin):
    __tablename__ = "telemetry_devices"
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    device_name = Column(String(100), nullable=False)  # "Safar OBD-II Module", "Phone IMU Sensor"
    device_type = Column(String(50), default="SMARTPHONE_IMU")  # SMARTPHONE_IMU, OBD2_BT, ESP32_SENSOR
    is_connected = Column(Boolean, default=True)
    last_ping_lat = Column(Float, nullable=True)
    last_ping_lng = Column(Float, nullable=True)
    last_ping_speed_kmh = Column(Float, default=0.0)

class LocationSharingSession(Base, TimestampMixin):
    __tablename__ = "location_sharing_sessions"
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    sharing_token = Column(String(100), unique=True, index=True, nullable=False)
    journey_title = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True)
    current_lat = Column(Float, nullable=False)
    current_lng = Column(Float, nullable=False)
    current_speed = Column(Float, default=0.0)
    battery_percentage = Column(Integer, default=85)
    last_checkin_time = Column(DateTime, nullable=True)
    expiry_time = Column(DateTime, nullable=False)
