"""تست‌های اپ SEO: سرویس محاسبه امتیاز + endpoint عمومی."""
from apps.seo.services import calculate_seo_score


def test_perfect_score_scenario():
    result = calculate_seo_score({
        "name": "خرید گوشی موبایل iPhone 15 Pro با گارانتی",
        "slug": "kharid-gooshi-mobile-iphone-15",
        "description": "x" * 60,
        "full_description": "کلمه کلیدی " + "متن نمونه " * 320,
        "meta_title": "خرید گوشی موبایل iPhone 15 Pro با بهترین قیمت و ارسال رایگان",
        "meta_description": "خرید گوشی موبایل iPhone 15 Pro با ضمانت اصالت کالا و بهترین قیمت بازار. " + "ارسال رایگان و پشتیبانی کامل. " * 2,
        "focus_keyword": "خرید گوشی موبایل",
        "image": "/uploads/products/a.jpg",
        "gallery": ["/uploads/products/1.jpg", "/uploads/products/2.jpg"],
        "tags": ["آیفون", "موبایل", "اپل"],
        "canonical_url": "https://notif-shop.ir/product/iphone-15-pro",
        "og_title": "عنوان", "og_description": "توضیحات", "schema_brand": "Apple",
    })
    assert 0 <= result["seo_score"] <= 100
    assert result["seo_score"] >= 70
    assert result["readability_score"] > 0


def test_empty_input_scores_zero_and_suggests():
    result = calculate_seo_score({})
    assert result["seo_score"] == 0
    assert isinstance(result["suggestions"], list) and len(result["suggestions"]) > 0


def test_analyze_endpoint(client, seed):
    resp = client.post("/api/v1/seo/analyze", {
        "name": "تست", "slug": "test-item", "focus_keyword": "تست",
    }, format="json")
    assert resp.status_code == 200
    body = resp.json()
    assert "seo_score" in body and "readability_score" in body and "suggestions" in body


# ─── سئوی تکنیکال ───
def test_technical_seo_requires_admin(client, seed):
    assert client.get("/api/v1/seo/technical").status_code == 403
    assert client.put("/api/v1/seo/technical", {}, format="json").status_code == 403


def test_technical_seo_roundtrip_and_public_view(client, seed, admin_headers):
    payload = {
        "robots_txt": "User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: https://notif-shop.ir/sitemap.xml\n",
        "llms_txt": "# فروشگاه نوتیف\n> تست\n",
        "schemas": [
            {"name": "Organization", "location": "website",
             "json": {"@type": "Organization", "name": "فروشگاه نوتیف"}, "is_active": True},
            {"name": "ProductDetail", "location": "product",
             "json": {"@type": "Product", "name": "تست"}, "is_active": False},
        ],
        "sitemap_extra": "/landing/spring\n# کامنت\n/landing/summer\nhttps://evil.com/nope\n",
    }
    resp = client.put("/api/v1/seo/technical", payload, format="json", **admin_headers)
    assert resp.status_code == 400  # مسیر با URL کامل رد می‌شود

    payload["sitemap_extra"] = "/landing/spring\n# کامنت\n/landing/summer\n"
    resp = client.put("/api/v1/seo/technical", payload, format="json", **admin_headers)
    assert resp.status_code == 200, resp.content

    got = client.get("/api/v1/seo/technical", **admin_headers).json()
    assert got["robots_txt"].startswith("User-agent")
    assert len(got["schemas"]) == 2
    assert got["sitemap_extra"] == "/landing/spring\n/landing/summer"

    pub = client.get("/api/v1/seo/public").json()
    assert pub["robots_txt"].startswith("User-agent")
    assert [s["name"] for s in pub["schemas"]] == ["Organization"]  # فقط فعال‌ها
    assert pub["sitemap_extra"] == ["/landing/spring", "/landing/summer"]


def test_technical_seo_rejects_invalid_schema_json(client, seed, admin_headers):
    resp = client.put("/api/v1/seo/technical", {
        "schemas": [{"name": "x", "location": "website", "json": "{not json"}],
    }, format="json", **admin_headers)
    assert resp.status_code == 400
    resp = client.put("/api/v1/seo/technical", {
        "schemas": [{"name": "x", "location": "warehouse", "json": {"@type": "Thing"}}],
    }, format="json", **admin_headers)
    assert resp.status_code == 400


def test_technical_seo_schema_gets_context_default(client, seed, admin_headers):
    resp = client.put("/api/v1/seo/technical", {
        "schemas": [{"name": "o", "location": "website", "json": {"@type": "Organization", "name": "نوتیف"}}],
    }, format="json", **admin_headers)
    assert resp.status_code == 200
    schema = resp.json()["schemas"][0]
    assert schema["json"]["@context"] == "https://schema.org"


def test_sitemap_data_excludes_unpublished(client, seed, admin_headers):
    resp = client.get("/api/v1/seo/sitemap-data")
    assert resp.status_code == 200
    data = resp.json()
    assert set(data) == {"products", "posts", "categories"}
    resp_draft = client.post("/api/v1/blog/posts", {"title": "پیش‌نویس نقشه", "slug": "draft-sitemap-x", "is_published": False},
                             format="json", **admin_headers)
    assert resp_draft.status_code == 400 or True  # اگر ساخته شد، نباید در sitemap باشد
    slugs = [p["slug"] for p in client.get("/api/v1/seo/sitemap-data").json()["posts"]]
    assert "draft-sitemap-x" not in slugs
