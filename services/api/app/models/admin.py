from sqlalchemy import Column, String, Integer, Float, JSON, Text
from app.db.session import Base
from app.models.base import TimestampMixin

class AuditLog(Base, TimestampMixin):
    __tablename__ = "audit_logs"
    
    action = Column(String(100), nullable=False)
    actor_id = Column(Integer, nullable=True)
    actor_email = Column(String(255), nullable=True)
    resource_type = Column(String(100), nullable=False)
    resource_id = Column(String(100), nullable=True)
    details = Column(JSON, default=dict)
    ip_address = Column(String(50), nullable=True)

class FuelPriceState(Base, TimestampMixin):
    __tablename__ = "fuel_price_states"
    
    state_name = Column(String(100), unique=True, index=True, nullable=False)
    petrol_price = Column(Float, nullable=False)
    diesel_price = Column(Float, nullable=False)
    cng_price = Column(Float, default=85.0)
    ev_kwh_price = Column(Float, default=18.0)
    source = Column(String(100), default="State Fuel Board Aggregator")
    status = Column(String(50), default="Recently Cached (Live Simulated)")
