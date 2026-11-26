import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.rate_limit import rate_limiter

client = TestClient(app)


def _get_traveller_headers():
    rate_limiter.reset()
    res = client.post("/api/v1/auth/login", json={
        "email": "traveller@safar.in",
        "password": "safar2026"
    })
    assert res.status_code == 200
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert data["product"] == "Safar (सफ़र)"
    assert "112" in data["emergency_reference"]


def test_health_check():
    response = client.get("/api/v1/admin/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "UP"


def test_auth_login():
    rate_limiter.reset()
    response = client.post("/api/v1/auth/login", json={
        "email": "traveller@safar.in",
        "password": "safar2026"
    })
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["full_name"] == "Arjun Roy"


def test_vehicle_specs():
    response = client.get("/api/v1/vehicles/specs")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 5
    models = [v["model"] for v in data]
    assert "Himalayan 450" in models
    assert "Classic 350" in models
    assert "Swift" in models


def test_journey_planning_fastest_vs_scenic():
    response = client.post("/api/v1/journeys/plan", json={
        "origin": "Amravati",
        "destination": "Chikhaldara",
        "vehicle_model": "Royal Enfield Himalayan 450",
        "vehicle_type": "Motorcycle",
        "fuel_type": "Petrol",
        "mileage_kmpl": 27.0
    })
    assert response.status_code == 200
    data = response.json()
    assert data["distance_km"] > 0
    assert len(data["routes"]) == 4
    assert "geometry" in data["routes"][0]
    scenic = next(r for r in data["routes"] if r["id"] == "scenic")
    assert "mountain" in scenic["road_condition"].lower()


def test_natural_language_travel_plan():
    response = client.post("/api/v1/journeys/natural-language-plan", json={
        "query": "I have a Himalayan 450, ₹2,000 and a free Sunday. Plan a scenic ride from Amravati to Chikhaldara."
    })
    assert response.status_code == 200
    data = response.json()
    assert data["parsed_parameters"]["origin"] == "Amravati"
    assert data["parsed_parameters"]["destination"] == "Chikhaldara"
    assert "plan" in data


def test_safar_doctor_chain_diagnosis():
    response = client.post("/api/v1/doctor/diagnose", json={
        "query": "My bike chain has come off and slipped from sprocket",
        "vehicle_category": "Motorcycle"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["analysis"]["safety_tier"] == "AMBER"
    assert data["analysis"]["is_safe_to_diy"] is True
    assert "Center Stand" in data["analysis"]["critical_warning"]
    assert len(data["guide"]["guide_steps"]) >= 5


def test_safar_doctor_overheating_safety_first():
    response = client.post("/api/v1/doctor/diagnose", json={
        "query": "My car engine is overheating and steam coming from bonnet",
        "vehicle_category": "Car"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["analysis"]["safety_tier"] == "RED"
    assert data["analysis"]["is_safe_to_diy"] is False
    assert "NEVER OPEN A HOT RADIATOR CAP" in data["analysis"]["critical_warning"]


def test_safar_doctor_photo_analysis():
    response = client.post("/api/v1/doctor/analyze-photo", json={
        "filename": "rear_sprocket_chain_loose.jpg",
        "vehicle_category": "Motorcycle"
    })
    assert response.status_code == 200
    data = response.json()
    assert "Chain & Sprocket" in data["component_detected"]
    assert len(data["annotated_areas"]) >= 1


def test_guardian_accident_simulation_and_cancel():
    headers = _get_traveller_headers()
    sim_res = client.post("/api/v1/guardian/simulate-impact", headers=headers, json={
        "latitude": 21.3650,
        "longitude": 77.3820,
        "speed_kmh": 68.0,
        "g_force": 4.5,
        "tilt_angle_deg": 82.0
    })
    assert sim_res.status_code == 200
    event = sim_res.json()
    assert event["status"] == "COUNTDOWN_ACTIVE"
    assert event["countdown_seconds_remaining"] == 30
    assert len(event["notifications"]) >= 2

    cancel_res = client.post("/api/v1/guardian/cancel-countdown", headers=headers, json={
        "event_id": event["event_id"],
        "reason": "I am safe. Phone slipped from mount."
    })
    assert cancel_res.status_code == 200
    cancelled = cancel_res.json()
    assert cancelled["status"] == "CANCELLED_SAFE"


def test_community_rides_and_messaging():
    headers = _get_traveller_headers()
    rides_res = client.get("/api/v1/community/rides")
    assert rides_res.status_code == 200
    rides = rides_res.json()
    assert len(rides) >= 1
    ride_id = rides[0]["id"]

    details_res = client.get(f"/api/v1/community/rides/{ride_id}", headers=headers)
    assert details_res.status_code == 200
    details = details_res.json()
    assert "compatibility" in details
    assert details["compatibility"]["compatibility_score"] >= 70

    msg_res = client.post(f"/api/v1/community/rides/{ride_id}/messages", headers=headers, json={
        "content": "Looking forward to riding together this Sunday!"
    })
    assert msg_res.status_code == 200
    assert msg_res.json()["content"] == "Looking forward to riding together this Sunday!"


def test_wallet_expense_and_csv_export():
    headers = _get_traveller_headers()
    add_res = client.post("/api/v1/wallet/", headers=headers, json={
        "category": "Fuel",
        "amount": 1150.0,
        "payment_mode": "UPI",
        "location_name": "HPCL Paratwada"
    })
    assert add_res.status_code == 200

    csv_res = client.get("/api/v1/wallet/export-csv", headers=headers)
    assert csv_res.status_code == 200
    assert "text/csv" in csv_res.headers["content-type"]
    assert "Amount (INR)" in csv_res.text
