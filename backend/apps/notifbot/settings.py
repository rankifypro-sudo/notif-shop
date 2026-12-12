"""تنظیمات «فروشندهٔ بی‌نظیر» (نوتیف بات) — خواندن از SiteSetting با پیش‌فرض‌های امن."""
import logging

from apps.common import site_settings

logger = logging.getLogger("notifbot")

# پیش‌فرض‌های اطلاعاتی «فروشندهٔ بی‌نظیر» (فروشگاه نوتیف — رشت)
DEFAULTS = {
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
    # اطلاعات فروشگاه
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
    # هوش مصنوعی (سازگار با OpenAI)
    "notifbot_llm_enabled": True,
    "notifbot_api_key": "",
    "notifbot_base_url": "https://api.openai.com/v1",
    "notifbot_model": "gpt-4o-mini",
    "notifbot_temperature": 0.3,
    "notifbot_daily_cap": 1500,
    # گفتگوی زنده با ادمین (تلگرام و/یا بله)
    "notifbot_live_enabled": False,
    "notifbot_tg_token": "",
    "notifbot_tg_admins": "",
    "notifbot_tg_secret": "",
    "notifbot_bale_live_enabled": False,  # بازوی بله هم پیام‌های سایت را برای ادمین بفرستد
    "notifbot_live_mode": "auto",
    "notifbot_live_auto_min": 20,
    "notifbot_live_offline_msg": "الان ادمین آنلاین نیست؛ پیامت ثبت می‌شه و به‌محض برگشتن همین‌جا جوابت رو می‌گیری. اگه فوریه با فروشگاه تماس بگیر.",
    # بازوی بله (گفت‌وگوی مشتری با ربات در اپ بله + اعلان سفارش)
    "notifbot_bale_enabled": False,       # مشتری در اپ بله با «فروشندهٔ بی‌نظیر» چت کند
    "notifbot_bale_token": "",
    "notifbot_bale_admins": "",
    "notifbot_bale_webhook_secret": "",
    "notifbot_bale_notify_enabled": False,  # اعلان سفارش‌های جدید به بله
    "notifbot_bale_notify_chat": "",
    # گفتگو
    "notifbot_log_enabled": True,
    "notifbot_log_days": 90,
    "notifbot_rate_per_min": 30,
}

SECRET_KEYS = ("notifbot_api_key", "notifbot_tg_token", "notifbot_tg_secret",
               "notifbot_bale_token", "notifbot_bale_webhook_secret")
INTERNAL_KEYS = ("notifbot_live_last_admin",)
WRITABLE_KEYS = tuple(DEFAULTS)

PUBLIC_CONFIG_KEYS = (
    "notifbot_enabled",  # فقط برای فعال/غیرفعال بودن ابزار؛ بقیه جداگانه ساخته می‌شوند
)


def _raw(key: str):
    return site_settings.get_setting(key, DEFAULTS.get(key))


def get_str(key: str, default: str = "") -> str:
    value = _raw(key)
    return str(value).strip() if value is not None else default


def get_bool(key: str, default: bool = False) -> bool:
    value = _raw(key)
    if isinstance(value, bool):
        return value
    return str(value).strip().lower() in ("1", "true", "yes", "on")


def get_int(key: str, default: int = 0) -> int:
    try:
        return int(str(_raw(key)).strip())
    except (TypeError, ValueError):
        return default


def get_float(key: str, default: float = 0.0) -> float:
    try:
        return float(str(_raw(key)).strip())
    except (TypeError, ValueError):
        return default


def opts() -> dict:
    return {key: _raw(key) for key in DEFAULTS}


# --------------------------- گفتگوی زنده (تلگرام و بله) --------------------

def live_enabled() -> bool:
    """گفتگوی زنده فعال است اگر کلید اصلی روشن باشد و حداقل یک کانال مقصد تنظیم شده باشد."""
    if not get_bool("notifbot_live_enabled", False):
        return False
    return bool(live_admin_ids("tg")) or bale_live_enabled()


def bale_live_enabled() -> bool:
    return (get_bool("notifbot_bale_live_enabled", False)
            and bool(get_str("notifbot_bale_token"))
            and bool(live_admin_ids("bale")))


def bale_bot_ready() -> bool:
    return get_bool("notifbot_bale_enabled", False) and bool(get_str("notifbot_bale_token"))


def bale_notify_ready() -> bool:
    return (get_bool("notifbot_bale_notify_enabled", False)
            and bool(get_str("notifbot_bale_notify_chat"))
            and bool(get_str("notifbot_bale_token")))


def live_admin_ids(channel: str = "tg") -> list:
    import re
    if channel == "bale":
        raw = get_str("notifbot_bale_admins")
    else:
        raw = get_str("notifbot_tg_admins")
    ids = []
    for part in re.split(r"[\s,،]+", raw):
        part = (part or "").strip()
        if re.fullmatch(r"-?\d{4,20}", part):
            ids.append(part)
        elif channel == "bale" and re.fullmatch(r"g-[A-Za-z0-9_\-]{3,64}", part):
            ids.append(part)  # شناسهٔ کانال/گروه بله (مثل g-xxxx)
    return ids


def live_is_online() -> bool:
    mode = get_str("notifbot_live_mode", "auto")
    if mode == "online":
        return True
    if mode == "offline":
        return False
    import time
    last = site_settings.get_setting("notifbot_live_last_admin", 0) or 0
    try:
        last = int(last)
    except (TypeError, ValueError):
        last = 0
    return last > 0 and (time.time() - last) < max(1, get_int("notifbot_live_auto_min", 20)) * 60


def live_set_last_admin() -> None:
    import time
    from apps.common.models import SiteSetting
    SiteSetting.objects.update_or_create(key="notifbot_live_last_admin", defaults={"value": int(time.time())})


def live_set_mode(mode: str) -> None:
    if mode not in ("online", "offline", "auto"):
        return
    from apps.common.models import SiteSetting
    SiteSetting.objects.update_or_create(key="notifbot_live_mode", defaults={"value": mode})
