"""
گفتگوی زنده: پیام کاربر در سایت → ادمین در تلگرام و/یا بله؛ پاسخ ادمین (Reply به پیام ربات) → همان چت سایت.
همچنین ادمین‌ها می‌توانند از هر دو پیام‌رسان وضعیت آنلاین/آفلاین را کنترل کنند.
"""
import json
import logging
import re
import urllib.request
import urllib.error

from django.utils import timezone

from apps.common.bale import bale_api, is_error as bale_is_error

from . import settings as ns
from .fa import norm_mobile, trunc
from .models import LiveVisitor, LiveMessage, LiveMap

logger = logging.getLogger("notifbot.live")

CHANNEL_TG = "tg"
CHANNEL_BALE = "bale"
CHANNELS = (CHANNEL_TG, CHANNEL_BALE)


# --------------------------- ارسال پیام به کانال‌ها -------------------------

def tg(method: str, params: dict):
    token = ns.get_str("notifbot_tg_token")
    if not token:
        return {"error": "no_token", "message": "توکن ربات تلگرام وارد نشده است."}
    body = json.dumps(params, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        f"https://api.telegram.org/bot{token}/{method}",
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = ""
        try:
            detail = exc.read().decode("utf-8")[:200]
        except Exception:
            pass
        return {"error": "tg", "message": f"HTTP {exc.code}: {detail}"}
    except Exception as exc:
        return {"error": "net", "message": f"اتصال سرور به تلگرام برقرار نشد: {exc}"}
    if not isinstance(data, dict) or not data.get("ok"):
        return {"error": "tg", "message": str((data or {}).get("description") or "پاسخ نامعتبر از تلگرام")}
    return data.get("result")


def channel_api(channel: str, method: str, params: dict):
    if channel == CHANNEL_BALE:
        r = bale_api(method, params)
        return r
    return tg(method, params)


def _is_error(r) -> bool:
    return bale_is_error(r) if isinstance(r, dict) else False


def say(channel: str, chat_id: str, text: str, reply_to: int = 0):
    params = {"chat_id": str(chat_id), "text": text, "disable_web_page_preview": True}
    if reply_to:
        params["reply_to_message_id"] = int(reply_to)
    return channel_api(channel, "sendMessage", params)


def channels() -> list:
    """کانال‌های فعال برای رساندن پیام سایت به ادمین."""
    if not ns.get_bool("notifbot_live_enabled", False):
        return []
    out = []
    if ns.get_str("notifbot_tg_token") and ns.live_admin_ids(CHANNEL_TG):
        out.append(CHANNEL_TG)
    if ns.bale_live_enabled():
        out.append(CHANNEL_BALE)
    return out


def is_admin(channel: str, chat: str, frm: str) -> bool:
    admins = ns.live_admin_ids(channel)
    return str(chat) in admins or (frm and str(frm) in admins)


# --------------------------- وب‌هوک تلگرام --------------------------------

def set_webhook(webhook_url: str):
    """ثبت وبهوک تلگرام با secret تصادفی (در صورت نبود) — خروجی: پیام نتیجه."""
    import secrets
    secret = ns.get_str("notifbot_tg_secret")
    if not secret:
        secret = secrets.token_urlsafe(30)
        from apps.common.models import SiteSetting
        SiteSetting.objects.update_or_create(key="notifbot_tg_secret", defaults={"value": secret})
    me = tg("getMe", {})
    if _is_error(me):
        return {"ok": False, "error": me["message"]}
    r = tg("setWebhook", {
        "url": webhook_url,
        "secret_token": secret,
        "allowed_updates": ["message"],
        "drop_pending_updates": True,
    })
    if _is_error(r):
        return {"ok": False, "error": r["message"]}
    return {"ok": True, "username": me.get("username", "ok") if isinstance(me, dict) else "ok"}


def visitor_by_token(token: str):
    if not token or not re.fullmatch(r"[a-f0-9]{32}", str(token)):
        return None
    return LiveVisitor.objects.filter(token=token).first()


def start(name: str, phone: str):
    import secrets as _secrets
    token = _secrets.token_hex(16)
    LiveVisitor.objects.create(
        token=token,
        name=trunc(str(name or "").strip(), 60),
        phone=norm_mobile(str(phone or "")),
        last_at=timezone.now(),
    )
    return token


def send(token: str, text: str) -> dict:
    v = visitor_by_token(token)
    if v is None:
        return {"error": "token", "message": "نشست گفتگو معتبر نیست؛ صفحه را تازه کنید."}
    text = trunc(re.sub(r"\s+", " ", str(text or "")).strip(), 1000)
    text = re.sub(r"<[^>]+>", "", text)
    if not text:
        return {"error": "empty", "message": "پیام خالی است."}
    LiveMessage.objects.create(visitor=v, direction="user", body=text)
    v.last_at = timezone.now()
    v.save(update_fields=["last_at"])

    active = channels()
    first = LiveMessage.objects.filter(visitor=v, direction="user").count() == 1
    head = f"🟣 پیام از فروشگاه نوتیف  #C{v.id}"
    if first and v.name:
        head += f"\n👤 {v.name}" + (f"  📱 {v.phone}" if v.phone else "")
    msg = f"{head}\n\n{text}\n\n↩️ برای پاسخ، روی همین پیام Reply بزنید."
    delivered = 0
    for ch in active:
        for cid in ns.live_admin_ids(ch):
            r = say(ch, cid, msg)
            msg_id = 0
            if not _is_error(r) and isinstance(r, dict):
                msg_id = int(r.get("message_id") or 0)
            if msg_id:
                delivered += 1
                LiveMap.objects.create(channel=ch, tg_chat=str(cid), tg_msg=msg_id, visitor=v)
    return {"id": v.messages.count(), "delivered": delivered > 0, "online": ns.live_is_online()}


def poll(token: str, since: int = 0) -> dict:
    v = visitor_by_token(token)
    if v is None:
        return {"error": "token", "message": "نشست معتبر نیست."}
    qs = LiveMessage.objects.filter(visitor=v, direction="admin", id__gt=int(since or 0)).order_by("id")[:30]
    msgs = [{"id": m.id, "text": m.body, "ts": int(m.created_at.timestamp())} for m in qs]
    return {"messages": msgs, "online": ns.live_is_online()}


# --------------------------- پیام‌های ادمین (هر دو پیام‌رسان) ---------------

def handle_admin_message(m: dict, channel: str) -> bool:
    """
    پردازش پیام ادمین از تلگرام/بله؛ اگر پیام برای ادمین بود و پردازش شد True می‌دهد.
    (اگر False برگردد، فرستنده ادمین نبوده یا پیام متنی نبوده — برای بازوی بله
     سپس سراغ گفتگوی مشتری با ربات می‌رویم.)
    """
    chat = str(((m.get("chat") or {}).get("id")) or "")
    frm = str(((m.get("from") or {}).get("id")) or "")
    text = str(m.get("text") or "").strip()
    mid = int(m.get("message_id") or 0)
    if not chat:
        return False

    # اولویت: دستور شناسه باید برای همه (حتی غیر ادمین‌ها) کار کند تا بتوان Chat ID را کشف کرد
    if re.fullmatch(r"/(start|id)(@\w+)?", text, re.I):
        say(channel, chat,
            f"شناسهٔ این گفتگو (Chat ID):\n{chat}"
            + (f"\nشناسهٔ شما: {frm}" if frm and frm != chat else "")
            + f"\n\nاین عدد را در پنل مدیریت «فروشندهٔ بی‌نظیر ← گفتگوی زنده ({'تلگرام' if channel == CHANNEL_TG else 'بله'})» در بخش «شناسهٔ ادمین‌ها» وارد کنید.",
            mid)
        return True

    if not is_admin(channel, chat, frm):
        return False
    ns.live_set_last_admin()

    if text.startswith("/"):
        low = text.lower()
        if re.match(r"^/online", low):
            ns.live_set_mode("online")
            say(channel, chat, "🟢 وضعیت: آنلاین (در سایت «آنلاین» نمایش داده می‌شود).", mid)
        elif re.match(r"^/offline", low):
            ns.live_set_mode("offline")
            say(channel, chat, "⚪️ وضعیت: آفلاین.", mid)
        elif re.match(r"^/auto", low):
            ns.live_set_mode("auto")
            say(channel, chat, "🔄 وضعیت: خودکار (با هر پاسخ شما آنلاین می‌شود).", mid)
        elif re.match(r"^/status", low):
            say(channel, chat, f"حالت: {ns.get_str('notifbot_live_mode', 'auto')} • اکنون: {'آنلاین' if ns.live_is_online() else 'آفلاین'}", mid)
        elif (mm := re.match(r"^/r(?:@\w+)?\s+#?C?(\d+)\s+(.+)$", text, re.S)):
            admin_reply(int(mm.group(1)), mm.group(2), channel, chat, mid)
        else:
            say(channel, chat, "دستورها:\n/online  /offline  /auto  /status\n/r C12 متن پاسخ\nیا روی پیام بازدیدکننده Reply بزنید.", mid)
        return True

    if not text:
        say(channel, chat, "فعلاً فقط پیام متنی پشتیبانی می‌شود.", mid)
        return True

    reply_to = int(((m.get("reply_to_message") or {}).get("message_id")) or 0)
    if not reply_to:
        say(channel, chat, "برای پاسخ به یک بازدیدکننده، روی پیام او Reply بزنید (یا /r C12 متن).", mid)
        return True
    row = LiveMap.objects.filter(channel=channel, tg_chat=chat, tg_msg=reply_to).first()
    if row is None:
        say(channel, chat, "این پیام به هیچ بازدیدکننده‌ای وصل نیست. روی پیامِ «🟣 پیام از فروشگاه نوتیف» Reply بزنید.", mid)
        return True
    admin_reply(row.visitor_id, text, channel, chat, mid)
    return True


def handle_webhook_message(m: dict, channel: str = CHANNEL_TG) -> None:
    handle_admin_message(m, channel)


def admin_reply(visitor_id: int, text: str, channel: str, chat: str, reply_to: int) -> None:
    v = LiveVisitor.objects.filter(id=visitor_id).first()
    if v is None:
        say(channel, chat, "بازدیدکننده‌ای با این شناسه پیدا نشد.", reply_to)
        return
    text = trunc(re.sub(r"<[^>]+>", "", text).strip(), 1500)
    if not text:
        say(channel, chat, "پیام خالی است.", reply_to)
        return
    LiveMessage.objects.create(visitor=v, direction="admin", body=text)
    say(channel, chat, f"✅ برای #C{visitor_id} ارسال شد.", reply_to)


def purge(days: int = 90) -> None:
    from datetime import timedelta
    from django.utils import timezone as tz
    cut = tz.now() - timedelta(days=max(7, int(days)))
    LiveMessage.objects.filter(created_at__lt=cut).delete()
    LiveVisitor.objects.filter(last_at__lt=cut).delete()
