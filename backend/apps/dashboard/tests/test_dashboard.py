"""تست‌های اپ Dashboard."""


def test_stats_requires_admin(client, seed):
    assert client.get("/api/v1/dashboard/stats").status_code == 403


def test_stats_shape(client, seed, admin_headers):
    resp = client.get("/api/v1/dashboard/stats", **admin_headers)
    assert resp.status_code == 200
    body = resp.json()
    for key in ("total_products", "total_orders", "low_stock_count",
                "new_orders_today", "total_sales_today", "new_customers"):
        assert key in body
    assert body["total_products"] >= 0


def test_sales_chart_and_category_sales(client, seed, admin_headers):
    resp = client.get("/api/v1/dashboard/sales-chart", **admin_headers)
    assert resp.status_code == 200
    assert len(resp.json()) == 12

    resp = client.get("/api/v1/dashboard/category-sales", **admin_headers)
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


def test_top_products_endpoint(client, seed, admin_headers):
    resp = client.get("/api/v1/dashboard/top-products", **admin_headers)
    assert resp.status_code == 200
    assert isinstance(resp.json(), list)


def test_notifications_requires_admin(client, seed):
    assert client.get("/api/v1/dashboard/notifications").status_code == 403
    assert client.post("/api/v1/dashboard/notifications/seen").status_code == 403


def test_notifications_flow(client, seed, admin_headers):
    """فید واقعی از دیتابیس ساخته می‌شود: سرنخ جدید ← اعلان؛ دیده شد ← شمارنده صفر."""
    from apps.notifbot.models import Lead

    resp = client.get("/api/v1/dashboard/notifications", **admin_headers)
    assert resp.status_code == 200
    body = resp.json()
    assert set(body) == {"items", "unread_count", "last_seen"}
    base_items = len(body["items"])

    Lead.objects.create(name="مشتری تست", phone="09000000000", note="خواهش می‌کنم تماس بگیرید", status="new")
    resp = client.get("/api/v1/dashboard/notifications", **admin_headers)
    assert resp.status_code == 200
    body = resp.json()
    assert any(i["type"] == "lead" and i["id"].startswith("lead-") for i in body["items"])
    assert body["unread_count"] == base_items + 1

    # بعد از علامت خواندن — شمارنده صفر می‌شود ولی آیتم‌ها (دنیای واقعی) باقی می‌مانند
    resp = client.post("/api/v1/dashboard/notifications/seen", **admin_headers)
    assert resp.status_code == 200
    assert resp.json()["ok"] is True
    resp = client.get("/api/v1/dashboard/notifications", **admin_headers)
    assert resp.json()["unread_count"] == 0
    assert len(resp.json()["items"]) == base_items + 1


def test_pageview_track_dwell_overview(client, seed, admin_headers):
    # ثبت بازدیدها + دول‌تایم
    assert client.post("/api/v1/analytics/track", {"path": "/products?x=1", "session": "sess-aaaaaa11"}, format="json").status_code == 200
    assert client.post("/api/v1/analytics/track", {"path": "/blog", "session": "sess-bbbbbb22"}, format="json").status_code == 200
    client.post("/api/v1/analytics/dwell", {"path": "/products", "session": "sess-aaaaaa11", "ms": 30_000}, format="json")
    client.post("/api/v1/analytics/dwell", {"path": "/products", "session": "sess-aaaaaa11", "ms": 55_000}, format="json")

    resp = client.get("/api/v1/analytics/overview?days=30", **admin_headers)
    assert resp.status_code == 200
    body = resp.json()
    assert body["pageviews"] >= 2
    assert body["visitors"] >= 2
    paths = {p["path"]: p for p in body["top_pages"]}
    assert "/products" in paths
    assert paths["/products"]["avg_dwell_ms"] >= 55_000  # مقدار بزرگ‌تر ثبت می‌شود


def test_pageview_rejects_bad_session(client, seed):
    assert client.post("/api/v1/analytics/track", {"path": "/x", "session": "!!"}, format="json").status_code == 400


def test_pageview_admin_paths_skipped(client, seed, admin_headers):
    client.post("/api/v1/analytics/track", {"path": "/admin/settings", "session": "sess-cccccc33"}, format="json")
    resp = client.get("/api/v1/analytics/overview", **admin_headers)
    assert all(p["path"] != "/admin/settings" for p in resp.json()["top_pages"])


def test_sales_series_buckets(client, seed, admin_headers):
    for gran, expected in (("day", 14), ("week", 12), ("month", 12), ("year", 5)):
        resp = client.get(f"/api/v1/analytics/sales-series?granularity={gran}", **admin_headers)
        assert resp.status_code == 200
        buckets = resp.json()["buckets"]
        assert len(buckets) == expected
        assert all(set(b) >= {"label", "sales", "orders", "profit", "aov", "visitors"} for b in buckets)
    assert client.get("/api/v1/analytics/sales-series?granularity=hour", **admin_headers).status_code in (400, 422)


def test_sales_series_revenue_and_profit(client, seed, admin_headers):
    from apps.products.models import Product

    product = Product.objects.create(name="کالای سود", slug="profit-case", price=1_000_000, cost_price=400_000, stock=10)
    client.post("/api/v1/orders", {
        "customer_name": "خریدار سود", "customer_phone": "09120001122",
        "customer_address": "رشت", "customer_postal_code": "4193939393",
        "shipping_method": "post", "payment_method": "cod",
        "items": [{"product_id": product.id, "price": 1_000_000, "quantity": 2}],
    }, format="json")
    resp = client.get("/api/v1/analytics/sales-series?granularity=day", **admin_headers)
    today_bucket = resp.json()["buckets"][-1]
    assert today_bucket["sales"] == 2_000_000  # دقیقاً روی آستانهٔ ارسال رایگان → ارسال مجانی
    assert today_bucket["orders"] == 1
    # سود = (۱٬۰۰۰٬۰۰۰ − ۴۰۰٬۰۰۰) × ۲ = ۱٬۲۰۰٬۰۰۰ (ارسال در سود لحاظ نمی‌شود)
    assert today_bucket["profit"] == 1_200_000


def test_sales_compare_shape(client, seed, admin_headers):
    resp = client.get("/api/v1/analytics/compare", **admin_headers)
    assert resp.status_code == 200
    body = resp.json()
    for key in ("current_month", "prev_month", "same_month_last_year", "mom", "yoy"):
        assert key in body
    assert body["current_month"]["label"]
