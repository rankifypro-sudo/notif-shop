"""تست‌های تیپاکس: اعتبارسنجی روش ارسال + اندپوینت‌های ادمین (بدون شبکه)."""
import pytest

from apps.common.models import SiteSetting


def _order_payload(method="tipax"):
    return {
        "customer_name": "مشتری تست",
        "customer_phone": "09120000000",
        "customer_address": "تهران، خیابان ولیعصر، پلاک ۱",
        "customer_postal_code": "4193939393",
        "shipping_method": method,
        "payment_method": "cod",
        "items": [{"price": 100_000, "quantity": 1}],
    }


def test_tipax_rejected_when_disabled(client, seed):
    resp = client.post("/api/v1/orders", _order_payload("tipax"), format="json")
    assert resp.status_code == 400
    assert "تیپاکس" in resp.json()["detail"]


def test_tipax_requires_postal_code(client, seed):
    SiteSetting.objects.update_or_create(key="tipax_enabled", defaults={"value": True})
    payload = _order_payload("tipax")
    payload["customer_postal_code"] = ""
    resp = client.post("/api/v1/orders", payload, format="json")
    assert resp.status_code == 400
    assert "کد پستی" in resp.json()["detail"]


def test_tipax_order_created_when_enabled(client, seed):
    SiteSetting.objects.update_or_create(key="tipax_enabled", defaults={"value": True})
    resp = client.post("/api/v1/orders", _order_payload("tipax"), format="json")
    assert resp.status_code == 201, resp.content
    body = resp.json()
    assert body["shipping_method"] == "tipax"
    assert body["tipax_order_id"] == "" and body["tipax_trace_code"] == ""


def test_tipax_test_endpoint_requires_admin(client, seed):
    assert client.post("/api/v1/orders/tipax/test").status_code == 403


def test_tipax_test_endpoint_reports_missing_keys(client, seed, admin_headers):
    SiteSetting.objects.update_or_create(key="tipax_enabled", defaults={"value": True})
    for key in ("tipax_username", "tipax_api_key", "tipax_password"):
        SiteSetting.objects.update_or_create(key=key, defaults={"value": ""})
    resp = client.post("/api/v1/orders/tipax/test", {}, format="json", **admin_headers)
    assert resp.status_code == 400
    assert resp.json()["ok"] is False
    assert "tipax_" in resp.json()["error"]


def test_tipax_register_rejects_non_tipax_order(client, seed, admin_headers):
    SiteSetting.objects.update_or_create(key="tipax_enabled", defaults={"value": True})
    payload = _order_payload("post")
    resp = client.post("/api/v1/orders", payload, format="json")
    order_id = resp.json()["id"]
    resp = client.post(f"/api/v1/orders/{order_id}/tipax-register",
                       {"destination_city_id": 1262}, format="json", **admin_headers)
    assert resp.status_code == 400
    assert "تیپاکس" in resp.json()["error"]


def test_tipax_register_requires_city_id(client, seed, admin_headers):
    SiteSetting.objects.update_or_create(key="tipax_enabled", defaults={"value": True})
    order_id = client.post("/api/v1/orders", _order_payload("tipax"), format="json").json()["id"]
    resp = client.post(f"/api/v1/orders/{order_id}/tipax-register",
                       {}, format="json", **admin_headers)
    assert resp.status_code == 400


def test_tipax_payload_builds_cod_with_amount(seed):
    from apps.orders import tipax
    from apps.orders.models import Order

    order = Order(
        order_number="NO-20269999",
        customer_name="مشتری",
        customer_phone="09120000000",
        customer_address="تهران پلاک ۲",
        customer_postal_code="4193939393",
        shipping_method="tipax",
        payment_method="cod",
        total_amount=250_000,
    )
    cfg = tipax.resolve_config()
    cfg.update({
        "origin_city_id": "1262",
        "origin_address": "رشت، خیابان تست",
        "origin_postal_code": "4135678990",
        "sender_name": "نوتیف",
        "sender_mobile": "09120000000",
    })
    payload = tipax.build_order_payload(order, cfg, destination_city_id=1293)
    package = payload["packages"][0]
    assert package["destination"]["cityId"] == 1293
    assert package["origin"]["cityId"] == 1262
    assert package["paymentType"] == 30  # پرداخت در محل از سمت گیرنده
    assert package["cod"] == 250_000
    assert package["customParcelTitle"] == "NO-20269999"
    assert package["destination"]["postalCode"] == "4193939393"
