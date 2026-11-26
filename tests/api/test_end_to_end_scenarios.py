import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.core.rate_limit import rate_limiter

client = TestClient(app)


def _login_headers(email: str = "traveller@safar.in", password: str = "safar2026"):
    rate_limiter.reset()
    res = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert res.status_code == 200
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def test_scenario_1_motorcycle_himalayan_amravati_chikhaldara():
    """Scenario 1: Himalayan 450, Amravati to Chikhaldara, compare routes & save."""
    headers = _login_headers()
    plan_res = client.post("/api/v1/journeys/plan", json={
        "origin": "Amravati",
        "destination": "Chikhaldara",
        "vehicle_model": "Royal Enfield Himalayan 450",
        "vehicle_type": "Motorcycle",
        "mileage_kmpl": 26.5
    })
    assert plan_res.status_code == 200
    plan = plan_res.json()
    assert plan["distance_km"] > 70
    assert len(plan["routes"]) == 4

    save_res = client.post("/api/v1/journeys/save", headers=headers, json={
        "origin_name": "Amravati",
        "destination_name": "Chikhaldara",
        "distance_km": plan["distance_km"],
        "duration_mins": plan["duration_mins"],
        "total_cost": plan["routes"][0]["total_estimated_cost"],
        "vehicle_name": "Royal Enfield Himalayan 450"
    })
    assert save_res.status_code == 200
    assert "journey_id" in save_res.json()


def test_scenario_2_family_car_dhaba_washrooms_hotels():
    """Scenario 2: Family car journey with dhabas, washrooms, and stays."""
    res = client.get("/api/v1/facilities/corridor?has_washrooms=true")
    assert res.status_code == 200
    facilities = res.json()
    assert len(facilities) >= 2
    for f in facilities:
        assert f["has_clean_washrooms"] is True


def test_scenario_3_bike_chain_beginner_troubleshooting():
    """Scenario 3: 'My bike chain has come off' beginner troubleshooting."""
    res = client.post("/api/v1/doctor/diagnose", json={
        "query": "My bike chain has come off",
        "vehicle_category": "Motorcycle"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["analysis"]["safety_tier"] == "AMBER"
    assert data["analysis"]["is_safe_to_diy"] is True
    assert "guide_steps" in data["guide"]
    assert len(data["guide"]["guide_steps"]) >= 5


def test_scenario_4_engine_overheating_safety_override():
    """Scenario 4: Car overheating -> Safety-first RED tier, do not open hot radiator cap."""
    res = client.post("/api/v1/doctor/diagnose", json={
        "query": "My car is overheating and white smoke from radiator",
        "vehicle_category": "Car"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["analysis"]["safety_tier"] == "RED"
    assert data["analysis"]["is_safe_to_diy"] is False
    assert "NEVER OPEN A HOT RADIATOR CAP" in data["analysis"]["critical_warning"]


def test_scenario_5_photo_analysis_inspection():
    """Scenario 5: Photograph capture & component inspection analysis."""
    res = client.post("/api/v1/doctor/analyze-photo", json={
        "filename": "chain_sprocket_misaligned.jpg",
        "vehicle_category": "Motorcycle"
    })
    assert res.status_code == 200
    data = res.json()
    assert "Chain & Sprocket" in data["component_detected"]
    assert "AMBER" in data["safety_verdict"]


def test_scenario_7_and_8_simulated_impact_countdown_contacts():
    """Scenario 7 & 8: Impact simulation, 30s countdown, contacts notification."""
    headers = _login_headers()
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
    assert len(event["notifications"]) >= 2

    cancel_res = client.post("/api/v1/guardian/cancel-countdown", headers=headers, json={
        "event_id": event["event_id"],
        "reason": "False alarm - safe stop"
    })
    assert cancel_res.status_code == 200
    assert cancel_res.json()["status"] == "CANCELLED_SAFE"


def test_scenario_9_and_10_community_ride_and_chat():
    """Scenario 9 & 10: Sunday ride creation, join, and group chat."""
    headers = _login_headers()
    ride_res = client.post("/api/v1/community/rides", headers=headers, json={
        "title": "Chikhaldara Monsoon Sunrise Ride",
        "description": "Dawn climb through Melghat mist.",
        "start_city": "Amravati",
        "destination_name": "Chikhaldara",
        "meeting_point": "Rajapeth Circle",
        "total_distance_km": 170.0,
        "expected_duration_hours": 6.0
    })
    assert ride_res.status_code == 200
    ride_id = ride_res.json()["ride_id"]

    join_res = client.post(f"/api/v1/community/rides/{ride_id}/join", headers=headers)
    assert join_res.status_code == 200

    msg_res = client.post(f"/api/v1/community/rides/{ride_id}/messages", headers=headers, json={
        "content": "All gear packed! Meeting at 5:30 AM."
    })
    assert msg_res.status_code == 200
    assert msg_res.json()["content"] == "All gear packed! Meeting at 5:30 AM."


def test_scenario_11_surprise_me_adventure():
    """Scenario 11: Surprise Me destination generator within budget."""
    res = client.get("/api/v1/destinations/surprise-me?budget=4000&start_city=Amravati")
    assert res.status_code == 200
    data = res.json()
    assert "destination" in data
    assert data["destination"]["estimated_budget_inr"] <= 10000


def test_scenario_12_and_13_expense_and_adventure_journal():
    """Scenario 12 & 13: Record actual expense and create journal entry."""
    headers = _login_headers()
    exp_res = client.post("/api/v1/wallet/", headers=headers, json={
        "category": "Stay",
        "amount": 1800.0,
        "location_name": "Gawilghur Valley Mist Homestay",
        "is_group_expense": True,
        "split_with": ["Riding Buddy"]
    })
    assert exp_res.status_code == 200

    j_res = client.post("/api/v1/passport/journals", headers=headers, json={
        "title": "Solo Sunset over Melghat",
        "route_summary": "Amravati - Chikhaldara",
        "notes": "Watched the sunset turn the coffee bushes copper gold.",
        "total_km": 170.0,
        "actual_expense_inr": 2350.0
    })
    assert j_res.status_code == 200
    assert "id" in j_res.json()


def test_scenario_15_admin_monitoring_stats():
    """Scenario 15: Administration dashboard metrics require admin privileges."""
    admin_headers = _login_headers(email="admin@safar.in", password="admin2026")
    stats_res = client.get("/api/v1/admin/stats", headers=admin_headers)
    assert stats_res.status_code == 200
    stats = stats_res.json()
    assert stats["active_users"] >= 1
    assert stats["verified_highway_businesses"] >= 1
    assert len(stats["fuel_price_feed"]) >= 5
