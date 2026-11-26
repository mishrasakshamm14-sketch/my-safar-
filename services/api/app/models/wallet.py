from sqlalchemy import Column, String, Float, Integer, Boolean, ForeignKey, JSON, Date
from sqlalchemy.orm import relationship
from app.db.session import Base
from app.models.base import TimestampMixin

class Expense(Base, TimestampMixin):
    __tablename__ = "expenses"
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    journey_id = Column(Integer, ForeignKey("journeys.id", ondelete="SET NULL"), nullable=True)
    category = Column(String(50), nullable=False)  # Fuel, Toll, Food, Stay, Repair, Parking, Misc
    amount = Column(Float, nullable=False)
    payment_mode = Column(String(50), default="UPI / Cash")
    location_name = Column(String(255), default="Highway Stop")
    notes = Column(String(255), nullable=True)
    date_incurred = Column(Date, nullable=False)
    is_group_expense = Column(Boolean, default=False)
    split_details = Column(JSON, default=list)  # list of {user_name, amount, settled}
    
    user = relationship("User", back_populates="expenses")
    journey = relationship("Journey", back_populates="expenses")

class MaintenanceRecord(Base, TimestampMixin):
    __tablename__ = "maintenance_records"
    
    vehicle_id = Column(Integer, ForeignKey("user_vehicles.id", ondelete="CASCADE"), nullable=False)
    service_type = Column(String(100), nullable=False)  # General Service, Oil Change, Chain Lube, Brake Pads, Tyres
    odometer_km = Column(Float, default=0.0)
    cost_inr = Column(Float, default=0.0)
    service_date = Column(Date, nullable=False)
    workshop_name = Column(String(255), default="Local Authorised Workshop")
    notes = Column(String(500), nullable=True)
    
    vehicle = relationship("UserVehicle", back_populates="maintenance_records")

class PackingList(Base, TimestampMixin):
    __tablename__ = "packing_lists"
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    trip_title = Column(String(255), nullable=False)
    vehicle_category = Column(String(50), default="Motorcycle")
    terrain = Column(String(100), default="Mountain Ghats")
    season = Column(String(50), default="Winter")
    items = Column(JSON, default=list)  # [{category: "Riding Gear", item: "Riding Jacket", checked: true}]
