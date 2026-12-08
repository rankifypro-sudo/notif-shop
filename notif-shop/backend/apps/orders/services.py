"""منطق کسب‌وکار سفارشات: شماره سفارش خودکار، جمع مبالغ، تغییر وضعیت + نوتیف (SMC/بله)."""
import logging
import os
import random
from datetime import datetime

from django.db import transaction
from django.db.models import Q

from apps.common.bale import bale_send, format_order_message
from apps.common.exceptions import BusinessRuleError
from apps.common.sms import send_sms
from apps.orders.models import Order, OrderItem, VALID_STATUSES
from apps.orders.serializers import order_queryset
from apps.promos import services as promo_services

logger = logging.getLogger("orders")


def _notify_order(order, kind: str) -> None:
    """
    ارسال مستندات سفارش:
    1) پیامک به مشتری (sms.ir/console — درایور فعال)
    2) پیام کامل (نام/تلفن/آدرس/اقلام/مبلغ) به «ربات ثبت سفارشات» بله
    هرگز استثناء را به لایهٔ API نمی‌فرستد (نوتیف نباید ثبت سفارش را بشکند).
    """
    try:
        status_fa = "ثبت شد" if kind == "created" else "لغو شد"
        sms_text = (
            f"سفارش شما با شماره {order.order_number} {status_fa}.\n"
            f"مبلغ: {order.total_amount:,.0f} تومان\n"
            f"نوتیف شاپ"
        )
        send_sms(order.customer_phone, sms_text)
    except Exception:
        logger.exception("ارسال پیامک سفارش %s ناموفق بود", order.order_number)
    try:
        order = get_order(order.id)  # نوسازی با آیتم‌ها
        bale_send(os.environ.get("BALE_ORDER_CHAT_ID", "").strip(), format_order_message(order, kind))
    except Exception:
        logger.exception("ارسال نوتیف بله برای سفارش %s ناموفق بود", order.order_number)


def _generate_order_number() -> str:
    """شماره سفارش: NO-<سال><شمارهٔ تصادفی یکتا>."""
    for _ in range(20):
        candidate = f"NO-{datetime.now().year}{random.randint(1000, 9999)}"
        if not Order.objects.filter(order_number=candidate).exists():
            return candidate
    raise BusinessRuleError("تولید شماره سفارش ناموفق بود؛ دوباره تلاش کنید", 500)


def list_orders(status: str | None = None, search: str | None = None, limit: int | None = None):
    qs = order_queryset()
    if status:
        if status not in VALID_STATUSES:
            raise BusinessRuleError(f"وضعیت نامعتبر. مقادیر مجاز: {', '.join(VALID_STATUSES)}", 400)
        qs = qs.filter(status=status)
    if search:
        qs = qs.filter(
            Q(customer_name__icontains=search)
            | Q(order_number__icontains=search)
            | Q(customer_phone__icontains=search)
        )
    if limit:
        qs = qs[:limit]
    return list(qs)


def get_order(order_id: int) -> Order:
    order = order_queryset().filter(pk=order_id).first()
    if not order:
        raise BusinessRuleError("سفارش یافت نشد", 404)
    return order


@transaction.atomic
def create_order(validated: dict, user=None) -> Order:
    items = validated["items"]
    subtotal = sum(item["price"] * item["quantity"] for item in items)

    discount_code_raw = (validated.get("discount_code") or "").strip()
    discount_amount = 0
    discount_code_obj = None
    if discount_code_raw:
        discount_code_obj, discount_amount = promo_services.validate_discount(discount_code_raw, subtotal)

    order = Order.objects.create(
        order_number=_generate_order_number(),
        customer_name=validated["customer_name"],
        customer_phone=validated["customer_phone"],
        customer_address=validated.get("customer_address"),
        total_amount=max(0, subtotal - discount_amount),
        discount_code=discount_code_obj.code if discount_code_obj else None,
        discount_amount=discount_amount,
        status="pending",
        user=user if getattr(user, "is_authenticated", False) else None,
    )
    for item in items:
        OrderItem.objects.create(
            order=order,
            product_id=item.get("product_id"),
            price=item["price"],
            quantity=item["quantity"],
        )
    if discount_code_obj is not None:
        promo_services.consume_discount(discount_code_obj)

    order = get_order(order.id)
    _notify_order(order, "created")
    return order


def _owned_orders_q(user):
    """سفارش‌های متعلق به مشتری: با user FK یا (برای سفارش‌های مهمان) از روی شماره تلفن."""
    q = Q(user=user)
    phone = getattr(user, "phone", None)
    if phone:
        q |= Q(customer_phone=phone)
    return q


def list_my_orders(user) -> list[Order]:
    return list(order_queryset().filter(_owned_orders_q(user)).distinct())


def cancel_my_order(user, order_id: int) -> Order:
    order = order_queryset().filter(_owned_orders_q(user), pk=order_id).first()
    if not order:
        raise BusinessRuleError("سفارش یافت نشد", 404)
    if order.status == "cancelled":
        return order
    if order.status != "pending":
        raise BusinessRuleError("این سفارش در حال پردازش/ارسال است و لغو آن از طریق پشتیبانی انجام می‌شود", 400)
    order.status = "cancelled"
    order.save(update_fields=["status", "updated_at"])
    order = get_order(order.id)
    _notify_order(order, "cancelled")
    return order


def update_status(order_id: int, status: str) -> Order:
    if status not in VALID_STATUSES:
        raise BusinessRuleError(f"وضعیت نامعتبر. مقادیر مجاز: {', '.join(VALID_STATUSES)}", 400)
    order = get_order(order_id)
    previous = order.status
    order.status = status
    order.save(update_fields=["status", "updated_at"])
    order = get_order(order.id)
    if status == "cancelled" and previous != "cancelled":
        _notify_order(order, "cancelled")
    return order


def delete_order(order_id: int) -> None:
    order = get_order(order_id)
    order.delete()
