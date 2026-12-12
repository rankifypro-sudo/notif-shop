"""کلاینت API تیپاکس (ای‌تیپاکس) — نسخهٔ V3.

همهٔ ارتباط‌ها با urllib (بدون وابستگی جدید) انجام می‌شود و هر خطا به TipaxError
تبدیل می‌شود تا ثبت/به‌روزرسانی سفارش هرگز به‌خاطر تیپاکس شکست نخورد.

- احراز: POST /api/OM/v3/Account/token  {username, password, apiKey} → AccessToken
- ثبت سفارش: POST /api/OM/v3/Orders  {"packages": [...]}
- شهرها (برای مقصد): GET /api/OM/v3/Cities/plusstate
- موجودی اعتبار: GET /api/OM/v3/Customers/Credit

محیط تست:  https://omtestapi.tipax.ir
محیط پروداکشن: https://omapi.tipax.ir
"""
import json
import logging
import urllib.error
import urllib.request

from apps.common import site_settings

logger = logging.getLogger("tipax")

TEST_BASE = "https://omtestapi.tipax.ir"
LIVE_BASE = "https://omapi.tipax.ir"

# نگاشت شناسه‌های شهرهٔ مقصد در پنل → مقدارهایی که ادمین وارد می‌کند (عددی هستند)


class TipaxError(Exception):
    """خطای قابل نمایش به ادمین (به فارسی)."""


def resolve_config() -> dict:
    """تمام تنظیمات تیپاکس را با fallback به تنظیمات فروشگاه حل می‌کند."""
    env = (site_settings.get_str("tipax_environment", "test") or "test").strip().lower()
    base = LIVE_BASE if env == "live" else TEST_BASE
    return {
        "enabled": site_settings.get_bool("tipax_enabled", False),
        "environment": env,
        "base_url": base,
        "username": site_settings.get_str("tipax_username", ""),
        "api_key": site_settings.get_str("tipax_api_key", ""),
        "password": site_settings.get_str("tipax_password", ""),
        "origin_city_id": site_settings.get_str("tipax_origin_city_id", "").strip(),
        "origin_address": site_settings.get_str("tipax_origin_address", "").strip()
        or site_settings.get_str("shop_address", ""),
        "origin_postal_code": site_settings.get_str("tipax_origin_postal_code", "").strip(),
        "sender_name": site_settings.get_str("tipax_sender_name", "").strip()
        or site_settings.get_str("shop_name", "فروشگاه نوتیف"),
        "sender_mobile": site_settings.get_str("tipax_sender_mobile", "").strip()
        or site_settings.get_str("shop_phone", ""),
        "weight": site_settings.get_int("tipax_weight", 1),
        "length": site_settings.get_int("tipax_length", 30),
        "width": site_settings.get_int("tipax_width", 20),
        "height": site_settings.get_int("tipax_height", 10),
        "pack_type": site_settings.get_int("tipax_pack_type", 20),
        "payment_type": site_settings.get_int("tipax_payment_type", 10),
        "pickup_type": site_settings.get_int("tipax_pickup_type", 10),
        "distribution_type": site_settings.get_int("tipax_distribution_type", 10),
        "service_id": site_settings.get_int("tipax_service_id", 1),
    }


def missing_keys(cfg: dict) -> list[str]:
    """کلیدهای ضروری برای احراز/ثبت که هنوز تنظیم نشده‌اند (نام کلیدها، نه مقادیر)."""
    missing = []
    if not cfg["username"]:
        missing.append("tipax_username")
    if not cfg["api_key"]:
        missing.append("tipax_api_key")
    if not cfg["password"]:
        missing.append("tipax_password")
    if not cfg["origin_city_id"]:
        missing.append("tipax_origin_city_id")
    if not cfg["origin_address"]:
        missing.append("tipax_origin_address")
    if not cfg["sender_mobile"]:
        missing.append("tipax_sender_mobile")
    return missing


# ─── ابزارهای JSON کمکی ───

def _find_key(obj, names):
    """جستجوی عمق‌اول برای یکی از کلیدها در ساختار JSON."""
    if isinstance(obj, dict):
        for key, value in obj.items():
            if key in names and value not in (None, ""):
                return value
        for value in obj.values():
            found = _find_key(value, names)
            if found is not None:
                return found
    elif isinstance(obj, list):
        for item in obj:
            found = _find_key(item, names)
            if found is not None:
                return found
    return None


def _error_message(payload) -> str:
    if not isinstance(payload, dict):
        return str(payload)[:300]
    msg = _find_key(payload, ("message", "title", "detail", "error", "Message", "Title", "Detail"))
    keys = payload.get("messageKeys") or payload.get("MessageKeys")
    if isinstance(keys, list) and keys:
        extra = ", ".join(str(k) for k in keys)
        return f"{msg} ({extra})" if msg else extra
    return str(msg) if msg else ""


def _post_json(url: str, body: dict, bearer: str | None = None, timeout: int = 20) -> tuple[int, dict]:
    data = json.dumps(body, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(url, data=data, method="POST")
    req.add_header("Content-Type", "application/json")
    req.add_header("Accept", "application/json")
    if bearer:
        req.add_header("Authorization", f"Bearer {bearer}")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8")
            parsed = json.loads(raw) if raw.strip() else {}
            return resp.status, parsed
    except urllib.error.HTTPError as exc:
        raw = exc.read().decode("utf-8", "ignore")
        try:
            payload = json.loads(raw) if raw.strip() else {}
        except json.JSONDecodeError:
            payload = {"message": raw[:300]}
        message = _error_message(payload) or f"خطای HTTP {exc.code} از تیپاکس"
        raise TipaxError(message) from exc
    except urllib.error.URLError as exc:
        raise TipaxError(f"ارتباط با تیپاکس برقرار نشد: {exc.reason}") from exc
    except TimeoutError as exc:
        raise TipaxError("پاسخ تیپاکس بیش از حد طول کشید؛ دوباره تلاش کنید.") from exc


def _get_json(url: str, bearer: str, timeout: int = 20) -> tuple[int, dict | list]:
    req = urllib.request.Request(url, method="GET")
    req.add_header("Accept", "application/json")
    req.add_header("Authorization", f"Bearer {bearer}")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8")
            return resp.status, (json.loads(raw) if raw.strip() else {})
    except urllib.error.HTTPError as exc:
        raw = exc.read().decode("utf-8", "ignore")
        try:
            payload = json.loads(raw) if raw.strip() else {}
        except json.JSONDecodeError:
            payload = {"message": raw[:300]}
        message = _error_message(payload if isinstance(payload, dict) else {"message": str(payload)[:300]}) or f"خطای HTTP {exc.code} از تیپاکس"
        raise TipaxError(message) from exc
    except urllib.error.URLError as exc:
        raise TipaxError(f"ارتباط با تیپاکس برقرار نشد: {exc.reason}") from exc


def get_access_token(cfg: dict) -> str:
    _, payload = _post_json(
        cfg["base_url"] + "/api/OM/v3/Account/token",
        {"username": cfg["username"], "password": cfg["password"], "apiKey": cfg["api_key"]},
        timeout=20,
    )
    token = _find_key(payload, ("accessToken", "AccessToken", "access_token", "token", "Token"))
    if not token:
        raise TipaxError("پاسخ تیپاکس شامل AccessToken نبود؛ اطلاعات احراز را بررسی کنید.")
    return str(token)


def credit_snapshot(cfg: dict) -> dict:
    """موجودی/اعتبار حساب — فقط برای تست اتصال (مقادیر خودِ حساب ادمین است)."""
    token = get_access_token(cfg)
    _, payload = _get_json(cfg["base_url"] + "/api/OM/v3/Customers/Credit", token)
    credit = _find_key(payload, ("credit", "Credit", "balance", "Balance", "amount", "Amount"))
    return {"credit": credit}


def cities_plus_state(cfg: dict) -> list[dict]:
    """لیست شهرها + استان — برای انتخاب شهر مقصد هنگام ثبت در تیپاکس."""
    token = get_access_token(cfg)
    _, payload = _get_json(cfg["base_url"] + "/api/OM/v3/Cities/plusstate", token, timeout=30)
    items = payload if isinstance(payload, list) else _find_key(payload, ("data", "Data", "items", "Items", "result", "Result"))
    if not isinstance(items, list):
        raise TipaxError("قالب پاسخ شهرها از تیپاکس قابل خواندن نبود.")
    out = []
    for item in items:
        if not isinstance(item, dict):
            continue
        city_id = _find_key(item, ("id", "Id", "cityId", "CityId"))
        title = _find_key(item, ("title", "Title", "name", "Name", "cityTitle", "CityTitle"))
        state = _find_key(item, ("stateTitle", "StateTitle", "provinceTitle", "ProvinceTitle", "stateName", "StateName"))
        if city_id is None or not title:
            continue
        out.append({
            "id": int(city_id) if str(city_id).isdigit() else city_id,
            "title": str(title),
            "state": str(state) if state else "",
        })
    out.sort(key=lambda c: (c["state"], c["title"]))
    return out


def build_order_payload(order, cfg: dict, destination_city_id: int) -> dict:
    total = int(order.total_amount or 0)
    is_cod = (order.payment_method or "") == "cod"
    payment_type = 30 if is_cod else cfg["payment_type"]  # 30 = پرداخت در محل از سمت گیرنده
    origin_beneficiary = {
        "fullName": cfg["sender_name"],
        "mobile": cfg["sender_mobile"],
        "floor": "",
        "unit": "",
        "postalCode": cfg["origin_postal_code"],
        "description": "فروشگاه نوتیف",
    }
    destination_beneficiary = {
        "fullName": order.customer_name,
        "mobile": order.customer_phone,
    }
    postal = (order.customer_postal_code or "").strip()
    if postal:
        destination_beneficiary["postalCode"] = postal
    package = {
        "origin": {
            "cityId": int(cfg["origin_city_id"]),
            "fullAddress": cfg["origin_address"],
            "beneficiary": origin_beneficiary,
        },
        "destination": {
            "cityId": int(destination_city_id),
            "fullAddress": (order.customer_address or "").strip(),
            "floor": "",
            "unit": "",
            **({"postalCode": postal} if postal else {}),
            "beneficiary": destination_beneficiary,
        },
        "customParcelTitle": order.order_number,
        "weight": cfg["weight"],
        "packageValue": total,
        "length": cfg["length"],
        "width": cfg["width"],
        "height": cfg["height"],
        "packType": cfg["pack_type"],
        "serviceId": cfg["service_id"],
        "paymentType": payment_type,
        "pickupType": cfg["pickup_type"],
        "distributionType": cfg["distribution_type"],
        "cod": total if is_cod else 0,
    }
    return {"packages": [package]}


def register_order(order, destination_city_id: int) -> dict:
    """سفارش را در تیپاکس ثبت می‌کند. خروجی: {order_id, trace_code, raw} — خطاها TipaxError."""
    cfg = resolve_config()
    missing = missing_keys(cfg)
    if missing:
        raise TipaxError(f"تنظیمات تیپاکس ناقص است: {', '.join(missing)}")
    try:
        destination_city_id = int(destination_city_id)
    except (TypeError, ValueError) as exc:
        raise TipaxError("شناسهٔ شهر مقصد تیپاکس عددی نیست") from exc
    token = get_access_token(cfg)
    payload = build_order_payload(order, cfg, destination_city_id)
    _, response = _post_json(cfg["base_url"] + "/api/OM/v3/Orders", payload, bearer=token, timeout=30)
    order_id = _find_key(response, ("orderId", "OrderId", "order_id"))
    trace = _find_key(response, ("traceCode", "TraceCode", "trackingCode", "TrackingCode", "barcode", "Barcode", "secondaryTraceCode"))
    if _find_key(response, ("isSuccess", "IsSuccess")) is False:
        message = _error_message(response) or "تیپاکس ثبت سفارش را رد کرد"
        raise TipaxError(message)
    return {"order_id": str(order_id) if order_id is not None else "", "trace_code": str(trace) if trace is not None else "", "raw": response}
