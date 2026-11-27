import uuid
from fastapi.testclient import TestClient
from app.main import app
from app.core.rate_limit import rate_limiter

client = TestClient(app)


def test_private_endpoints_block_unauthenticated_users():
    """No private user data may EVER be exposed without a valid signed JWT."""
    private_routes = [
        "/api/v1/auth/me",
        "/api/v1/vehicles/garage",
        "/api/v1/wallet/",
        "/api/v1/wallet/export-csv",
        "/api/v1/guardian/contacts",
        "/api/v1/passport/passport",
        "/api/v1/passport/journals",
        "/api/v1/admin/stats",
    ]
    for path in private_routes:
        res = client.get(path)
        assert res.status_code == 401, f"Expected 401 on {path}, got {res.status_code}"


def test_forged_jwt_rejected():
    """Tampered or fake Bearer tokens must be rejected cleanly with 401."""
    fake_headers = {"Authorization": "Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.forged_sig"}
    res = client.get("/api/v1/auth/me", headers=fake_headers)
    assert res.status_code == 401


def test_sensitive_files_are_hidden():
    """Probing .env, .git, database files, or source files must return 404."""
    sensitive_probes = [
        "/.env",
        "/.env.example",
        "/.git/config",
        "/safar.db",
        "/app/core/config.py",
        "/Dockerfile",
        "/docker-compose.yml",
        "/requirements.txt",
        "/package.json",
    ]
    for path in sensitive_probes:
        res = client.get(path)
        assert res.status_code == 404, f"Sensitive path {path} returned {res.status_code}"


def test_security_headers_present():
    """Verify defense-in-depth HTTP headers and no-cache headers on auth routes."""
    rate_limiter.reset()
    res = client.get("/")
    assert res.headers.get("x-content-type-options") == "nosniff"
    assert res.headers.get("x-frame-options") == "DENY"
    assert "content-security-policy" in res.headers
    assert res.headers.get("referrer-policy") == "strict-origin-when-cross-origin"

    auth_res = client.post("/api/v1/auth/login", json={"email": "nobody@example.com", "password": "wrongpassword"})
    assert auth_res.status_code == 401
    assert "no-store" in auth_res.headers.get("cache-control", "")


def test_privilege_escalation_blocked_and_data_isolated():
    """Public signup cannot assign admin role, and user data is strictly isolated."""
    rate_limiter.reset()
    unique_email = f"rider_{uuid.uuid4().hex[:8]}@example.com"
    reg = client.post("/api/v1/auth/register", json={
        "email": unique_email,
        "password": "StrongPassword2026!",
        "full_name": "Privacy Test Rider",
        "role": "admin",  # Attempted privilege escalation
        "home_city": "Pune"
    })
    assert reg.status_code == 201
    data = reg.json()
    assert data["role"] == "traveller"  # Must ignore client-supplied admin role
    assert "hashed_password" not in data

    headers = {"Authorization": f"Bearer {data['access_token']}"}

    # Regular traveller must be forbidden from admin dashboard stats
    admin_res = client.get("/api/v1/admin/stats", headers=headers)
    assert admin_res.status_code == 403

    # New user must NEVER see seeded user's private wallet, contacts, or garage
    me_res = client.get("/api/v1/auth/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["email"] == unique_email
    assert "hashed_password" not in me_res.json()

    contacts_res = client.get("/api/v1/guardian/contacts", headers=headers)
    assert contacts_res.status_code == 200
    assert contacts_res.json() == []

    garage_res = client.get("/api/v1/vehicles/garage", headers=headers)
    assert garage_res.status_code == 200
    assert garage_res.json() == []

    wallet_res = client.get("/api/v1/wallet/", headers=headers)
    assert wallet_res.status_code == 200
    assert wallet_res.json()["expenses"] == []


def test_crash_resilience_on_malicious_and_edge_inputs():
    """Verify edge-case inputs and SQLi strings never trigger HTTP 500 crashes."""
    rate_limiter.reset()

    # Zero mileage must not trigger ZeroDivisionError
    res_zero = client.post("/api/v1/journeys/plan", json={
        "origin": "Amravati",
        "destination": "Chikhaldara",
        "mileage_kmpl": 0
    })
    assert res_zero.status_code == 200

    # SQL injection string in destination search must be safely parameterized
    res_sqli = client.get("/api/v1/destinations/search?q=' OR '1'='1' --")
    assert res_sqli.status_code == 200
    assert isinstance(res_sqli.json(), list)

    # Oversized password (>72 bytes bcrypt limit) must return 401/400, not 500
    res_long_pw = client.post("/api/v1/auth/login", json={
        "email": "traveller@safar.in",
        "password": "A" * 120
    })
    assert res_long_pw.status_code == 401

    # Invalid numeric vehicle input must return 400, not 500
    login_res = client.post("/api/v1/auth/login", json={
        "email": "traveller@safar.in",
        "password": "safar2026"
    })
    headers = {"Authorization": f"Bearer {login_res.json()['access_token']}"}
    res_bad_vehicle = client.post("/api/v1/vehicles/garage", headers=headers, json={
        "make": "Test",
        "model": "Bad",
        "custom_mileage_kmpl": "not-a-number"
    })
    assert res_bad_vehicle.status_code == 400


def test_forgot_password_reset_profile_and_account_deletion_flow():
    """Verify full Forgot Password email recovery, profile editing, password change & account wipe."""
    rate_limiter.reset()
    email = f"recover_{uuid.uuid4().hex[:8]}@example.com"
    old_pw = "InitialPass2026!"
    reset_pw = "RecoveredPass2026!"
    final_pw = "UpdatedPass2026!"

    # 1. Register new private account
    reg = client.post("/api/v1/auth/register", json={
        "email": email,
        "password": old_pw,
        "full_name": "Recovery Tester",
        "home_city": "Nagpur",
    })
    assert reg.status_code == 201

    # 2. Request Forgot Password recovery email (dev preview code returned only in non-prod)
    fp = client.post("/api/v1/auth/forgot-password", json={"email": email})
    assert fp.status_code == 200
    fp_data = fp.json()
    assert "dev_preview_code" in fp_data
    code = fp_data["dev_preview_code"]
    assert len(code) == 6

    # 3. Wrong code rejected
    bad_reset = client.post("/api/v1/auth/reset-password", json={
        "email": email,
        "code": "000000",
        "new_password": reset_pw,
    })
    assert bad_reset.status_code == 400

    # 4. Valid 6-digit code resets password
    ok_reset = client.post("/api/v1/auth/reset-password", json={
        "email": email,
        "code": code,
        "new_password": reset_pw,
    })
    assert ok_reset.status_code == 200

    # 5. Reusing same code fails (one-time use)
    reuse = client.post("/api/v1/auth/reset-password", json={
        "email": email,
        "code": code,
        "new_password": "AnotherPassword2026!",
    })
    assert reuse.status_code == 400

    # 6. Old password fails, new recovered password logs in cleanly
    old_login = client.post("/api/v1/auth/login", json={"email": email, "password": old_pw})
    assert old_login.status_code == 401
    new_login = client.post("/api/v1/auth/login", json={"email": email, "password": reset_pw})
    assert new_login.status_code == 200
    headers = {"Authorization": f"Bearer {new_login.json()['access_token']}"}

    # 7. Edit private profile
    upd = client.put("/api/v1/auth/me", headers=headers, json={
        "full_name": "Recovery Rider Pro",
        "home_city": "Pune",
        "bio": "Riding the Sahyadris.",
    })
    assert upd.status_code == 200
    assert upd.json()["full_name"] == "Recovery Rider Pro"
    assert upd.json()["home_city"] == "Pune"

    # 8. Change password while logged in
    cp = client.post("/api/v1/auth/change-password", headers=headers, json={
        "current_password": reset_pw,
        "new_password": final_pw,
    })
    assert cp.status_code == 200

    # 9. Permanently delete account with password verification
    del_res = client.request("DELETE", "/api/v1/auth/me", headers=headers, json={"password": final_pw})
    assert del_res.status_code == 200

    # 10. Deleted user can no longer access /auth/me
    after_del = client.get("/api/v1/auth/me", headers=headers)
    assert after_del.status_code == 401


def test_real_doctor_solutions_photo_upload_route_places_and_5_contact_sos():
    """Verify upgraded Doctor solutions, real photo upload, dynamic route places, and 5-contact SOS limit."""
    rate_limiter.reset()

    # 1. Offline Vehicle Doctor gives distinct solutions per problem (no chain-slipped fallback!)
    bat = client.post("/api/v1/doctor/diagnose", json={"query": "my car battery is dead clicking sound", "vehicle_category": "Car"})
    assert bat.status_code == 200
    assert bat.json()["analysis"]["matched_slug"] == "battery-dead-jumpstart"
    assert len(bat.json()["guide"]["guide_steps"]) >= 4

    clutch = client.post("/api/v1/doctor/diagnose", json={"query": "my clutch cable snapped", "vehicle_category": "Motorcycle"})
    assert clutch.status_code == 200
    assert clutch.json()["analysis"]["matched_slug"] == "clutch-slipping-cable"

    custom = client.post("/api/v1/doctor/diagnose", json={"query": "strange rattling near rear rack", "vehicle_category": "Motorcycle"})
    assert custom.status_code == 200
    assert custom.json()["analysis"]["matched_slug"] == "custom-symptom-triage"
    assert "strange rattling" in custom.json()["guide"]["title"].lower()

    # 2. Real multipart photo upload returns analysis + full repair guide
    fake_jpg = b"\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x00\x00\x01\x00\x01\x00\x00\xff\xd9"
    up = client.post(
        "/api/v1/doctor/analyze-photo-upload",
        files={"file": ("oil_leak_engine.jpg", fake_jpg, "image/jpeg")},
        data={"vehicle_category": "Car", "problem_note": "oil leaking underneath engine"},
    )
    assert up.status_code == 200
    up_data = up.json()
    assert up_data["analysis"]["matched_slug"] == "oil-leak-low-oil"
    assert len(up_data["guide"]["guide_steps"]) >= 3

    # 3. Dynamic Highway Assist route places for Pune -> Goa (NOT Amravati/Chikhaldara!)
    rp = client.get("/api/v1/facilities/route-places?origin=Pune&destination=Goa&category=stay")
    assert rp.status_code == 200
    rp_data = rp.json()
    assert "Pune" in rp_data["corridor_label"] and "Goa" in rp_data["corridor_label"]
    assert len(rp_data["places"]) >= 2
    assert all("google_maps_reviews_url" in p for p in rp_data["places"])
    assert any(p.get("price_per_night_inr") for p in rp_data["places"])

    # 4. Strict 5 Emergency Contact limit + Real SOS payload with Ambulance (108), Police (100) & SMS/WhatsApp
    email = f"sos_{uuid.uuid4().hex[:8]}@example.com"
    reg = client.post("/api/v1/auth/register", json={
        "email": email,
        "password": "SosTestPassword1!",
        "full_name": "SOS Tester",
        "home_city": "Pune",
    })
    assert reg.status_code == 201
    headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    created_ids = []
    for i in range(1, 6):
        c_res = client.post("/api/v1/guardian/contacts", headers=headers, json={
            "name": f"Guardian {i}",
            "relationship": "Family",
            "phone": f"+91 980000000{i}",
            "email": f"g{i}@example.com",
        })
        assert c_res.status_code == 200
        created_ids.append(c_res.json()["id"])

    # 6th contact MUST be rejected cleanly with 400
    sixth = client.post("/api/v1/guardian/contacts", headers=headers, json={
        "name": "Guardian 6",
        "relationship": "Friend",
        "phone": "+91 9800000006",
    })
    assert sixth.status_code == 400

    # Trigger SOS returns SMS URI, 5 WhatsApp links, Ambulance 108 & Police 100
    sos = client.post("/api/v1/guardian/trigger-sos", headers=headers, json={
        "latitude": 18.5204,
        "longitude": 73.8567,
        "location_name": "Mumbai-Pune Expressway",
        "vehicle_model": "Hero Xpulse 200",
    })
    assert sos.status_code == 200
    sos_data = sos.json()
    assert sos_data["contacts_alerted_count"] == 5
    assert len(sos_data["whatsapp_links"]) == 5
    assert sos_data["ambulance_tel"] == "tel:108"
    assert sos_data["police_tel"] == "tel:100"
    assert "sms:" in sos_data["sms_uri"]

    # Clean up test user
    del_u = client.request("DELETE", "/api/v1/auth/me", headers=headers, json={"password": "SosTestPassword1!"})
    assert del_u.status_code == 200
