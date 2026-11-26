from sqlalchemy import Column, String, Integer, ForeignKey, JSON, Text, Boolean
from sqlalchemy.orm import relationship
from app.db.session import Base
from app.models.base import TimestampMixin

class RepairGuide(Base, TimestampMixin):
    __tablename__ = "repair_guides"
    
    title = Column(String(255), index=True, nullable=False)  # e.g. "Motorcycle Chain Came Off", "Engine Overheating", "Tubeless Tyre Puncture"
    slug = Column(String(255), unique=True, index=True, nullable=False)
    vehicle_category = Column(String(50), index=True, nullable=False)  # Motorcycle, Car, Scooter, All
    system_affected = Column(String(100), index=True, nullable=False)  # Drivetrain, Cooling, Electrical, Tyres, Fuel, Brakes
    symptom_keywords = Column(JSON, default=list)  # ["chain slipped", "sprocket", "clanking noise", "loose chain"]
    
    safety_tier = Column(String(20), default="AMBER")  # GREEN (Safe DIY), AMBER (Caution / Temp Fix), RED (Stop Driving / Mechanic Only)
    is_safe_to_inspect = Column(Boolean, default=True)
    required_tools = Column(JSON, default=list)  # ["Chain tool / Ring spanner", "Gloves", "Rag"]
    required_materials = Column(JSON, default=list)  # ["Chain lube / Clean engine oil"]
    estimated_time_mins = Column(Integer, default=20)
    estimated_cost_inr = Column(String(50), default="₹0 - ₹150")
    
    simple_explanation = Column(Text, nullable=False)
    standard_explanation = Column(Text, nullable=False)
    technical_explanation = Column(Text, nullable=False)
    
    guide_steps = Column(JSON, default=list)  # list of step dicts: {step: 1, title: "", instruction: "", warning: "", photo_ref: ""}
    verification_procedure = Column(Text, nullable=False)
    when_to_stop = Column(Text, nullable=False)
    when_to_call_mechanic = Column(Text, nullable=False)
    diagram_url = Column(String(500), nullable=True)

class TroubleshootingSession(Base, TimestampMixin):
    __tablename__ = "troubleshooting_sessions"
    
    user_id = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    vehicle_name = Column(String(100), nullable=False)
    symptom_query = Column(Text, nullable=False)
    matched_guide_id = Column(Integer, ForeignKey("repair_guides.id"), nullable=True)
    safety_tier = Column(String(20), default="AMBER")
    photo_uploaded_url = Column(String(500), nullable=True)
    ai_vision_diagnosis = Column(Text, nullable=True)
    current_step_index = Column(Integer, default=0)
    status = Column(String(50), default="active")  # active, resolved_diy, called_mechanic, escalated_sos
