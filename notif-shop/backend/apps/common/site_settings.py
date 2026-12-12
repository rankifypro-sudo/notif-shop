"""تنظیمات سایت (SiteSetting) — ذخیره‌سازی کلید/مقدار JSON در دیتابیس.

- پنل مدیریت مقادیر را از طریق /api/v1/settings/admin می‌خواند/می‌نویسد.
- فرانت استور از /api/v1/settings/public فقط کلیدهای غیرحساس را می‌گیرد.
- کلیدهای secret (مثل SMSIR_API_KEY) هرگز در پاسخ public حاضر نمی‌شوند.
- اولویت خواندن: مقدار دیتابیس → fallback به متغیر محیطی (.env).
"""
import logging
import os

logger = logging.getLogger("site_settings")

# کلیدهایی که در پاسخ عمومی (بدون احراز) افشا می‌شوند
PUBLIC_KEYS = (
    "contact_image",
    "contact_phone",
    "contact_email",
    "contact_address",
    "contact_hours",
    "contact_map_link",
    "contact_map_embed",
    "about_banner_image",
    "about_banner_title",
    "about_banner_subtitle",
    "sms_enabled",
    "site_logo",
    "card_number",
    "card_holder",
    "card_bank",
    "card_sheba",
    "card_instructions",
    "torobpay_enabled",
    "global_discount_percent",
    "global_discount_enabled",
    "global_discount_start",
    "global_discount_end",
    "notif_time_enabled",
    "notif_time_title",
    "notif_time_end",
    # پنهان‌سازی کل سایت از موتورهای جستجو (noindex/nofollow) — توسط ادمین قابل تغییر
    "site_noindex",
    # اطلاعات عمومی فروشگاه (نام/توضیح/شبکه‌های اجتماعی/سئو — همگی غیرمحرمانه)
    "shop_name",
    "shop_desc",
    "shop_phone",
    "shop_email",
    "shop_address",
    "seo_title",
    "seo_description",
    "seo_keywords",
    "google_analytics_id",
    "google_tag_manager_id",
    "social_instagram",
    "social_telegram",
    "social_whatsapp",
    # تنظیمات ارسال و روش‌های پرداخت — استورفرانت/چک‌اوت به آن‌ها نیاز دارد
    "free_shipping_min",
    "default_shipping_cost",
    "local_delivery_enabled",
    "national_shipping_enabled",
    "tipax_enabled",
    "online_payment_enabled",
    "cod_payment_enabled",
    "card_payment_enabled",
)

# کلیدهای مجاز برای نوشتن از ادمین (سواستفاده از کلید دلخواه ممکن نیست)
NOTIFBOT_WRITABLE_KEYS = (
    "notifbot_enabled", "notifbot_bot_name", "notifbot_title", "notifbot_subtitle",
    "notifbot_color", "notifbot_welcome", "notifbot_icon",
    "notifbot_position", "notifbot_offset_x", "notifbot_offset_y",
    "notifbot_hide_mobile", "notifbot_exclude", "notifbot_tip_enabled",
    "notifbot_store_name", "notifbot_address", "notifbot_phone", "notifbot_whatsapp", "notifbot_map_url",
    "notifbot_hours_text", "notifbot_extra_rules", "notifbot_kb_manual",
    "notifbot_include_products", "notifbot_include_blog",
    "notifbot_llm_enabled", "notifbot_api_key", "notifbot_base_url", "notifbot_model",
    "notifbot_temperature", "notifbot_daily_cap",
    "notifbot_live_enabled", "notifbot_tg_token", "notifbot_tg_admins", "notifbot_tg_secret",
    "notifbot_live_mode", "notifbot_live_auto_min", "notifbot_live_offline_msg",
    "notifbot_bale_enabled", "notifbot_bale_token", "notifbot_bale_admins", "notifbot_bale_webhook_secret",
    "notifbot_bale_live_enabled", "notifbot_bale_notify_enabled", "notifbot_bale_notify_chat",
    "notifbot_log_enabled", "notifbot_log_days", "notifbot_rate_per_min",
)

WRITABLE_KEYS = tuple(k for k in PUBLIC_KEYS if k != "sms_enabled") + (
    "sms_driver",
    "smsir_api_key",
    "smsir_line_number",
    "smsir_template_id",
    "online_payment_enabled",
    "cod_payment_enabled",
    "card_payment_enabled",
    "card_number",
    "card_holder",
    "card_bank",
    "card_sheba",
    "card_instructions",
    "torobpay_enabled",
    "sep_terminal_id",
    "sep_environment",
    "torobpay_token",
    "torobpay_sheba",
    "shop_name",
    "shop_desc",
    "shop_phone",
    "shop_email",
    "shop_address",
    "seo_title",
    "seo_description",
    "seo_keywords",
    "google_analytics_id",
    "google_tag_manager_id",
    "social_instagram",
    "social_telegram",
    "social_whatsapp",
    "free_shipping_min",
    "default_shipping_cost",
    "local_delivery_enabled",
    "national_shipping_enabled",
    # تیپاکس (ای‌تیپاکس) — اعتبارنامهٔ اتصال به API؛ کلیدها هرگز در پاسخ public نیستند
    "tipax_enabled",
    "tipax_environment",
    "tipax_username",
    "tipax_api_key",
    "tipax_password",
    "tipax_origin_city_id",
    "tipax_origin_address",
    "tipax_origin_postal_code",
    "tipax_sender_name",
    "tipax_sender_mobile",
    "tipax_weight",
    "tipax_length",
    "tipax_width",
    "tipax_height",
    "tipax_pack_type",
    "tipax_payment_type",
    "tipax_pickup_type",
    "tipax_distribution_type",
    "tipax_service_id",
) + NOTIFBOT_WRITABLE_KEYS

# کلیدهای محرمانه — فقط برای ادمین برگردانده می‌شود
SECRET_KEYS = ("smsir_api_key", "sep_terminal_id", "torobpay_token", "torobpay_sheba",
               "notifbot_api_key", "notifbot_tg_token", "notifbot_tg_secret",
               "notifbot_bale_token", "notifbot_bale_webhook_secret",
               "tipax_username", "tipax_api_key", "tipax_password")

DEFAULTS = {
    "sms_driver": "console",
    "sms_enabled": False,
    "online_payment_enabled": True,
    "cod_payment_enabled": True,
    "card_payment_enabled": True,
    "card_number": "",
    "card_holder": "",
    "card_bank": "",
    "card_sheba": "",
    "card_instructions": "",
    "torobpay_enabled": False,
    "sep_terminal_id": "",
    "sep_environment": "test",
    "torobpay_token": "",
    "torobpay_sheba": "",
    "site_logo": "",
    "shop_name": "فروشگاه نوتیف",
    "shop_desc": "خرید آنلاین گوشی و لوازم جانبی دیجیتال با ضمانت اصالت کالا",
    "shop_phone": "0902748429",
    "shop_email": "",
    "shop_address": "رشت – حمیدیان – خیابان جمهوری – نبش کوچه ایثار – پلاک ۲۳ – طبقه همکف",
    "seo_title": "فروشگاه نوتیف | گوشی و لوازم جانبی با ضمانت اصالت",
    "seo_description": "خرید آنلاین گوشی موبایل، لوازم جانبی و گجت‌های دیجیتال از فروشگاه نوتیف رشت — ارسال سریع به سراسر کشور، ضمانت اصالت کالا و پرداخت در محل.",
    "seo_keywords": "نوتیف,فروشگاه موبایل رشت,خرید گوشی,لوازم جانبی موبایل",
    "google_analytics_id": "",
    "google_tag_manager_id": "",
    "social_instagram": "@notif_shop",
    "social_telegram": "@notif_shop",
    "social_whatsapp": "",
    "free_shipping_min": 2_000_000,
    "default_shipping_cost": 50_000,
    "local_delivery_enabled": True,
    "national_shipping_enabled": True,
    "tipax_enabled": False,
    "tipax_environment": "test",
    "tipax_username": "",
    "tipax_api_key": "",
    "tipax_password": "",
    "tipax_origin_city_id": "",
    "tipax_origin_address": "",
    "tipax_origin_postal_code": "",
    "tipax_sender_name": "",
    "tipax_sender_mobile": "",
    "tipax_weight": 1,
    "tipax_length": 30,
    "tipax_width": 20,
    "tipax_height": 10,
    "tipax_pack_type": 20,
    "tipax_payment_type": 10,
    "tipax_pickup_type": 10,
    "tipax_distribution_type": 10,
    "tipax_service_id": 1,
    "global_discount_percent": 0,
    "global_discount_enabled": False,
    "global_discount_start": "",
    "global_discount_end": "",
    "notif_time_enabled": False,
    "notif_time_title": "نوتیف تایم",
    "notif_time_end": "",
    "site_noindex": False,
    "notifbot_enabled": True,
    "notifbot_bot_name": "فروشندهٔ بی‌نظیر",
    "notifbot_title": "فروشندهٔ بی‌نظیر",
    "notifbot_subtitle": "مشاور خرید و فروشندهٔ هوشمند فروشگاه نوتیف",
    "notifbot_color": "#008B72",
    "notifbot_welcome": "سلام 💜 من «فروشندهٔ بی‌نظیر»م، مشاور خرید فروشگاه نوتیف. هر گوشی یا لوازم جانبی که بخوای، کمکت می‌کنم بهترین گزینه رو با ضمانت اصالت انتخاب کنی — پیشنهاد می‌دم، مقایسه می‌کنم، تا خرید و بعدش هم باهاتم.",
    "notifbot_icon": "bag",
    "notifbot_position": "right",
    "notifbot_offset_x": 22,
    "notifbot_offset_y": 22,
    "notifbot_hide_mobile": False,
    "notifbot_exclude": "",
    "notifbot_tip_enabled": True,
    "notifbot_store_name": "فروشگاه نوتیف",
    "notifbot_address": "رشت – حمیدیان – خیابان جمهوری – نبش کوچه ایثار – پلاک ۲۳ – طبقه همکف",
    "notifbot_phone": "0902748429",
    "notifbot_whatsapp": "",
    "notifbot_map_url": "",
    "notifbot_hours_text": "شنبه تا چهارشنبه ۹ تا ۲۱، پنجشنبه ۹ تا ۱۸",
    "notifbot_extra_rules": "",
    "notifbot_kb_manual": "",
    "notifbot_include_products": True,
    "notifbot_include_blog": True,
    "notifbot_llm_enabled": True,
    "notifbot_api_key": "",
    "notifbot_base_url": "https://api.openai.com/v1",
    "notifbot_model": "gpt-4o-mini",
    "notifbot_temperature": 0.3,
    "notifbot_daily_cap": 1500,
    "notifbot_live_enabled": False,
    "notifbot_tg_token": "",
    "notifbot_tg_admins": "",
    "notifbot_tg_secret": "",
    "notifbot_live_mode": "auto",
    "notifbot_live_auto_min": 20,
    "notifbot_live_offline_msg": "الان ادمین آنلاین نیست؛ پیامت ثبت می‌شه و به‌محض برگشتن همین‌جا جوابت رو می‌گیری. اگه فوریه با فروشگاه تماس بگیر.",
    "notifbot_bale_enabled": False,
    "notifbot_bale_token": "",
    "notifbot_bale_admins": "",
    "notifbot_bale_webhook_secret": "",
    "notifbot_bale_live_enabled": False,
    "notifbot_bale_notify_enabled": False,
    "notifbot_bale_notify_chat": "",
    "notifbot_log_enabled": True,
    "notifbot_log_days": 90,
    "notifbot_rate_per_min": 30,
}


def get_setting(key: str, default=None):
    """مقدار دیتابیس را برمی‌گرداند؛ در صورت نبود/خطا → default (یا مقدار منطقی پیش‌فرض)."""
    from apps.common.models import SiteSetting  # import تأخیری — اجتناب از import گرده‌ای هنگام load پروژه
    try:
        row = SiteSetting.objects.filter(key=key).first()
    except Exception as exc:  # جدول هنوز ساخته نشده (migration) یا DB در دسترس نیست
        logger.debug("site setting %s unavailable: %s", key, exc)
        return DEFAULTS.get(key, default)
    if row is None:
        return DEFAULTS.get(key, default)
    return row.value


def get_str(key: str, default: str = "") -> str:
    value = get_setting(key, DEFAULTS.get(key, default))
    if value is None:
        return default
    return str(value).strip() or default


def get_bool(key: str, default: bool = False) -> bool:
    value = get_setting(key, DEFAULTS.get(key, default))
    if isinstance(value, bool):
        return value
    return str(value).strip().lower() in ("1", "true", "yes", "on")


def get_int(key: str, default: int = 0) -> int:
    try:
        return int(str(get_setting(key, default)).strip())
    except (TypeError, ValueError):
        return default


def env_or_setting(key: str, env_name: str, default: str = "") -> str:
    """اولویت با دیتابیس؛ اگر خالی بود متغیر محیطی."""
    db_value = get_str(key, "")
    if db_value:
        return db_value
    return os.environ.get(env_name, default).strip()


def _today_iso() -> str:
    from django.utils import timezone
    return timezone.localdate().isoformat()


def get_active_global_discount() -> int:
    """درصد تخفیف کلی فعال را برمی‌گرداند؛ اگر غیرفعال/خارج از بازه/نامعتبر → 0."""
    if not get_bool("global_discount_enabled", False):
        return 0
    try:
        pct = int(str(get_setting("global_discount_percent", 0)).strip() or 0)
    except (TypeError, ValueError):
        return 0
    if not (1 <= pct <= 100):
        return 0
    today = _today_iso()
    start = get_str("global_discount_start", "")
    end = get_str("global_discount_end", "")
    if start and today < start:
        return 0
    if end and today > end:
        return 0
    return pct


def notif_time_status() -> dict:
    """وضعیت بخش «نوتیف تایم» برای استورفرانت."""
    enabled = get_bool("notif_time_enabled", False)
    end = get_str("notif_time_end", "")
    title = get_str("notif_time_title", "نوتیف تایم") or "نوتیف تایم"
    active = enabled
    if enabled and end:
        from django.utils import timezone
        from datetime import datetime
        try:
            end_dt = datetime.fromisoformat(end)
            if timezone.is_naive(end_dt):
                end_dt = timezone.make_aware(end_dt)
            active = timezone.now() < end_dt
        except ValueError:
            active = True  # فرمت آزاد — فقط نمایشی
    return {"enabled": enabled, "active": active, "title": title, "end": end}


def effective_sms_driver() -> str:
    driver = env_or_setting("sms_driver", "SMS_DRIVER", "console").lower()
    return driver if driver in ("console", "smsir", "kavenegar") else "console"


def effective_smsir_config() -> dict:
    return {
        "api_key": env_or_setting("smsir_api_key", "SMSIR_API_KEY", ""),
        "line_number": env_or_setting("smsir_line_number", "SMSIR_LINE_NUMBER", ""),
        "template_id": env_or_setting("smsir_template_id", "SMSIR_TEMPLATE_ID", ""),
    }


def public_settings() -> dict:
    data = {key: get_setting(key, DEFAULTS.get(key)) for key in PUBLIC_KEYS}
    # فقط «آیا درگاه سپ پیکربندی شده» افشا می‌شود — نه خودِ ترمینال/محیط
    data["sep_configured"] = bool(get_str("sep_terminal_id", "").strip())
    return data


def admin_settings() -> dict:
    data = {key: get_setting(key, DEFAULTS.get(key)) for key in WRITABLE_KEYS}
    # sms_enabled عملاً = «درایور واقعی پیکربندی شده»
    data["sms_enabled"] = effective_sms_driver() == "smsir" and bool(effective_smsir_config()["api_key"])
    return data


def save_settings(payload: dict) -> dict:
    """فقط کلیدهای WRITABLE_KEYS ذخیره می‌شوند."""
    from apps.common.models import SiteSetting
    from apps.common.exceptions import BusinessRuleError

    saved = []
    try:
        for key, value in payload.items():
            if key not in WRITABLE_KEYS:
                continue
            SiteSetting.objects.update_or_create(key=key, defaults={"value": value})
            saved.append(key)
    except Exception as exc:
        # رایج‌ترین حالت در اجراهای محلی تازه: مایگریشن common اجرا نشده
        logger.exception("save_settings failed: %s", exc)
        raise BusinessRuleError(
            "ذخیره در دیتابیس ناموفق بود — اگر تازه کلون کرده‌اید، «python manage.py migrate common» را اجرا کنید.",
            500,
        )
    return {"saved": saved}
