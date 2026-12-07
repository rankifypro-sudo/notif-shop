"""تست‌های اپ Auth."""


def test_login_success_returns_token_and_user(client):
    resp = client.post("/api/v1/auth/login", json={"email": "admin@notif-shop.ir", "password": "admin123456"})
    assert resp.status_code == 200
    body = resp.json()
    assert body["access_token"]
    assert body["token_type"] == "bearer"
    assert body["user"]["email"] == "admin@notif-shop.ir"
    assert body["user"]["is_admin"] is True


def test_login_wrong_password(client):
    resp = client.post("/api/v1/auth/login", json={"email": "admin@notif-shop.ir", "password": "wrong"})
    assert resp.status_code == 401


def test_me_requires_and_accepts_token(client, admin_headers):
    assert client.get("/api/v1/auth/me").status_code == 403  # بدون توکن (HTTPBearer)
    resp = client.get("/api/v1/auth/me", headers=admin_headers)
    assert resp.status_code == 200
    assert resp.json()["email"] == "admin@notif-shop.ir"
