from sqlalchemy import Column, String, Float, Integer, Boolean, ForeignKey, JSON, Date
from sqlalchemy.orm import relationship
from app.db.session import Base
from app.models.base import TimestampMixin

class VehicleSpecification(Base, TimestampMixin):
    __tablename__ = "vehicle_specifications"
    
    make = Column(String(100), index=True, nullable=False)  # Royal Enfield, KTM, Tata, Mahindra, etc.
    model = Column(String(100), index=True, nullable=False)  # Himalayan 450, Classic 350, Nexon, Swift
    variant = Column(String(100), nullable=True)
    category = Column(String(50), index=True, nullable=False)  # Motorcycle, Scooter, Car, SUV, EV
    fuel_type = Column(String(50), nullable=False)  # Petrol, Diesel, Electric, CNG, Hybrid
    engine_capacity_cc = Column(Integer, nullable=True)
    transmission = Column(String(50), default="Manual")
    claimed_mileage_kmpl = Column(Float, nullable=False)
    real_world_mileage_kmpl = Column(Float, nullable=False)
    fuel_tank_capacity_litres = Column(Float, nullable=False)  # or battery kWh for EV
    tyre_type = Column(String(100), default="Tubeless")
    cooling_system = Column(String(100), default="Liquid-Cooled")
    engine_oil_grade = Column(String(100), default="10W-40")
    tyre_pressure_front_psi = Column(Float, default=29.0)
    tyre_pressure_rear_psi = Column(Float, default=32.0)
    image_url = Column(String(500), nullable=True)
    is_verified = Column(Boolean, default=True)

class UserVehicle(Base, TimestampMixin):
    __tablename__ = "user_vehicles"
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    spec_id = Column(Integer, ForeignKey("vehicle_specifications.id"), nullable=True)
    nickname = Column(String(100), nullable=False)  # e.g. "Mountain Goat"
    custom_make = Column(String(100), nullable=True)
    custom_model = Column(String(100), nullable=True)
    registration_number = Column(String(50), nullable=True)
    year = Column(Integer, default=2023)
    current_odometer_km = Column(Float, default=0.0)
    custom_mileage_kmpl = Column(Float, nullable=True)
    fuel_type = Column(String(50), default="Petrol")
    insurance_expiry = Column(Date, nullable=True)
    puc_expiry = Column(Date, nullable=True)
    last_service_date = Column(Date, nullable=True)
    notes = Column(String(500), nullable=True)
    photo_url = Column(String(500), nullable=True)
    
    user = relationship("User", back_populates="vehicles")
    specification = relationship("VehicleSpecification")
    maintenance_records = relationship("MaintenanceRecord", back_populates="vehicle", cascade="all, delete-orphan")
