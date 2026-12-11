"""موتور رزرو نوبت نوتیف بات (builtin) — نسخهٔ پایتون همان منطق دکتریار."""
import logging
import random
import secrets
import urllib.request
import json

from django.db import IntegrityError, transaction
from django.utils import timezone

from . import settings as ns
from .fa import norm_mobile, extract_mobile, digits_to_fa
from .jalali import today, add_days, date_label, parse_date_token, now
from .jalali import valid_ymd as _valid
from .models import Booking

logger = logging.getLogger("notifbot.booking")

CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"


def make_code() -> str:
    return "NB-" + "".join(secrets.choice(CODE_ALPHABET) for _ in range(6))


def _to_min(hhmm: str) -> int:
    h, m = hhmm.split(":")
    return int(h) * 60 + int(m)


def _from_min(m: int) -> str:
    return f"{m // 60:02d}:{m % 60:02d}"


def is_holiday(ymd: str) -> bool:
    cfg = ns.booking_cfg()
    raw = str(cfg.get("holidays") or "").strip()
    if not raw:
        return False
    import re
    for line in re.split(r"[\r\n,،]+", raw):
        line = line.strip()
        if not line:
            continue
        m = re.match(r"^(.+?)\s*(?:تا|-{1,2}|~|الی)\s*(.+)$", line)
        if m and len(line) > 10:
            a = parse_date_token(m.group(1))
            b = parse_date_token(m.group(2))
            if a and b and a <= ymd <= b:
                return True
            continue
        if parse_date_token(line) == ymd:
            return True
    return False


def day_template(ymd: str) -> list:
    cfg = ns.booking_cfg()
    import datetime
    wd = str(datetime.datetime.strptime(ymd, "%Y-%m-%d").strftime("%w"))
    row = cfg["days"].get(wd)
    if not row or not row.get("on") or is_holiday(ymd):
        return []
    step = int(cfg["slot_minutes"])
    start, end = _to_min(row["from"]), _to_min(row["to"])
    bfrom = _to_min(row["bfrom"]) if row.get("bfrom") else None
    bto = _to_min(row["bto"]) if row.get("bto") else None
    out = []
    m = start
    while m + step <= end:
        if bfrom is not None and bto is not None and m < bto and (m + step) > bfrom:
            m += step
            continue
        out.append(_from_min(m))
        m += step
    return out


def busy_counts(ymd: str) -> dict:
    rows = (
        Booking.objects.filter(slot_date=ymd, status__in=["confirmed", "done"])
        .values("slot_time")
        .order_by()
    )
    counts: dict = {}
    for r in rows:
        counts[r["slot_time"]] = counts.get(r["slot_time"], 0) + 1
    return counts


def valid_ymd(s: str) -> bool:
    return _valid(s)


def available_slots(ymd: str, service: str = "") -> list:
    cfg = ns.booking_cfg()
    if not ns.booking_configured() or not valid_ymd(ymd):
        return []
    t = today()
    if ymd < t or ymd > add_days(t, int(cfg["max_days"])):
        return []
    if cfg.get("mode") == "external":
        slots = []  # حالت external در این پروژه پیاده‌سازی نشده — builtin استفاده می‌شود
    else:
        busy = busy_counts(ymd)
        slots = [s for s in day_template(ymd) if busy.get(s, 0) < int(cfg["capacity"])]
    if ymd == t:
        min_min = _to_min(now().strftime("%H:%M")) + int(cfg["min_lead"])
        slots = [s for s in slots if _to_min(s) >= min_min]
    return sorted(set(slots))


def next_days(from_ymd: str, want: int = 4, scan: int = 30, service: str = "") -> dict:
    cfg = ns.booking_cfg()
    scan = min(scan, int(cfg["max_days"]) + 1)
    out = {}
    for i in range(scan):
        if len(out) >= want:
            break
        d = add_days(from_ymd, i)
        slots = available_slots(d, service)
        if slots:
            out[d] = slots
    return out


def active_count_for_phone(phone: str) -> int:
    return Booking.objects.filter(phone=phone, status="confirmed", slot_date__gte=today()).count()


class BookingError(Exception):
    def __init__(self, code: str, message: str):
        super().__init__(message)
        self.code = code
        self.message = message


def create(data: dict) -> dict:
    cfg = ns.booking_cfg()
    date = str(data.get("date") or "")
    time = str(data.get("time") or "")
    name = str(data.get("name") or "").strip()
    phone = norm_mobile(str(data.get("phone") or ""))
    service = str(data.get("service") or "").strip()
    notes = str(data.get("notes") or "").strip() or None
    source = str(data.get("source") or "chat")

    if not ns.booking_configured():
        raise BookingError("off", "رزرو آنلاین فعلاً فعال نیست.")
    if len(name) < 3:
        raise BookingError("name", "نام و نام خانوادگی معتبر نیست.")
    if not phone:
        raise BookingError("phone", "شمارهٔ موبایل معتبر نیست.")
    import re
    if not valid_ymd(date) or not re.fullmatch(r"\d{2}:\d{2}", time):
        raise BookingError("slot", "تاریخ یا ساعت معتبر نیست.")
    if source != "admin" and active_count_for_phone(phone) >= int(cfg["max_active"]):
        raise BookingError("limit", "برای این شماره هم‌اکنون چند نوبت فعال ثبت شده است. برای نوبت بیشتر با فروشگاه تماس بگیرید.")
    if source != "admin" and time not in available_slots(date, service):
        raise BookingError("taken", "این ساعت دیگر خالی نیست.")

    capacity = int(cfg["capacity"])
    booking = None
    for _ in range(6):
        code = make_code()
        for n in range(1, capacity + 1):
            try:
                with transaction.atomic():
                    booking = Booking(
                        code=code, slot_date=date, slot_time=time,
                        slot_key=f"{date}|{time}|{n}",
                        service=service, name=name[:120], phone=phone,
                        notes=notes, status="confirmed", source=source,
                    )
                    booking.save()
                break
            except IntegrityError:
                booking = None
        if booking:
            break
    if booking is None:
        raise BookingError("taken", "این ساعت همین الان توسط فرد دیگری رزرو شد.")
    notify(booking)
    return {"ok": True, "booking": booking_dict(booking)}


def notify(b: Booking) -> None:
    cfg = ns.booking_cfg()
    webhook = str(cfg.get("webhook_url") or "").strip()
    if webhook:
        try:
            body = json.dumps({"event": "booking.created", "booking": booking_dict(b)}, ensure_ascii=False).encode("utf-8")
            req = urllib.request.Request(webhook, data=body, headers={"Content-Type": "application/json"}, method="POST")
            urllib.request.urlopen(req, timeout=6)
        except Exception as exc:
            logger.warning("booking webhook failed: %s", exc)


def booking_dict(b: Booking) -> dict:
    return {
        "id": b.id,
        "code": b.code,
        "date": str(b.slot_date),
        "time": b.slot_time,
        "service": b.service,
        "name": b.name,
        "phone": b.phone,
        "notes": b.notes or "",
        "status": b.status,
        "date_label": date_label(str(b.slot_date), True),
    }


def find(code: str, phone: str):
    import re
    code = str(code or "").upper()
    code = re.sub(r"[^A-Z0-9\-]", "", code)
    if code and not code.startswith("NB-") and not code.startswith("DY-") and len(code) == 6:
        code = "NB-" + code
    # سازگاری با کدهای قبلی DY-
    phone = norm_mobile(str(phone or ""))
    if not code or not phone:
        return None
    return Booking.objects.filter(code=code, phone=phone).first()


def cancel(code: str, phone: str) -> dict:
    row = find(code, phone)
    if row is None:
        raise BookingError("nf", "نوبتی با این کد و شماره پیدا نشد.")
    if row.status != "confirmed":
        raise BookingError("st", "این نوبت قبلاً لغو یا انجام شده است.")
    return set_status(row.id, "cancelled")


def set_status(booking_id: int, status: str) -> dict:
    if status not in ("confirmed", "cancelled", "done", "noshow"):
        raise BookingError("bad", "وضعیت نامعتبر.")
    row = Booking.objects.filter(id=booking_id).first()
    if row is None:
        raise BookingError("nf", "نوبت پیدا نشد.")
    row.status = status
    if status in ("cancelled", "noshow"):
        row.slot_key = None  # آزاد شدن ساعت
    row.save(update_fields=["status", "slot_key", "updated_at"])
    return {"ok": True, "booking": booking_dict(row)}


def list_rows(from_ymd: str = "", to_ymd: str = "", status: str = "", limit: int = 200) -> list:
    qs = Booking.objects.all()
    if from_ymd:
        qs = qs.filter(slot_date__gte=from_ymd)
    if to_ymd:
        qs = qs.filter(slot_date__lte=to_ymd)
    if status:
        qs = qs.filter(status=status)
    return [booking_dict(b) for b in qs.order_by("slot_date", "slot_time")[:limit]]
