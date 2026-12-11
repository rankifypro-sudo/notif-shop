"""Endpointهای مدیریتی نوتیف بات (فقط ادمین)."""
import logging
from datetime import timedelta

from django.utils import timezone
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from apps.common.permissions import IsAdminRole

from . import kb, llm, booking
from . import settings as ns
from .jalali import today
from .models import Lead, ChatLog, Booking

logger = logging.getLogger("notifbot.admin")


@api_view(["GET"])
@permission_classes([IsAdminRole])
def stats(request):
    st = kb.stats()
    st.update({
        "llm_ready": llm.ready(),
        "booking": ns.booking_configured(),
        "live_enabled": ns.live_enabled(),
        "live_online": ns.live_is_online() if ns.live_enabled() else False,
        "bookings_upcoming": Booking.objects.filter(status="confirmed", slot_date__gte=today()).count(),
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
def bookings_list(request):
    from_ymd = request.query_params.get("from", "")
    to_ymd = request.query_params.get("to", "")
    status = request.query_params.get("status", "")
    try:
        limit = min(500, int(request.query_params.get("limit", "200") or 200))
    except ValueError:
        limit = 200
    return Response({"bookings": booking.list_rows(from_ymd, to_ymd, status, limit),
                     "booking_cfg": ns.booking_cfg()})


@api_view(["GET"])
@permission_classes([IsAdminRole])
def booking_cfg(request):
    return Response({"booking_cfg": ns.booking_cfg()})


@api_view(["PUT"])
@permission_classes([IsAdminRole])
def booking_cfg_save(request):
    p = request.data if isinstance(request.data, dict) else {}
    cfg = ns.save_booking_cfg(p)
    kb.reindex_manual()
    return Response({"message": "تنظیمات رزرو ذخیره شد.", "booking_cfg": cfg})


@api_view(["POST"])
@permission_classes([IsAdminRole])
def booking_status(request, booking_id: int):
    p = request.data if isinstance(request.data, dict) else {}
    status = str(p.get("status") or "")
    try:
        r = booking.set_status(booking_id, status)
    except booking.BookingError as exc:
        return Response({"detail": exc.message}, status=400)
    return Response(r)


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
