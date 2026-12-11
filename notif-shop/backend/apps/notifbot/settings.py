"""تنظیمات نوتیف بات — خواندن از SiteSetting (با پیش‌فرض‌های امن)."""
import json
import logging

from apps.common import site_settings

logger = logging.getLogger("notifbot")

# پیش‌فرض‌های اطلاعاتی نوتیف بات (اطلاعات فروشگاه نوتیف — رشت)
DEFAULTS = {
    "notifbot_enabled": True,
    "notifbot_bot_name": "نوتیف بات",
    "notifbot_title": "نوتیف بات",
    "notifbot_subtitle": "دستیار هوشمند فروشگاه نوتیف",
    "notifbot_color": "#008B72",
    "notifbot_welcome": "سلام 💜 من «نوتیف بات» هستم، دستیار هوشمند فروشگاه نوتیف. می‌تونم دربارهٔ محصولات، لوازم جانبی و مقالات سایت راهنماییت کنم، وقت خالی نشونت بدم و برات نوبت ثبت کنم.",
    "notifbot_icon": "bot",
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
    # گفتگوی زنده با ادمین (تلگرام)
    "notifbot_live_enabled": False,
    "notifbot_tg_token": "",
    "notifbot_tg_admins": "",
    "notifbot_tg_secret": "",
    "notifbot_live_mode": "auto",
    "notifbot_live_auto_min": 20,
    "notifbot_live_offline_msg": "الان ادمین آنلاین نیست؛ پیامت ثبت می‌شه و به‌محض برگشتن همین‌جا جوابت رو می‌گیری. اگه فوریه با فروشگاه تماس بگیر.",
    # گفتگو
    "notifbot_log_enabled": True,
    "notifbot_log_days": 90,
    "notifbot_rate_per_min": 30,
}

SECRET_KEYS = ("notifbot_api_key", "notifbot_tg_token", "notifbot_tg_secret")
INTERNAL_KEYS = ("notifbot_live_last_admin",)
WRITABLE_KEYS = tuple(DEFAULTS) + ("notifbot_booking",)

BOOKING_DEFAULTS = {
    "enabled": True,
    "saved": 1,
    "mode": "builtin",
    "slot_minutes": 30,
    "capacity": 1,
    "min_lead": 120,
    "max_days": 30,
    "max_active": 2,
    "days": {
        "6": {"on": 1, "from": "09:00", "to": "21:00", "bfrom": "13:00", "bto": "15:00"},
        "0": {"on": 1, "from": "09:00", "to": "21:00", "bfrom": "13:00", "bto": "15:00"},
        "1": {"on": 1, "from": "09:00", "to": "21:00", "bfrom": "13:00", "bto": "15:00"},
        "2": {"on": 1, "from": "09:00", "to": "21:00", "bfrom": "13:00", "bto": "15:00"},
        "3": {"on": 1, "from": "09:00", "to": "21:00", "bfrom": "13:00", "bto": "15:00"},
        "4": {"on": 1, "from": "09:00", "to": "18:00", "bfrom": "", "bto": ""},
        "5": {"on": 0, "from": "09:00", "to": "13:00", "bfrom": "", "bto": ""},
    },
    "holidays": "",
    "services": "مشاوره و راهنمای خرید\nثبت و پیگیری سفارش\nتعمیر و تعویض صفحه\nتعویض باتری\nتعمیر و سرویس گوشی\nگارانتی و اصالت کالا",
    "notify_email": "",
    "webhook_url": "",
}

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


def booking_cfg() -> dict:
    """پیکربندی نوبت‌دهی (builtin) — ترکیب پیش‌فرض‌ها با مقدار ذخیره‌شده."""
    saved = _raw("notifbot_booking")
    if not isinstance(saved, dict):
        # سازگاری با مقدار متنی JSON
        if isinstance(saved, str):
            try:
                saved = json.loads(saved)
            except ValueError:
                saved = {}
        else:
            saved = {}
    cfg = dict(BOOKING_DEFAULTS)
    for k, v in saved.items():
        if k == "days" and isinstance(v, dict):
            days = {str(d): dict(BOOKING_DEFAULTS["days"][str(d)]) for d in BOOKING_DEFAULTS["days"]}
            for d, row in v.items():
                if str(d) in days and isinstance(row, dict):
                    days[str(d)].update({kk: row[kk] for kk in ("on", "from", "to", "bfrom", "bto") if kk in row})
            cfg["days"] = days
        elif k in cfg:
            cfg[k] = v
    return cfg


def save_booking_cfg(payload: dict) -> dict:
    """اعتبارسنجی و ذخیره پیکربندی نوبت‌دهی."""
    from apps.common.models import SiteSetting

    base = booking_cfg()
    out = dict(base)
    out["saved"] = 1
    out["enabled"] = bool(payload.get("enabled", base["enabled"]))
    out["mode"] = "external" if payload.get("mode") == "external" else "builtin"
    try:
        sm = int(payload.get("slot_minutes", base["slot_minutes"]))
    except (TypeError, ValueError):
        sm = 30
    out["slot_minutes"] = sm if sm in (10, 15, 20, 30, 40, 45, 60, 90) else 30
    for key, default in (("capacity", 1), ("min_lead", 120), ("max_days", 30), ("max_active", 2), ("live_auto_min", 20)):
        try:
            out[key] = int(payload[key]) if key in payload else out.get(key, default)
        except (TypeError, ValueError):
            pass
    out["capacity"] = max(1, min(10, int(out["capacity"])))
    out["min_lead"] = max(0, min(10080, int(out["min_lead"])))
    out["max_days"] = max(1, min(120, int(out["max_days"])))
    out["max_active"] = max(1, min(10, int(out["max_active"])))

    days_in = payload.get("days") if isinstance(payload.get("days"), dict) else {}
    days = {}
    for i in range(7):
        src = days_in.get(str(i)) if isinstance(days_in.get(str(i)), dict) else {}
        dflt = BOOKING_DEFAULTS["days"][str(i)]
        days[str(i)] = {
            "on": bool(src.get("on", dflt["on"])),
            "from": _clean_time(src.get("from"), dflt["from"]),
            "to": _clean_time(src.get("to"), dflt["to"]),
            "bfrom": _clean_time(src.get("bfrom"), ""),
            "bto": _clean_time(src.get("bto"), ""),
        }
    out["days"] = days
    out["holidays"] = str(payload.get("holidays", base["holidays"]) or "")
    out["services"] = str(payload.get("services", base["services"]) or "")
    email = str(payload.get("notify_email", base["notify_email"]) or "").strip()
    if email and "@" not in email:
        email = base["notify_email"]
    out["notify_email"] = email
    webhook = str(payload.get("webhook_url", base["webhook_url"]) or "").strip()
    if webhook and not webhook.startswith(("https://", "http://")):
        webhook = ""
    out["webhook_url"] = webhook
    SiteSetting.objects.update_or_create(key="notifbot_booking", defaults={"value": out})
    return out


def _clean_time(v, fallback):
    import re
    from .fa import digits_to_en
    v = digits_to_en(str(v or "").strip())
    m = re.fullmatch(r"([01]?\d|2[0-3]):([0-5]\d)", v)
    if m:
        return f"{int(m.group(1)):02d}:{m.group(2)}"
    return fallback


def booking_services() -> list:
    cfg = booking_cfg()
    out = []
    for line in str(cfg.get("services") or "").splitlines():
        name = line.split("|", 1)[0].strip()
        if name:
            out.append(name)
    if not out:
        out = ["مشاوره و راهنمای خرید", "ثبت و پیگیری سفارش"]
    # یکتاسازی با حفظ ترتیب
    seen, res = set(), []
    for s in out:
        if s not in seen:
            seen.add(s)
            res.append(s)
    return res[:30]


def booking_configured() -> bool:
    cfg = booking_cfg()
    return bool(cfg.get("enabled")) and (bool(cfg.get("saved")) or cfg.get("mode") == "external")


def live_enabled() -> bool:
    return get_bool("notifbot_live_enabled", False) and bool(get_str("notifbot_tg_token")) and bool(live_admin_ids())


def live_admin_ids() -> list:
    import re
    ids = []
    for part in re.split(r"[\s,،]+", get_str("notifbot_tg_admins")):
        if re.fullmatch(r"-?\d{4,20}", part or ""):
            ids.append(part)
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
