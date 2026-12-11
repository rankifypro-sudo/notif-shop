"""Endpointهای مدیریتی «فروشندهٔ بی‌نظیر» (فقط ادمین)."""
import logging
from datetime import timedelta

from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from apps.common.permissions import IsAdminRole

from . import kb, llm
from . import settings as ns
from .models import Lead, ChatLog

logger = logging.getLogger("notifbot.admin")


@api_view(["GET"])
@permission_classes([IsAdminRole])
def stats(request):
    st = kb.stats()
    st.update({
        "llm_ready": llm.ready(),
        "bale_bot": ns.bale_bot_ready(),
        "bale_live": ns.bale_live_enabled(),
        "bale_notify": ns.bale_notify_ready(),
        "live_enabled": ns.live_enabled(),
        "live_online": ns.live_is_online() if ns.live_enabled() else False,
        "leads_new": Lead.objects.filter(status="new").count(),
        "chats_24h": ChatLog.objects.filter(created_at__gte=timezone.now() - timedelta(hours=24)).count(),
    })
    return Response(st)


@api_view(["POST"])
@permission_classes([IsAdminRole])
def resync(request):
    result = kb.sync_all()
    return Response({"message": "همگام‌سازی کامل شد.", **result})


@api_view(["GET"])
@permission_classes([IsAdminRole])
def items(request):
    return Response({"items": kb.list_items(300)})


@api_view(["GET"])
@permission_classes([IsAdminRole])
def leads_list(request):
    rows = Lead.objects.order_by("-created_at")[:300]
    return Response({"leads": [
        {"id": l.id, "name": l.name, "phone": l.phone, "note": l.note or "",
         "status": l.status, "created_at": l.created_at.isoformat()} for l in rows
    ]})


@api_view(["POST"])
@permission_classes([IsAdminRole])
def lead_done(request, lead_id: int):
    Lead.objects.filter(id=lead_id).update(status="done")
    return Response({"ok": True})


@api_view(["POST"])
@permission_classes([IsAdminRole])
def llm_test(request):
    ok = llm.test_connection()
    from apps.common.models import SiteSetting
    last_error = None
    if not ok:
        row = SiteSetting.objects.filter(key="notifbot_last_error").first()
        last_error = row.value if row else None
    return Response({"ok": ok, "error": last_error})


@api_view(["POST"])
@permission_classes([IsAdminRole])
def tg_set_webhook(request):
    p = request.data if isinstance(request.data, dict) else {}
    url = str(p.get("url") or "").strip()
    if not url:
        url = request.build_absolute_uri("/api/v1/notifbot/tg")
    from . import live
    r = live.set_webhook(url)
    return Response(r, status=200 if r.get("ok") else 400)


@api_view(["GET"])
@permission_classes([IsAdminRole])
def chat_logs(request):
    try:
        limit = min(200, int(request.query_params.get("limit", "50") or 50))
    except ValueError:
        limit = 50
    rows = ChatLog.objects.order_by("-created_at")[:limit]
    return Response({"logs": [
        {"id": l.id, "session_id": l.session_id, "user_msg": l.user_msg, "bot_msg": l.bot_msg,
         "intent": l.intent, "engine": l.engine, "created_at": l.created_at.isoformat()} for l in rows
    ]})


@api_view(["POST"])
@permission_classes([IsAdminRole])
def bale_set_webhook(request):
    """ثبت وبهوک بله روی https://<host>/api/v1/notifbot/bale/<secret> — secret در صورت نبود ساخته می‌شود."""
    from . import bale_bridge
    from apps.common.bale import bale_set_webhook as _set, bale_webhook_info
    p = request.data if isinstance(request.data, dict) else {}
    url = str(p.get("url") or "").strip()
    secret = bale_bridge.ensure_webhook_secret()
    if not url:
        url = request.build_absolute_uri(f"/api/v1/notifbot/bale/{secret}")
    if not url.lower().startswith("https://"):
        return Response({"ok": False, "error": "آدرس وبهوک باید با https شروع شود (بله فقط HTTPS با پورت 443/88 را قبول می‌کند)."}, status=400)
    r = _set(url)
    return Response(r, status=200 if r.get("ok") else 400)


@api_view(["GET"])
@permission_classes([IsAdminRole])
def bale_test(request):
    """بررسی توکن و وضعیت وبهوک بازوی بله."""
    from apps.common.bale import bale_api, bale_webhook_info, is_error
    token_set = bool(ns.get_str("notifbot_bale_token"))
    if not token_set:
        return Response({"ok": False, "error": "توکن بازوی بله وارد نشده است.", "token_set": False})
    me = bale_api("getMe", {})
    if is_error(me):
        return Response({"ok": False, "error": me.get("message"), "token_set": True})
    info = bale_webhook_info()
    return Response({
        "ok": True,
        "token_set": True,
        "username": (me or {}).get("username", ""),
        "name": (me or {}).get("first_name", ""),
        "webhook_url": info.get("url", "") if info.get("ok") else "",
        "bot_enabled": ns.bale_bot_ready(),
        "live_enabled": ns.bale_live_enabled(),
        "notify_enabled": ns.bale_notify_ready(),
    })
