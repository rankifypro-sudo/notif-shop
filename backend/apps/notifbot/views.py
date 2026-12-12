"""Endpointهای عمومی «فروشندهٔ بی‌نظیر» (بدون احراز هویت؛ با محدودیت نرخ)."""
import hmac
import hashlib
import logging
import re
import time

from django.core.cache import cache
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.common.permissions import IsAdminRole

from . import engine, live, llm, kb
from . import settings as ns
from .models import ChatLog

logger = logging.getLogger("notifbot.views")

_SESSION_TTL = 2 * 3600


def _ip(request) -> str:
    xff = request.META.get("HTTP_X_FORWARDED_FOR", "").split(",")[0].strip()
    return xff or request.META.get("REMOTE_ADDR", "local")


def _rate_ok(key: str, limit: int, window: int = 60) -> bool:
    minute = int(time.time() // window)
    ck = f"notifbot_rate_{key}_{minute}"
    added = cache.add(ck, 1, timeout=window + 5)
    if added:
        return True
    try:
        return cache.incr(ck) <= limit
    except ValueError:
        cache.set(ck, 1, timeout=window + 5)
        return True


def rate_ok_ip(request, limit_key: str = "chat", window: int = 60):
    limit = max(5, ns.get_int("notifbot_rate_per_min", 30))
    return _rate_ok(f"{limit_key}_{_ip(request)}", limit, window)


_SID_RE = re.compile(r"^[A-Za-z0-9_\-]{8,64}$")


def load_session(sid: str):
    if not sid or not _SID_RE.match(sid):
        sid = hashlib.md5(f"nb{time.time()}{id(sid)}".encode()).hexdigest()[:20]
        # شناسه را غیرقابل پیش‌بینی کنیم
        import secrets
        sid = secrets.token_hex(10)
    key = f"notifbot_s_{sid}"
    s = cache.get(key)
    if not isinstance(s, dict) or "id" not in s:
        s = {"id": sid, "turns": 0, "history": [], "name": "", "phone": ""}
    return sid, s, key


def public_config() -> dict:
    o = ns.opts()
    phone = re.sub(r"[^\d+]", "", str(o.get("notifbot_phone") or ""))
    wa = re.sub(r"\D", "", str(o.get("notifbot_whatsapp") or ""))
    if wa.startswith("0"):
        wa = "98" + wa[1:]
    return {
        "enabled": ns.get_bool("notifbot_enabled", True),
        "api": "/api/v1/notifbot",
        "title": o.get("notifbot_title") or "نوتیف بات",
        "subtitle": o.get("notifbot_subtitle") or "دستیار هوشمند فروشگاه نوتیف",
        "botName": o.get("notifbot_bot_name") or "نوتیف بات",
        "color": str(o.get("notifbot_color") or "#008B72"),
        "welcome": o.get("notifbot_welcome") or "",
        "icon": str(o.get("notifbot_icon") or "bot"),
        "position": "left" if o.get("notifbot_position") == "left" else "right",
        "offsetX": ns.get_int("notifbot_offset_x", 22),
        "offsetY": ns.get_int("notifbot_offset_y", 22),
        "hideMobile": ns.get_bool("notifbot_hide_mobile", False),
        "exclude": str(o.get("notifbot_exclude") or ""),
        "tip": ns.get_bool("notifbot_tip_enabled", True),
        "phone": phone,
        "whatsapp": wa,
        "live": ns.live_enabled(),
        "liveOnline": ns.live_is_online() if ns.live_enabled() else False,
        "liveOffline": o.get("notifbot_live_offline_msg") or "",
        "userName": "",
    }


@api_view(["GET"])
@permission_classes([AllowAny])
def config(request):
    return Response(public_config())


@api_view(["POST"])
@permission_classes([AllowAny])
def chat(request):
    if not ns.get_bool("notifbot_enabled", True):
        return Response({"error": "نوتیف بات در حال حاضر غیرفعال است."}, status=403)
    if not rate_ok_ip(request, "chat"):
        return Response({"error": "خیلی سریع پیام می‌فرستی، چند لحظه صبر کن 🙏"}, status=429)
    p = request.data if isinstance(request.data, dict) else {}
    message = str(p.get("message") or "")
    message = re.sub(r"<[^>]+>", "", message).strip()[:800]
    if not message:
        return Response({"error": "پیام خالیه"}, status=400)
    sid, session, key = load_session(str(p.get("session_id") or ""))

    t0 = time.time()
    try:
        out, session = engine.respond(message, session)
    except Exception as exc:
        logger.exception("notifbot chat error: %s", exc)
        out = {
            "reply": "ببخشید، یه لحظه ارتباطم قطع شد 🙏 دوباره بپرس یا با فروشگاه تماس بگیر.",
            "quick_replies": [], "sources": [], "card": None,
            "intent": "error", "meta": {"engine": "error"},
        }
    cache.set(key, session, _SESSION_TTL)
    out["session_id"] = sid
    out.setdefault("meta", {})["latency_ms"] = round((time.time() - t0) * 1000)

    engine.log_chat(sid, message, out)
    return Response(out)


@api_view(["POST"])
@permission_classes([AllowAny])
def feedback(request):
    p = request.data if isinstance(request.data, dict) else {}
    rating = "fb_up" if p.get("rating") == "up" else ("fb_down" if p.get("rating") == "down" else "")
    if rating and ns.get_bool("notifbot_log_enabled", True) and _rate_ok(f"fb_{_ip(request)}", 30, 60):
        ChatLog.objects.create(
            session_id=str(p.get("session_id") or "")[:64],
            user_msg="", bot_msg="", intent=rating, engine="",
        )
    return Response({"ok": True})


@api_view(["GET"])
@permission_classes([IsAdminRole])
def health(request):
    st = kb.stats()
    return Response({
        "ok": True,
        "version": "1.1.0",
        "llm": "on" if llm.ready() else "offline",
        "kb_chunks": st["chunks"],
        "kb_posts": st["posts"],
        "live": ns.live_enabled(),
    })


# -------------------- گفتگوی زنده با ادمین (تلگرام) --------------------

@api_view(["POST"])
@permission_classes([AllowAny])
def live_start(request):
    if not ns.live_enabled():
        return Response({"error": "گفتگوی زنده فعال نیست."}, status=403)
    if not _rate_ok(f"lstart_{_ip(request)}", 8, 600):
        return Response({"error": "تعداد درخواست زیاد است؛ کمی بعد دوباره تلاش کنید."}, status=429)
    p = request.data if isinstance(request.data, dict) else {}
    name = str(p.get("name") or "").strip()
    phone = str(p.get("phone") or "").strip()
    if len(name) < 2:
        return Response({"error": "لطفاً نام خود را وارد کنید."}, status=400)
    from .fa import norm_mobile
    if phone and not norm_mobile(phone):
        return Response({"error": "شمارهٔ موبایل معتبر نیست (یا خالی بگذارید)."}, status=400)
    token = live.start(name, phone)
    return Response({"token": token, "online": ns.live_is_online(), "offline_msg": ns.opts().get("notifbot_live_offline_msg") or ""})


@api_view(["POST"])
@permission_classes([AllowAny])
def live_send(request):
    if not ns.live_enabled():
        return Response({"error": "گفتگوی زنده فعال نیست."}, status=403)
    p = request.data if isinstance(request.data, dict) else {}
    token = str(p.get("token") or "")
    if not _rate_ok(f"lsend_{token}_{_ip(request)}", 12, 60):
        return Response({"error": "خیلی سریع پیام می‌فرستی، کمی صبر کن."}, status=429)
    r = live.send(token, p.get("text") or "")
    if r.get("error"):
        code = 401 if r["error"] == "token" else 400
        return Response({"error": r["message"], "code": r["error"]}, status=code)
    return Response(r)


@api_view(["GET"])
@permission_classes([AllowAny])
def live_poll(request):
    if not ns.live_enabled():
        return Response({"messages": [], "online": False, "disabled": True})
    token = request.query_params.get("token", "")
    if not _rate_ok(f"lpoll_{token}_{_ip(request)}", 40, 60):
        return Response({"error": "کند‌تر"}, status=429)
    try:
        since = int(request.query_params.get("since", "0") or 0)
    except ValueError:
        since = 0
    r = live.poll(token, since)
    if r.get("error"):
        return Response({"error": r["message"], "code": "token"}, status=401)
    return Response(r)


@api_view(["POST"])
@permission_classes([AllowAny])
def telegram_webhook(request):
    secret = ns.get_str("notifbot_tg_secret")
    hdr = request.META.get("HTTP_X_TELEGRAM_BOT_API_SECRET_TOKEN", "")
    if not secret or not hmac.compare_digest(hdr, secret):
        return Response({"ok": False}, status=403)
    u = request.data if isinstance(request.data, dict) else {}
    m = u.get("message") if isinstance(u, dict) else None
    if isinstance(m, dict):
        try:
            live.handle_webhook_message(m)
        except Exception as exc:
            # خطا نباید باعث تکرار بی‌پایان ارسال از طرف تلگرام شود
            logger.exception("telegram webhook error: %s", exc)
    return Response({"ok": True})


# -------------------- بازوی بله (گفتگوی مشتری با ربات) --------------------

@api_view(["POST"])
@permission_classes([AllowAny])
def bale_webhook(request, secret: str):
    from . import bale_bridge
    expected = bale_bridge.webhook_secret()
    if not expected or not hmac.compare_digest(secret, expected):
        return Response({"ok": False}, status=403)
    update = request.data if isinstance(request.data, dict) else {}
    try:
        bale_bridge.handle_update(update)
    except Exception as exc:
        # خطا نباید باعث ارسال دوبارهٔ آپدیت از طرف بله شود
        logger.exception("bale webhook error: %s", exc)
    return Response({"ok": True})
