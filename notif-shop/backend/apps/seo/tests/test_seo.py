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
