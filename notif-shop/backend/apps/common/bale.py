"""
کلاینت مشترک بازوی بله (مستندات: https://docs.bale.ai/)
API: https://tapi.bale.ai/bot<token>/<METHOD>

- توکن از تنظیمات سایت («نوتیف بات ← بله») خوانده می‌شود؛ در صورت نبود، از متغیر محیطی BALE_BOT_TOKEN.
- اگر توکنی تنظیم نشده باشد، ارسال‌ها فقط لاگ می‌شوند (حالت توسعه) و getUpdates خالی برمی‌گرداند.
- وبهوک بله secret ندارد؛ بنابراین مسیر وبهوک ما شامل یک «رمز مسیر» تصادفی است
  (https://<site>/api/v1/notifbot/bale/<secret>) که سرور آن را با مقدار ذخیره‌شده مقایسه می‌کند.
"""
import json
import logging
import os
import urllib.request
import urllib.error

logger = logging.getLogger("bale")

_DEFAULT_BASE = "https://tapi.bale.ai"


def bale_base() -> str:
    return os.environ.get("BALE_API_BASE", _DEFAULT_BASE).strip().rstrip("/") or _DEFAULT_BASE


def bale_token() -> str:
    """توکن از پنل مدیریت (site settings) یا در نبودش از ENV."""
    try:
        from apps.common import site_settings
        token = str(site_settings.get_setting("notifbot_bale_token", "") or "").strip()
    except Exception:
        token = ""
    if not token:
        token = os.environ.get("BALE_BOT_TOKEN", "").strip()
    return token


def bale_api(method: str, params: dict | None = None, timeout: int = 12) -> dict:
    """
    فراخوانی متدهای API بله.
    خروجی: dict با کلیدهای ok/result یا در خطا {"error": ..., "message": ...}
    """
    token = bale_token()
    if not token:
        return {"error": "no_token", "message": "توکن بازوی بله وارد نشده است (پنل مدیریت ← نوتیف بات ← بله)."}
    body = json.dumps(params or {}, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(
        f"{bale_base()}/bot{token}/{method}",
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            data = json.loads(resp.read().decode("utf-8") or "{}")
    except urllib.error.HTTPError as exc:
        detail = ""
        try:
            detail = exc.read().decode("utf-8")[:200]
        except Exception:
            pass
        return {"error": "bale", "message": f"HTTP {exc.code}: {detail}"}
    except Exception as exc:
        return {"error": "net", "message": f"اتصال سرور به بله برقرار نشد: {exc}"}
    if not isinstance(data, dict) or not data.get("ok"):
        return {"error": "bale", "message": str((data or {}).get("description") or "پاسخ نامعتبر از بله")}
    return data.get("result") if "result" in data else {"ok": True}


def is_error(r) -> bool:
    return isinstance(r, dict) and "error" in r


def bale_send(chat_id, text: str, reply_to: int = 0, reply_markup: dict | None = None) -> dict | None:
    """ارسال پیام؛ در نبود توکن فقط لاگ می‌شود (حالت توسعه). خروجی: result پیام یا None."""
    chat_id = str(chat_id).strip()
    if not bale_token() or not chat_id:
        print(f"📨 [BALE-console] chat_id={chat_id or '—'}\n{text}")
        logger.info("Bale(console) → %s: %s", chat_id or "—", text)
        return None
    params = {"chat_id": chat_id, "text": text, "disable_web_page_preview": True}
    if reply_to:
        params["reply_to_message_id"] = int(reply_to)
    if reply_markup:
        params["reply_markup"] = reply_markup
    r = bale_api("sendMessage", params)
    if is_error(r):
        logger.error("ارسال به بله شکست خورد: %s", r.get("message"))
        return None
    return r if isinstance(r, dict) else {"ok": True}


def bale_get_updates(offset: int | None) -> list[dict]:
    """دریافت آپدیت‌های جدید؛ در نبود توکن خروجی خالی (بدون کرش)."""
    if not bale_token():
        return []
    params = {"timeout": 0}
    if offset is not None:
        params["offset"] = int(offset)
    r = bale_api("getUpdates", params, timeout=15)
    if is_error(r) or not isinstance(r, list):
        return []
    return r


def bale_set_webhook(url: str) -> dict:
    """ثبت وبهوک بله؛ خروجی dict نتیجه برای نمایش به ادمین."""
    me = bale_api("getMe", {})
    if is_error(me):
        return {"ok": False, "error": me["message"]}
    r = bale_api("setWebhook", {"url": url})
    if is_error(r):
        return {"ok": False, "error": r["message"]}
    username = me.get("username", "") if isinstance(me, dict) else ""
    return {"ok": True, "username": username}


def bale_webhook_info() -> dict:
    r = bale_api("getWebhookInfo", {})
    if is_error(r):
        return {"ok": False, "error": r["message"]}
    return {"ok": True, "url": (r or {}).get("url", "") if isinstance(r, dict) else ""}


def bale_answer_callback(callback_query_id: str, text: str = "") -> None:
    params = {"callback_query_id": str(callback_query_id)}
    if text:
        params["text"] = text[:180]
    bale_api("answerCallbackQuery", params)


_STATUS_FA = {
    "pending": "در انتظار پردازش",
    "processing": "در حال آماده‌سازی",
    "delivered": "تحویل داده شد",
    "cancelled": "لغو شده",
}


def format_order_message(order, kind: str = "created") -> str:
    """پیام کاملِ مستندات سفارش برای بازوی ثبت سفارشات بله."""
    items = list(order.items.select_related("product"))
    lines = []
    for i, item in enumerate(items, 1):
        name = item.product.name if item.product_id and item.product else f"محصول #{item.product_id}"
        lines.append(f"  {i}. {name} × {item.quantity} — {item.price:,.0f} تومان")

    header = "🆕 سفارش جدید ثبت شد" if kind == "created" else "❌ سفارش لغو شد"
    status_fa = _STATUS_FA.get(order.status, order.status)
    address = order.customer_address or "—"
    postal = getattr(order, "customer_postal_code", None) or "—"
    shipping_method = getattr(order, "shipping_method", "") or ""
    payment_method = getattr(order, "payment_method", "") or ""
    shipping_fa = {"courier": "پیک در رشت", "post": "پست سراسری", "tipax": "تیپاکس"}.get(shipping_method, shipping_method or "—")
    payment_fa = {
        "online": "درگاه پرداخت بانکی",
        "torobpay": "ترب پی (اقساطی)",
        "card": "کارت به کارت",
        "cod": "پرداخت در محل",
    }.get(payment_method, payment_method or "—")
    shipping_cost = getattr(order, "shipping_cost", 0) or 0
    shipping_cost_line = "رایگان" if shipping_cost == 0 else f"{shipping_cost:,.0f} تومان"
    discount = getattr(order, "discount_amount", 0) or 0
    discount_line = f"🏷 کد تخفیف: {order.discount_code} (−{discount:,.0f} تومان)\n" if discount else ""
    return (
        f"{header}\n"
        f"━━━━━━━━━━━━━━\n"
        f"🔖 شماره سفارش: {order.order_number}\n"
        f"📌 وضعیت: {status_fa}\n"
        f"━━━━━━━━━━━━━━\n"
        f"👤 نام: {order.customer_name}\n"
        f"📞 تلفن: {order.customer_phone}\n"
        f"📍 آدرس: {address}\n"
        f"📮 کد پستی: {postal}\n"
        f"🚚 روش ارسال: {shipping_fa} (هزینه: {shipping_cost_line})\n"
        f"💳 روش پرداخت: {payment_fa}\n"
        f"━━━━━━━━━━━━━━\n"
        f"🛒 اقلام:\n" + "\n".join(lines) + "\n"
        f"━━━━━━━━━━━━━━\n"
        f"{discount_line}"
        f"💰 مبلغ کل: {order.total_amount:,.0f} تومان\n"
        f"🕒 {order.created_at:%Y-%m-%d %H:%M}"
    )
