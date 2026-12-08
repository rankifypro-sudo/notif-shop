"""
کلاینت ربات بله (بازوی بله) — مستندات: https://docs.bale.ai/
API: https://tapi.bale.ai/bot<token>/<METHOD>

- ارسال پیام به گفت‌وگو (sendMessage)
- خواندن آپدیت‌ها (getUpdates) — برای پل ارتباطی پشتیبانی سایت
- قالب پیام کامل سفارش برای «ربات ثبت سفارشات»
"""
import logging
import os
import urllib.request
import json

logger = logging.getLogger("bale")


def bale_token() -> str:
    return os.environ.get("BALE_BOT_TOKEN", "").strip()


def bale_api_base() -> str:
    return os.environ.get("BALE_API_BASE", "https://tapi.bale.ai").strip().rstrip("/")


def bale_send(chat_id, text: str) -> dict | None:
    """ارسال پیام؛ در نبود توکن فقط لاگ می‌شود (حالت توسعه). خروجی: result پیام یا None."""
    token = bale_token()
    chat_id = str(chat_id).strip()
    if not token or not chat_id:
        print(f"📨 [BALE-console] chat_id={chat_id or '—'}\n{text}")
        logger.info("Bale(console) → %s: %s", chat_id or "—", text)
        return None
    payload = {"chat_id": chat_id, "text": text}
    req = urllib.request.Request(
        f"{bale_api_base()}/bot{token}/sendMessage",
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=8) as resp:
            body = json.loads(resp.read().decode() or "{}")
            if body.get("ok"):
                logger.info("Bale → chat %s: ok", chat_id)
                return body.get("result") or {}
            logger.error("Bale error response: %s", body)
            return None
    except Exception as exc:
        logger.error("ارسال به بله شکست خورد: %s", exc)
        return None


def bale_get_updates(offset: int | None) -> list[dict]:
    """دریافت آپدیت‌های جدید؛ در نبود توکن خروجی خالی (بدون کرش)."""
    token = bale_token()
    if not token:
        return []
    payload = {"timeout": 0}
    if offset is not None:
        payload["offset"] = int(offset)
    req = urllib.request.Request(
        f"{bale_api_base()}/bot{token}/getUpdates",
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            body = json.loads(resp.read().decode() or "{}")
            return body.get("result", []) if body.get("ok") else []
    except Exception as exc:
        logger.error("getUpdates بله شکست خورد: %s", exc)
        return []


_STATUS_FA = {
    "pending": "در انتظار پردازش",
    "processing": "در حال آماده‌سازی",
    "delivered": "تحویل داده شد",
    "cancelled": "لغو شده",
}


def format_order_message(order, kind: str = "created") -> str:
    """پیام کاملِ مستندات سفارش برای ربات ثبت سفارشات بله."""
    items = list(order.items.select_related("product"))
    lines = []
    for i, item in enumerate(items, 1):
        name = item.product.name if item.product_id and item.product else f"محصول #{item.product_id}"
        lines.append(f"  {i}. {name} × {item.quantity} — {item.price:,.0f} تومان")

    header = "🆕 سفارش جدید ثبت شد" if kind == "created" else "❌ سفارش لغو شد"
    status_fa = _STATUS_FA.get(order.status, order.status)
    address = order.customer_address or "—"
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
        f"━━━━━━━━━━━━━━\n"
        f"🛒 اقلام:\n" + "\n".join(lines) + "\n"
        f"━━━━━━━━━━━━━━\n"
        f"{discount_line}"
        f"💰 مبلغ کل: {order.total_amount:,.0f} تومان\n"
        f"🕒 {order.created_at:%Y-%m-%d %H:%M}"
    )
