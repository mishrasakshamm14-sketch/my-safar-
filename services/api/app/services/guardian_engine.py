from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List, Optional
import uuid

# Safar Guardian - Comprehensive Emergency & Accident Detection Architecture

class GuardianEmergencyEngine:
    def __init__(self):
        # In-memory active safety sessions for countdown tracking
        self.active_events: Dict[str, Dict[str, Any]] = {}

    def simulate_telemetry_event(
        self,
        user_id: int,
        user_name: str,
        lat: float,
        lng: float,
        speed_kmh: float = 65.0,
        g_force: float = 4.2,
        tilt_angle_deg: float = 78.0,
        is_simulation: bool = True
    ) -> Dict[str, Any]:
        """
        Simulate impact / abnormal vehicle telemetry:
        Triggered when:
        - Accelerometer G-Force exceeds 3.5g
        - Tilt angle exceeds 65 degrees (abnormal motorcycle lean / rollover)
        - Sudden deceleration > 40 km/h in 0.5s
        """
        event_id = str(uuid.uuid4())[:8]
        timestamp = datetime.now(timezone.utc).isoformat()
        
        event_data = {
            "event_id": event_id,
            "user_id": user_id,
            "user_name": user_name,
            "event_type": "SUSPECTED_IMPACT",
            "status": "COUNTDOWN_ACTIVE",
            "latitude": lat,
            "longitude": lng,
            "speed_at_impact": speed_kmh,
            "g_force": g_force,
            "tilt_angle_deg": tilt_angle_deg,
            "countdown_seconds_remaining": 30,
            "created_at": timestamp,
            "is_simulation": is_simulation,
            "cancellation_reason": None,
            "notifications": [
                {
                    "channel": "SMS_TEST_RECIPIENT",
                    "recipient": "Rohit Roy (Brother: +91 98230 11223)",
                    "status": "PENDING_COUNTDOWN",
                    "message_preview": f"EMERGENCY ALERT [SIMULATION]: {user_name} has experienced a suspected incident at Lat {lat:.4f}, Lng {lng:.4f}. Live map: https://safar.in/guardian/track/{event_id}"
                },
                {
                    "channel": "PUSH_NOTIFICATION",
                    "recipient": "Ananya Sharma (Trusted Guardian)",
                    "status": "PENDING_COUNTDOWN",
                    "message_preview": f"Safar Guardian: Safety Check-in countdown active for {user_name}."
                },
                {
                    "channel": "OFFICIAL_112_INTERFACE",
                    "recipient": "National Emergency 112 Interface (India)",
                    "status": "DISABLED_SIMULATION_MODE",
                    "message_preview": "Automated government dispatch requires verified regional authority integration. Kept in safe test mode."
                }
            ]
        }
        self.active_events[event_id] = event_data
        return event_data

    def confirm_user_safe(self, event_id: str, reason: str = "I am safe. Phone was dropped / False alarm") -> Dict[str, Any]:
        if event_id in self.active_events:
            self.active_events[event_id]["status"] = "CANCELLED_SAFE"
            self.active_events[event_id]["countdown_seconds_remaining"] = 0
            self.active_events[event_id]["cancellation_reason"] = reason
            for n in self.active_events[event_id]["notifications"]:
                if n["status"] == "PENDING_COUNTDOWN":
                    n["status"] = "CANCELLED_BY_USER"
            return self.active_events[event_id]
        return {"error": "Event not found or already expired", "status": "CANCELLED_SAFE"}

    def trigger_immediate_sos(
        self,
        user_id: int,
        user_name: str,
        lat: float,
        lng: float,
        location_name: str = "Paratwada Ghat Milestone 12",
        blood_group: str = "B+",
        vehicle_model: str = "Royal Enfield Himalayan 450 (MH-27-BZ-4509)"
    ) -> Dict[str, Any]:
        event_id = str(uuid.uuid4())[:8]
        timestamp = datetime.now(timezone.utc).isoformat()
        
        event_data = {
            "event_id": event_id,
            "user_id": user_id,
            "user_name": user_name,
            "event_type": "MANUAL_SOS_TRIGGERED",
            "status": "DISPATCHED_TEST_MODE",
            "latitude": lat,
            "longitude": lng,
            "location_name": location_name,
            "medical_info": {
                "blood_group": blood_group,
                "allergies": "Penicillin",
                "organ_donor": True
            },
            "vehicle": vehicle_model,
            "created_at": timestamp,
            "notifications": [
                {
                    "channel": "SMS_GATEWAY",
                    "recipient": "+91 98230 11223 (Rohit Roy)",
                    "status": "DELIVERED_SIMULATED",
                    "timestamp": timestamp,
                    "body": f"EMERGENCY SOS: {user_name} needs immediate road help near {location_name}. GPS: {lat:.5f}, {lng:.5f}. Vehicle: {vehicle_model}. Track: https://safar.in/guardian/track/{event_id}"
                },
                {
                    "channel": "GUARDIAN_PUSH",
                    "recipient": "+91 98221 44556 (Ananya Sharma)",
                    "status": "DELIVERED_SIMULATED",
                    "timestamp": timestamp,
                    "body": f"CRITICAL: {user_name} triggered Safar SOS near {location_name}."
                }
            ]
        }
        self.active_events[event_id] = event_data
        return event_data

    def create_location_share_link(self, user_id: int, journey_title: str, duration_hours: int = 4) -> Dict[str, Any]:
        token = str(uuid.uuid4()).replace("-", "")[:12]
        expires_at = (datetime.now(timezone.utc) + timedelta(hours=duration_hours)).isoformat()
        return {
            "token": token,
            "share_url": f"https://safar.in/track/{token}",
            "journey_title": journey_title,
            "is_active": True,
            "expires_at": expires_at,
            "battery_percent": 88,
            "last_speed_kmh": 54.0,
            "privacy_notice": "Consent-based sharing. Only holders of this link can view real-time location. Access can be revoked anytime."
        }

guardian_engine = GuardianEmergencyEngine()
