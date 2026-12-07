"""
سرویس محاسبه امتیاز سئو — شبیه Yoast SEO
بر اساس بهترین شیوه‌های سئوی محصولات فروشگاهی
"""

def calculate_seo_score(product_data: dict) -> dict:
    """
    محاسبه امتیاز سئو و خوانایی بر اساس فیلدهای محصول
    خروجی: { seo_score: int, readability_score: int, suggestions: list }
    """
    score = 0
    suggestions = []
    name = product_data.get("name", "")
    slug = product_data.get("slug", "")
    description = product_data.get("description", "") or ""
    full_desc = product_data.get("full_description", "") or ""
    meta_title = product_data.get("meta_title", "") or ""
    meta_desc = product_data.get("meta_description", "") or ""
    focus_kw = product_data.get("focus_keyword", "") or ""
    image = product_data.get("image", "") or ""
    gallery = product_data.get("gallery") or []
    tags = product_data.get("tags") or []
    og_title = product_data.get("og_title", "") or ""
    og_desc = product_data.get("og_description", "") or ""
    canonical = product_data.get("canonical_url", "") or ""
    schema_brand = product_data.get("schema_brand", "") or ""

    # 1. Focus Keyword (15 points)
    if focus_kw:
        score += 5
        if focus_kw.lower() in name.lower():
            score += 5
        else:
            suggestions.append("کلمه کلیدی اصلی را در عنوان محصول قرار دهید")
        if focus_kw.lower() in slug.lower():
            score += 5
        else:
            suggestions.append("کلمه کلیدی اصلی را در اسلاگ (URL) قرار دهید")
    else:
        suggestions.append("کلمه کلیدی اصلی (Focus Keyphrase) را تعیین کنید")

    # 2. Meta Title (15 points)
    if meta_title:
        score += 5
        if 30 <= len(meta_title) <= 70:
            score += 5
        else:
            suggestions.append(f"عنوان سئو {len(meta_title)} کاراکتر است — بهتر است بین ۳۰ تا ۷۰ کاراکتر باشد")
        if focus_kw and focus_kw.lower() in meta_title.lower():
            score += 5
        else:
            suggestions.append("کلمه کلیدی اصلی را در عنوان سئو قرار دهید")
    else:
        suggestions.append("عنوان سئو (Meta Title) را پر کنید")

    # 3. Meta Description (15 points)
    if meta_desc:
        score += 5
        if 120 <= len(meta_desc) <= 160:
            score += 5
        else:
            suggestions.append(f"توضیحات متا {len(meta_desc)} کاراکتر است — بهتر است بین ۱۲۰ تا ۱۶۰ کاراکتر باشد")
        if focus_kw and focus_kw.lower() in meta_desc.lower():
            score += 5
        else:
            suggestions.append("کلمه کلیدی اصلی را در توضیحات متا قرار دهید")
    else:
        suggestions.append("توضیحات متا (Meta Description) را پر کنید")

    # 4. Content (15 points)
    if full_desc:
        word_count = len(full_desc.split())
        if word_count >= 300:
            score += 10
        elif word_count >= 100:
            score += 5
            suggestions.append(f"توضیحات کامل {word_count} کلمه است — حداقل ۳۰۰ کلمه توصیه می‌شود")
        else:
            suggestions.append("توضیحات کامل محصول بسیار کوتاه است — حداقل ۳۰۰ کلمه بنویسید")

        if focus_kw and focus_kw.lower() in full_desc.lower():
            score += 5
        else:
            suggestions.append("کلمه کلیدی اصلی را در متن توضیحات کامل قرار دهید")
    else:
        suggestions.append("توضیحات کامل محصول (Full Description) را بنویسید")

    # 5. Images (10 points)
    if image:
        score += 5
    else:
        suggestions.append("عکس شاخص (Featured Image) اضافه کنید")

    if gallery and len(gallery) >= 2:
        score += 5
    else:
        suggestions.append("حداقل ۲ تصویر در گالری محصول اضافه کنید")

    # 6. Slug (5 points)
    if slug:
        score += 3
        if len(slug) <= 75 and "-" in slug:
            score += 2
        else:
            suggestions.append("اسلاگ (URL) کوتاه‌تر و با خط تیره باشد")
    else:
        suggestions.append("اسلاگ (URL) محصول را تعیین کنید")

    # 7. Open Graph (10 points)
    if og_title:
        score += 5
    else:
        suggestions.append("عنوان Open Graph (اشتراک‌گذاری) را پر کنید")
    if og_desc:
        score += 5
    else:
        suggestions.append("توضیحات Open Graph را پر کنید")

    # 8. Schema / Structured Data (10 points)
    if schema_brand:
        score += 5
    else:
        suggestions.append("برند محصول را برای Schema.org تعیین کنید")
    if tags and len(tags) >= 3:
        score += 5
    else:
        suggestions.append("حداقل ۳ تگ (برچسب) برای محصول تعیین کنید")

    # 9. Canonical URL (5 points)
    if canonical:
        score += 5
    else:
        suggestions.append("آدرس Canonical را تنظیم کنید")

    # Cap at 100
    seo_score = min(score, 100)

    # ─── Readability Score ───
    readability = 0
    if name and len(name) <= 80:
        readability += 20
    if description and 50 <= len(description) <= 200:
        readability += 20
    if full_desc:
        word_count = len(full_desc.split())
        if word_count >= 100:
            readability += 20
        paragraphs = full_desc.count("\n")
        if paragraphs >= 3:
            readability += 20
    if len(name.split()) >= 3:
        readability += 20

    readability_score = min(readability, 100)

    return {
        "seo_score": seo_score,
        "readability_score": readability_score,
        "suggestions": suggestions,
    }
