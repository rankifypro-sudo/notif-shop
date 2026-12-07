"""
محاسبه امتیاز سئو — شبیه Yoast SEO (پورت منطق سرویس قبلی پروژه، تمیز و مستندسازی‌شده).
خروجی: { seo_score: int, readability_score: int, suggestions: list[str] }
"""


def calculate_seo_score(data: dict) -> dict:
    """ورودی: دیکشنری شامل فیلدهای محصول/مقاله. خروجی: دیکشنری امتیازها + پیشنهادها."""
    score = 0
    suggestions: list[str] = []

    name = (data.get("name") or data.get("title") or "")
    slug = data.get("slug") or ""
    description = data.get("description") or ""
    full_desc = (data.get("full_description") or data.get("content") or "") or ""
    meta_title = data.get("meta_title") or ""
    meta_desc = (data.get("meta_description") or data.get("meta_description") or "") or ""
    focus_kw = data.get("focus_keyword") or ""
    image = data.get("image") or ""
    gallery = data.get("gallery") or []
    tags = data.get("tags") or []
    og_title = data.get("og_title") or ""
    og_desc = data.get("og_description") or ""
    canonical = data.get("canonical_url") or ""
    schema_brand = data.get("schema_brand") or ""

    # ۱) کلمه کلیدی اصلی (۱۵ امتیاز)
    if focus_kw:
        score += 5
        if focus_kw.lower() in name.lower():
            score += 5
        else:
            suggestions.append("کلمه کلیدی اصلی را در عنوان قرار دهید")
        if focus_kw.lower() in slug.lower():
            score += 5
        else:
            suggestions.append("کلمه کلیدی اصلی را در اسلاگ (URL) قرار دهید")
    else:
        suggestions.append("کلمه کلیدی اصلی (Focus Keyphrase) را تعیین کنید")

    # ۲) عنوان سئو (۱۵ امتیاز)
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

    # ۳) توضیحات متا (۱۵ امتیاز)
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

    # ۴) محتوای متن (۱۵ امتیاز)
    if full_desc:
        word_count = len(full_desc.split())
        if word_count >= 300:
            score += 10
        elif word_count >= 100:
            score += 5
            suggestions.append(f"محتوا {word_count} کلمه است — حداقل ۳۰۰ کلمه توصیه می‌شود")
        else:
            suggestions.append("محتوا بسیار کوتاه است — حداقل ۳۰۰ کلمه بنویسید")
        if focus_kw and focus_kw.lower() in full_desc.lower():
            score += 5
        else:
            suggestions.append("کلمه کلیدی اصلی را در متن قرار دهید")
    else:
        suggestions.append("محتوای کامل را بنویسید")

    # ۵) تصاویر (۱۰ امتیاز)
    if image:
        score += 5
    else:
        suggestions.append("عکس شاخص (Featured Image) اضافه کنید")
    if gallery and len(gallery) >= 2:
        score += 5
    else:
        suggestions.append("حداقل ۲ تصویر در گالری اضافه کنید")

    # ۶) اسلاگ (۵ امتیاز)
    if slug:
        score += 3
        if len(slug) <= 75 and "-" in slug:
            score += 2
        else:
            suggestions.append("اسلاگ کوتاه‌تر و با خط تیره باشد")
    else:
        suggestions.append("اسلاگ (URL) را تعیین کنید")

    # ۷) Open Graph (۱۰ امتیاز)
    if og_title:
        score += 5
    else:
        suggestions.append("عنوان Open Graph را پر کنید")
    if og_desc:
        score += 5
    else:
        suggestions.append("توضیحات Open Graph را پر کنید")

    # ۸) Schema.org (۱۰ امتیاز)
    if schema_brand:
        score += 5
    else:
        suggestions.append("برند/نویسنده را برای Schema.org تعیین کنید")
    if tags and len(tags) >= 3:
        score += 5
    else:
        suggestions.append("حداقل ۳ تگ تعیین کنید")

    # ۹) آدرس Canonical (۵ امتیاز)
    if canonical:
        score += 5
    else:
        suggestions.append("آدرس Canonical را تنظیم کنید")

    seo_score = min(score, 100)

    # ─── امتیاز خوانایی (Readability) ───
    readability = 0
    if name and len(name) <= 80:
        readability += 20
    if description and 50 <= len(description) <= 200:
        readability += 20
    if full_desc:
        if len(full_desc.split()) >= 100:
            readability += 20
        if full_desc.count("\n") >= 3:
            readability += 20
    if len(name.split()) >= 3:
        readability += 20

    return {
        "seo_score": seo_score,
        "readability_score": min(readability, 100),
        "suggestions": suggestions,
    }
