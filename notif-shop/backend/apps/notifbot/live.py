"""گفتگوی زنده: پیام کاربر در سایت → ربات تلگرام ادمین؛ پاسخ ادمین (Reply) → همان چت سایت."""
import json
import logging
import re
import urllib.request
import urllib.error

from django.utils import timezone

from . import settings as ns
from .fa import norm_mobile, trunc
from .models import LiveVisitor, LiveMessage, LiveMap

logger = logging.getLogger("notifbot.live")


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


def _is_error(r) -> bool:
    return isinstance(r, dict) and "error" in r


def say(chat_id: str, text: str, reply_to: int = 0):
    params = {"chat_id": chat_id, "text": text, "disable_web_page_preview": True}
    if reply_to:
        params["reply_to_message_id"] = reply_to
    return tg("sendMessage", params)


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

    first = LiveMessage.objects.filter(visitor=v, direction="user").count() == 1
    head = f"🟣 پیام از فروشگاه نوتیف  #C{v.id}"
    if first and v.name:
        head += f"\n👤 {v.name}" + (f"  📱 {v.phone}" if v.phone else "")
    msg = f"{head}\n\n{text}\n\n↩️ برای پاسخ، روی همین پیام Reply بزنید."
    sent = 0
    for cid in ns.live_admin_ids():
        r = say(cid, msg)
        if not _is_error(r) and isinstance(r, dict) and r.get("message_id"):
            sent += 1
            LiveMap.objects.create(tg_chat=str(cid), tg_msg=int(r["message_id"]), visitor=v)
    return {"id": v.messages.count(), "delivered": sent > 0, "online": ns.live_is_online()}


def poll(token: str, since: int = 0) -> dict:
    v = visitor_by_token(token)
    if v is None:
        return {"error": "token", "message": "نشست معتبر نیست."}
    qs = LiveMessage.objects.filter(visitor=v, direction="admin", id__gt=int(since or 0)).order_by("id")[:30]
    msgs = [{"id": m.id, "text": m.body, "ts": int(m.created_at.timestamp())} for m in qs]
    return {"messages": msgs, "online": ns.live_is_online()}


def handle_webhook_message(m: dict) -> None:
    chat = str(((m.get("chat") or {}).get("id")) or "")
    frm = str(((m.get("from") or {}).get("id")) or "")
    text = str(m.get("text") or "").strip()
    mid = int(m.get("message_id") or 0)
    if not chat:
        return

    if re.fullmatch(r"/(start|id)(@\w+)?", text, re.I):
        say(chat, f"شناسهٔ این گفتگو (Chat ID):\n{chat}" + (f"\nشناسهٔ شما: {frm}" if frm and frm != chat else "")
                  + "\n\nاین عدد را در پنل مدیریت «نوتیف بات ← گفتگوی زنده» در بخش «شناسهٔ ادمین‌ها» وارد کنید.")
        return

    admins = ns.live_admin_ids()
    if chat not in admins and frm not in admins:
        return
    ns.live_set_last_admin()

    if text.startswith("/"):
        low = text.lower()
        if re.match(r"^/online", low):
            ns.live_set_mode("online")
            say(chat, "🟢 وضعیت: آنلاین (در سایت «آنلاین» نمایش داده می‌شود).")
        elif re.match(r"^/offline", low):
            ns.live_set_mode("offline")
            say(chat, "⚪️ وضعیت: آفلاین.")
        elif re.match(r"^/auto", low):
            ns.live_set_mode("auto")
            say(chat, "🔄 وضعیت: خودکار (با هر پاسخ شما آنلاین می‌شود).")
        elif re.match(r"^/status", low):
            say(chat, f"حالت: {ns.get_str('notifbot_live_mode', 'auto')} • اکنون: {'آنلاین' if ns.live_is_online() else 'آفلاین'}")
        elif (mm := re.match(r"^/r(?:@\w+)?\s+#?C?(\d+)\s+(.+)$", text, re.S)):
            admin_reply(int(mm.group(1)), mm.group(2), chat, mid)
        else:
            say(chat, "دستورها:\n/online  /offline  /auto  /status\n/r C12 متن پاسخ\nیا روی پیام بازدیدکننده Reply بزنید.")
        return

    if not text:
        say(chat, "فعلاً فقط پیام متنی پشتیبانی می‌شود.", mid)
        return

    reply_to = int(((m.get("reply_to_message") or {}).get("message_id")) or 0)
    if not reply_to:
        say(chat, "برای پاسخ به یک بازدیدکننده، روی پیام او Reply بزنید (یا /r C12 متن).", mid)
        return
    row = LiveMap.objects.filter(tg_chat=chat, tg_msg=reply_to).first()
    if row is None:
        say(chat, "این پیام به هیچ بازدیدکننده‌ای وصل نیست. روی پیامِ «🟣 پیام از فروشگاه نوتیف» Reply بزنید.", mid)
        return
    admin_reply(row.visitor_id, text, chat, mid)


def admin_reply(visitor_id: int, text: str, chat: str, reply_to: int) -> None:
    v = LiveVisitor.objects.filter(id=visitor_id).first()
    if v is None:
        say(chat, "بازدیدکننده‌ای با این شناسه پیدا نشد.", reply_to)
        return
    text = trunc(re.sub(r"<[^>]+>", "", text).strip(), 1500)
    if not text:
        say(chat, "پیام خالی است.", reply_to)
        return
    LiveMessage.objects.create(visitor=v, direction="admin", body=text)
    say(chat, f"✅ برای #C{visitor_id} ارسال شد.", reply_to)


def purge(days: int = 90) -> None:
    from datetime import timedelta
    from django.utils import timezone as tz
    cut = tz.now() - timedelta(days=max(7, int(days)))
    LiveMessage.objects.filter(created_at__lt=cut).delete()
    LiveVisitor.objects.filter(last_at__lt=cut).delete()
