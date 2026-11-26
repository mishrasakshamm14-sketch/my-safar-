from pydantic import BaseModel
from typing import Optional, List, Dict, Any

class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    user_id: int
    full_name: str
    email: str

class UserLogin(BaseModel):
    email: str
    password: str

class UserRegister(BaseModel):
    email: str
    password: str
    full_name: str
    role: Optional[str] = "traveller"
    home_city: Optional[str] = "Amravati"
    experience_level: Optional[str] = "Intermediate"

class JourneyPlanRequest(BaseModel):
    origin: str
    destination: str
    vehicle_model: Optional[str] = "Royal Enfield Himalayan 450"
    vehicle_type: Optional[str] = "Motorcycle"
    fuel_type: Optional[str] = "Petrol"
    mileage_kmpl: Optional[float] = 27.0
    budget_max: Optional[float] = None
    is_round_trip: Optional[bool] = False

class NaturalLanguagePlanRequest(BaseModel):
    query: str  # e.g. "I have a Himalayan 450, ₹2,000 and a free Sunday. Plan a scenic ride."

class SymptomQueryRequest(BaseModel):
    query: str
    vehicle_category: Optional[str] = "Motorcycle"

class PhotoAnalysisRequest(BaseModel):
    filename: str
    vehicle_category: Optional[str] = "Motorcycle"

class EmergencySimulateRequest(BaseModel):
    latitude: float
    longitude: float
    speed_kmh: Optional[float] = 65.0
    g_force: Optional[float] = 4.2
    tilt_angle_deg: Optional[float] = 78.0

class EmergencyCancelRequest(BaseModel):
    event_id: str
    reason: Optional[str] = "I am safe. Phone was dropped / False alarm."

class EmergencySOSRequest(BaseModel):
    latitude: float
    longitude: float
    location_name: Optional[str] = "Highway Location"
    vehicle_model: Optional[str] = "Royal Enfield Himalayan 450"

class ExpenseCreate(BaseModel):
    category: str
    amount: float
    payment_mode: Optional[str] = "UPI / Cash"
    location_name: Optional[str] = "Highway Stop"
    notes: Optional[str] = None
    is_group_expense: Optional[bool] = False
    split_with: Optional[List[str]] = None

class RideCreate(BaseModel):
    title: str
    description: str
    ride_type: Optional[str] = "Sunday Ride"
    start_city: str
    destination_name: str
    meeting_point: str
    total_distance_km: float
    expected_duration_hours: float
    vehicle_category: Optional[str] = "Motorcycles & Cars"
    riding_pace: Optional[str] = "Relaxed & Safe"
    max_riders: Optional[int] = 10
    estimated_budget_per_rider: Optional[int] = 1200
    cover_photo: Optional[str] = None

class MessageCreate(BaseModel):
    content: str
    message_type: Optional[str] = "text"
    metadata_json: Optional[Dict[str, Any]] = None

class JournalCreate(BaseModel):
    title: str
    route_summary: str
    notes: str
    favorite_moment: Optional[str] = None
    lessons_learned: Optional[str] = None
    total_km: Optional[float] = 0.0
    actual_expense_inr: Optional[float] = 0.0
    is_public: Optional[bool] = False
