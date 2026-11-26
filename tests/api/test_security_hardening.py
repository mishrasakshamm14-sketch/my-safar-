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
