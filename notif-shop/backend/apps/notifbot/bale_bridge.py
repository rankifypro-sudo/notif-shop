"""
پل بازوی بله برای مشتریان — مشتری در اپلیکیشن بله با «فروشندهٔ بی‌نظیر» گفتگو می‌کند.

مسیر وبهوک (بدون secret_token در API بله؛ فقط با رمز مسیر محافظت می‌شود):
    POST /api/v1/notifbot/bale/<secret>

رفتار:
- پیام ادمین‌ها (شناسهٔ تنظیمشده در «شناسهٔ ادمین‌ها») → جریان گفتگوی زنده سایت (live.py)
- بقیهٔ پیام‌ها از «فروشندهٔ بی‌نظیر» پاسخ می‌گیرند (همان موتور سایت)
- چیپ‌های انتخاب سریع → دکمه‌های inline (متنی → callback_data همان برچسب، لینک‌دار → url)
"""
import logging
import re
import secrets

from django.core.cache import cache

from apps.common.bale import bale_api, bale_answer_callback, is_error

from . import engine, live
from . import settings as ns
from .fa import trunc
from .models import ChatLog

logger = logging.getLogger("notifbot.bale")

_CACHE_KEY = "notifbot_bs_{}"
_SESSION_TTL = 2 * 3600
_MAX_BUTTONS = 8


def _site_origin() -> str:
    import os
    return (os.environ.get("SITE_URL") or os.environ.get("FRONTEND_URL") or "https://notif-shop.ir").rstrip("/")


def abs_url(url: str) -> str:
    """لینک‌های نسبی سایت را مطلق می‌کند (دکمه‌های بله فقط URL مطلق قبول می‌کنند)."""
    url = (url or "").strip()
    if url.startswith("/"):
        return _site_origin() + url
    return url


def webhook_secret() -> str:
    return ns.get_str("notifbot_bale_webhook_secret")


def ensure_webhook_secret() -> str:
    secret = webhook_secret()
    if not secret:
        secret = secrets.token_urlsafe(18)
        from apps.common.models import SiteSetting
        SiteSetting.objects.update_or_create(key="notifbot_bale_webhook_secret", defaults={"value": secret})
    return secret


# ------------------------------- نشست‌ها ----------------------------------

def load_session(chat_id: str) -> dict:
    key = _CACHE_KEY.format(chat_id)
    s = cache.get(key)
    if not isinstance(s, dict) or "id" not in s:
        s = {"id": f"bale:{chat_id}", "turns": 0, "history": [], "name": "", "phone": "", "last_q": ""}
    return s


def save_session(chat_id: str, session: dict) -> None:
    cache.set(_CACHE_KEY.format(chat_id), session, _SESSION_TTL)


# ----------------------------- کیبوردها -----------------------------------

def _button_for(chip):
    if isinstance(chip, dict):
        label = str(chip.get("label") or "").strip()[:60] or "باز کردن"
        url = str(chip.get("url") or "").strip()
        if url:
            return {"text": label, "url": abs_url(url)}
        return {"text": label, "callback_data": label[:64]}
    label = str(chip).strip()[:60]
    if not label:
        return None
    return {"text": label, "callback_data": label[:64]}


def build_inline_keyboard(chips: list):
    buttons = []
    for chip in chips or []:
        btn = _button_for(chip)
        if btn:
            buttons.append(btn)
        if len(buttons) >= _MAX_BUTTONS:
            break
    rows = [buttons[i:i + 2] for i in range(0, len(buttons), 2)]
    return {"inline_keyboard": rows} if rows else None


def send_payload(chat_id: str, out: dict, reply_to: int = 0) -> None:
    text = str(out.get("reply") or "").strip() or "…"
    text = trunc(re.sub(r"\n{3,}", "\n\n", text), 3900)
    sources = out.get("sources") or []
    if sources:
        lines = ["", "🔗 بیشتر بخوانید:"]
        for s in sources[:3]:
            title = str(s.get("title") or "").strip()
            url = str(s.get("url") or "").strip()
            if url:
                lines.append(f"• {title}: {abs_url(url)}")
        src = "\n".join(lines)
        text = trunc(text + "\n\n" + src, 3900)
    keyboard = build_inline_keyboard(out.get("quick_replies"))
    params = {"chat_id": str(chat_id), "text": text, "disable_web_page_preview": True}
    if keyboard:
        params["reply_markup"] = keyboard
    if reply_to:
        params["reply_to_message_id"] = int(reply_to)
    r = bale_api("sendMessage", params)
    if is_error(r):
        logger.error("ارسال پاسخ به بله ناموفق بود: %s", r.get("message"))


def welcome(chat_id: str) -> None:
    name = ns.get_str("notifbot_bot_name", "فروشندهٔ بی‌نظیر")
    store = ns.get_str("notifbot_store_name", "فروشگاه نوتیف")
    greeting = (
        f"سلام 💜 به بازوی {store} خوش اومدی!\n"
        f"من «{name}» هستم؛ مشاور خریدت‌ام: هر چیزی که بخوای (گوشی، هندزفری، قاب، پاوربانک و…) با ضمانت اصالت پیشنهادی بهت می‌دم.\n"
        "کافیه بگی چی می‌خوای یا بودجه‌ات چقدره — یا یکی از گزینه‌های زیر رو بزن:"
    )
    keyboard = build_inline_keyboard(["🛍 چی بخرم؟", "💬 مشاوره خرید", "📍 آدرس و تماس"])
    r = bale_api("sendMessage", {"chat_id": str(chat_id), "text": greeting,
                                 "reply_markup": keyboard, "disable_web_page_preview": True})
    if is_error(r):
        logger.error("ارسال خوش‌آمد بله ناموفق بود: %s", r.get("message"))


# ------------------------------- هندلرها -----------------------------------

def handle_update(update: dict) -> None:
    if not isinstance(update, dict):
        return

    # ۱) دکمه‌های inline — متن دکمه را دوباره به موتور می‌دهیم
    cq = update.get("callback_query")
    if isinstance(cq, dict):
        bale_answer_callback(str(cq.get("id") or ""))
        data = str(cq.get("data") or "").strip()
        chat = str(((cq.get("message") or {}).get("chat") or {}).get("id") or (cq.get("from") or {}).get("id") or "")
        if chat and data:
            respond_as_bot(chat, data, reply_to=0)
        return

    m = update.get("message") or update.get("edited_message")
    if not isinstance(m, dict):
        return
    chat = str(((m.get("chat") or {}).get("id")) or "")
    if not chat:
        return

    # ۲) مشتری عادی /start یا /help می‌زند → خوش‌آمد مشتری (نه راهنمای ادمین)
    #    (کشف Chat ID برای ادمین‌ها همیشه با دستور /id انجام می‌شود)
    text_pre = str(m.get("text") or "").strip()
    frm_pre = str(((m.get("from") or {}).get("id")) or "")
    if re.fullmatch(r"/(start|help)(@\w+)?", text_pre, re.I) and not live.is_admin(live.CHANNEL_BALE, chat, frm_pre):
        if ns.bale_bot_ready():
            welcome(chat)
        return

    # ۳) پیام ادمین‌ها — پاسخ به گفتگوی زندهٔ سایت / دستورات
    if live.handle_admin_message(m, live.CHANNEL_BALE):
        return

    # ۴) ربات خاموش است — به مشتری پاسخ نده (ادمین‌ها پیام گرفتند)
    if not ns.bale_bot_ready():
        return

    text = str(m.get("text") or "").strip()
    mid = int(m.get("message_id") or 0)
    if re.fullmatch(r"/start(@\w+)?", text, re.I):
        welcome(chat)
        return
    if re.fullmatch(r"/help(@\w+)?", text, re.I):
        welcome(chat)
        return
    if not text:
        return
    respond_as_bot(chat, re.sub(r"<[^>]+>", "", text)[:800], reply_to=mid)


def respond_as_bot(chat_id: str, text: str, reply_to: int = 0) -> None:
    session = load_session(chat_id)
    try:
        out, session = engine.respond(text, session)
    except Exception as exc:
        logger.exception("bale bot engine error: %s", exc)
        out = {
            "reply": "ببخشید، یه لحظه ارتباطم قطع شد 🙏 دوباره بپرس یا با فروشگاه تماس بگیر.",
            "quick_replies": [], "sources": [], "card": None,
            "intent": "error", "meta": {"engine": "error"},
        }
    save_session(chat_id, session)
    send_payload(chat_id, out, reply_to=reply_to)
    _log(chat_id, text, out)


def _log(chat_id: str, user: str, out: dict) -> None:
    if not ns.get_bool("notifbot_log_enabled", True):
        return
    try:
        from .fa import mask_phones
        ChatLog.objects.create(
            session_id=f"bale:{str(chat_id)[:58]}",
            user_msg=trunc(mask_phones(user), 600),
            bot_msg=trunc(mask_phones(out.get("reply", "")), 900),
            intent=str(out.get("intent", ""))[:32],
            engine=str((out.get("meta") or {}).get("engine", ""))[:12] or "bale",
        )
    except Exception as exc:
        logger.warning("bale log failed: %s", exc)
