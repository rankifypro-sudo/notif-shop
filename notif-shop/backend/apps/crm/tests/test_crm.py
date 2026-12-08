"""تست‌های اپ CRM."""


def test_create_list_search_and_delete(client, seed, admin_headers):
    resp = client.post("/api/v1/crm/customers", {
        "name": "علی رضایی", "phone": "09121234567", "tags": ["VIP"], "score": 90,
    }, format="json", **admin_headers)
    assert resp.status_code == 201, resp.content
    customer_id = resp.json()["id"]

    resp = client.get("/api/v1/crm/customers?search=علی", **admin_headers)
    assert any(c["id"] == customer_id for c in resp.json())

    resp = client.get("/api/v1/crm/stats", **admin_headers)
    assert resp.json()["vip"] >= 1

    assert client.delete(f"/api/v1/crm/customers/{customer_id}", **admin_headers).status_code == 200


def test_notes_flow(client, seed, admin_headers):
    resp = client.post("/api/v1/crm/customers", {"name": "یادداشتی"}, format="json", **admin_headers)
    cid = resp.json()["id"]
    resp = client.post(f"/api/v1/crm/customers/{cid}/notes", {"text": "تماس گرفت"},
                       format="json", **admin_headers)
    assert resp.status_code == 201
    resp = client.get(f"/api/v1/crm/customers/{cid}/notes", **admin_headers)
    assert any(n["text"] == "تماس گرفت" for n in resp.json())


def test_customer_not_found(client, seed, admin_headers):
    assert client.get("/api/v1/crm/customers/99999", **admin_headers).status_code == 404


def test_crm_requires_admin(client, seed):
    assert client.get("/api/v1/crm/customers").status_code == 403


# ─── چت سایت ───────────────────────────────────────────────
def test_chat_ai_fallback_without_gapgpt_key(client, seed, monkeypatch):
    monkeypatch.delenv("GAPGPT_API_KEY", raising=False)
    resp = client.post("/api/v1/crm/chat/ai", {
        "session_key": "testsession-abc-1234567890",
        "message": "موجودی دارید؟",
    }, format="json")
    assert resp.status_code == 200, resp.content
    body = resp.json()
    assert body["source"] == "fallback"
    assert body["reply"]
    assert [m["sender"] for m in body["messages"]] == ["user", "ai"]


def test_chat_support_sends_to_console_without_bale(client, seed):
    resp = client.post("/api/v1/crm/chat/support", {
        "session_key": "testsession-abc-1234567891",
        "message": "سلام، سفارشم کجاست؟",
        "name": "تست",
        "phone": "09120000000",
    }, format="json")
    assert resp.status_code == 200, resp.content
    body = resp.json()
    assert body["support_online"] is False
    assert body["messages"][0]["sender"] == "user"


def test_chat_rejects_invalid_session_key(client, seed):
    resp = client.post("/api/v1/crm/chat/ai", {"session_key": "bad key!!", "message": "سلام"}, format="json")
    assert resp.status_code == 400
    resp = client.post("/api/v1/crm/chat/messages", {}, format="json")
    assert resp.status_code in (400, 405)  # GET endpoint; POST مجاز نیست
