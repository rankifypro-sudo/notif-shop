"""تست‌های اپ Products."""


def test_list_products_returns_structure(client, seed):
    resp = client.get("/api/v1/products")
    assert resp.status_code == 200
    body = resp.json()
    assert set(body) >= {"items", "total", "page", "pages"}
    assert isinstance(body["items"], list)


def test_categories_seeded(client, seed):
    resp = client.get("/api/v1/categories")
    assert resp.status_code == 200
    slugs = {c["slug"] for c in resp.json()}
    assert "mobile" in slugs  # داده seed در conftest


def test_create_and_get_product_flow(client, seed, admin_headers):
    resp = client.post("/api/v1/products", {
        "name": "محصول تست", "slug": "product-test-1", "price": 100000,
        "stock": 5,
    }, format="json", **admin_headers)
    assert resp.status_code == 201, resp.content
    created = resp.json()
    assert created["slug"] == "product-test-1"

    resp = client.get("/api/v1/products/product-test-1")
    assert resp.status_code == 200
    assert resp.json()["name"] == "محصول تست"


def test_duplicate_slug_rejected(client, seed, admin_headers):
    payload = {"name": "تکراری", "slug": "dup-slug", "price": 1}
    client.post("/api/v1/products", payload, format="json", **admin_headers)
    resp = client.post("/api/v1/products", payload, format="json", **admin_headers)
    assert resp.status_code == 400


def test_create_product_requires_admin(client, seed):
    resp = client.post("/api/v1/products", {"name": "x", "slug": "x-1", "price": 1}, format="json")
    assert resp.status_code == 403


def test_product_not_found(client, seed):
    assert client.get("/api/v1/products/this-slug-does-not-exist").status_code == 404


def _make_product(client, seed, admin_headers, slug):
    resp = client.post("/api/v1/products", {
        "name": "محصول لایک", "slug": slug, "price": 100000, "stock": 5,
    }, format="json", **admin_headers)
    assert resp.status_code == 201, resp.content
    return resp.json()["id"]


def test_like_unlike_counter(client, seed, admin_headers):
    pid = _make_product(client, seed, admin_headers, "like-case-1")
    r1 = client.post(f"/api/v1/products/{pid}/like")
    assert r1.status_code == 200
    assert r1.json()["likes"] == 1
    r2 = client.post(f"/api/v1/products/{pid}/like")
    assert r2.json()["likes"] == 2
    r3 = client.delete(f"/api/v1/products/{pid}/like")
    assert r3.json()["likes"] == 1


def test_reviews_create_and_count(client, seed, admin_headers):
    pid = _make_product(client, seed, admin_headers, "review-case-1")
    created = client.post(f"/api/v1/products/{pid}/reviews", {
        "author_name": "علی", "text": "عالی بود", "rating": 5,
    }, format="json")
    assert created.status_code == 201, created.content

    listing = client.get(f"/api/v1/products/{pid}/reviews")
    assert listing.status_code == 200
    assert any(r["text"] == "عالی بود" and r["author_name"] == "علی" for r in listing.json())

    # شمارندهٔ نظر روی خود محصول بالا رفته است
    detail = client.get(f"/api/v1/products/{pid}")
    assert detail.json()["reviews_count"] >= 1


def test_review_validation(client, seed, admin_headers):
    pid = _make_product(client, seed, admin_headers, "review-case-2")
    assert client.post(f"/api/v1/products/{pid}/reviews", {"text": ""}, format="json").status_code in (400, 422)
    assert client.post(f"/api/v1/products/{pid}/reviews", {"text": "خوب", "rating": 9}, format="json").status_code in (400, 422)
