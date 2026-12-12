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
        from apps.notifbot import settings as nb_settings
        if nb_settings.bale_notify_ready():
            order = get_order(order.id)  # نوسازی با آیتم‌ها
            bale_send(nb_settings.get_str("notifbot_bale_notify_chat"), format_order_message(order, kind))
        elif os.environ.get("BALE_ORDER_CHAT_ID", "").strip() and nb_settings.get_bool("notifbot_bale_notify_enabled", True):
            order = get_order(order.id)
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


def _effective_item_prices(items):
    """قیمت واقعی هر آیتم را سمت سرور محاسبه می‌کند (تخفیف محصول + تخفیف کلی).

    اگر product_id معتبر و محصول «منتشرشده» باشد، قیمت از دیتابیس خوانده می‌شود
    (نه از مبلغی که کلاینت فرستاده) تا تخفیف کلی/جزئی روی مبلغ قابل پرداخت اعمال شود.
    آیتم‌های بدون product_id یا نامعتبر: قیمت کلاینت (سازگاری با فرم سفارشی).
    """
    from apps.common import site_settings
    from apps.products.models import Product

    global_pct = site_settings.get_active_global_discount()
    ids = [item.get("product_id") for item in items if item.get("product_id")]
    products = {p.id: p for p in Product.objects.filter(pk__in=ids, status=Product.STATUS_PUBLISHED)} if ids else {}

    resolved = []
    for item in items:
        qty = int(item.get("quantity") or 1)
        pid = item.get("product_id")
        p = products.get(pid) if pid else None
        if p is not None:
            own = p.discount or 0
            pct = max(own, global_pct) if global_pct else own
            pct = min(100, max(0, pct))
            unit = int(round(p.price * (1 - pct / 100))) if pct else int(p.price)
            if unit < 0:
                unit = 0
            resolved.append({"product_id": p.id, "price": unit, "quantity": qty})
        else:
            if pid:
                raise BusinessRuleError("محصولی یافت نشد یا منتشر نشده است؛ سبد خرید را به‌روزرسانی کنید", 400)
            resolved.append({"product_id": None, "price": int(item["price"]), "quantity": qty})
    return resolved


def _resolve_shipping_and_payment(validated: dict, subtotal: int, discount_amount: int):
    """روش ارسال/پرداخت را با تنظیمات فروشگاه اعتبارسنجی و هزینهٔ ارسال را محاسبه می‌کند.

    هزینهٔ ارسال: اگر «جمع قابل پرداخت قبل از ارسال» >= آستانهٔ ارسال رایگانِ خودِ ادمین → رایگان،
    در غیر این صورت «هزینه ارسال پیش‌فرض»ِ تنظیمات. خروجی: (shipping_method, shipping_cost, payment_method, postal, address)

    روش‌های مجاز: courier (پیک در رشت) | post (پست سراسری) | tipax (تیپاکس سراسری)
    تیپاکس علاوه بر فعال بودن در تنظیمات، آدرس و کد پستی ۱۰ رقمی مشتری را لازم دارد.
    """
    from apps.common import site_settings

    shipping_method = validated.get("shipping_method") or "post"
    payment_method = validated.get("payment_method") or "online"
    address = (validated.get("customer_address") or "").strip()
    postal = (validated.get("customer_postal_code") or "").strip()

    # ─── روش ارسال باید در تنظیمات فروشگاه فعال باشد ───
    if shipping_method == "courier":
        if not site_settings.get_bool("local_delivery_enabled", True):
            raise BusinessRuleError("ارسال با پیک در رشت در حال حاضر غیرفعال است", 400)
    elif shipping_method == "tipax":
        if not site_settings.get_bool("tipax_enabled", False):
            raise BusinessRuleError("ارسال با تیپاکس در حال حاضر غیرفعال است", 400)
    elif not site_settings.get_bool("national_shipping_enabled", True):
        raise BusinessRuleError("ارسال پستی به سراسر کشور در حال حاضر غیرفعال است", 400)

    # ─── آدرس/کد پستی برای ارسال پستی و تیپاکس اجباری است ───
    if shipping_method in ("post", "tipax"):
        if not address:
            raise BusinessRuleError("آدرس ارسال برای ارسال سراسری الزامی است", 400)
        if not postal or not (postal.isdigit() and len(postal) == 10):
            raise BusinessRuleError("کد پستی ۱۰ رقمی برای ارسال سراسری الزامی است", 400)
    elif not address:
        raise BusinessRuleError("آدرس ارسال الزامی است", 400)

    # ─── روش پرداخت باید در تنظیمات فعال باشد ───
    payment_flags = {
        "online": "online_payment_enabled",
        "torobpay": "torobpay_enabled",
        "card": "card_payment_enabled",
        "cod": "cod_payment_enabled",
    }
    flag_key = payment_flags.get(payment_method)
    if flag_key is None:
        raise BusinessRuleError("روش پرداخت نامعتبر است", 400)
    if not site_settings.get_bool(flag_key, flag_key != "torobpay_enabled"):
        labels = {
            "online": "پرداخت آنلاین از طریق درگاه بانکی",
            "torobpay": "اقساط ترب پی",
            "card": "کارت به کارت",
            "cod": "پرداخت در محل",
        }
        raise BusinessRuleError(f"{labels[payment_method]} در حال حاضر غیرفعال است", 400)
    if payment_method == "online" and not site_settings.get_str("sep_terminal_id", "").strip():
        # درگاه سپ هنوز از طرف پذیرنده فعال نشده — سفارش با روش پرداخت دیگری ثبت شود
        raise BusinessRuleError("درگاه پرداخت هنوز پیکربندی نشده است؛ روش پرداخت دیگری انتخاب کنید", 400)

    payable_before_shipping = max(0, subtotal - discount_amount)
    free_min = site_settings.get_int("free_shipping_min", 2_000_000)
    default_cost = site_settings.get_int("default_shipping_cost", 50_000)
    shipping_cost = 0 if payable_before_shipping >= free_min else max(0, default_cost)
    return shipping_method, shipping_cost, payment_method, postal, address


@transaction.atomic
def create_order(validated: dict, user=None) -> Order:
    items = _effective_item_prices(validated["items"])
    subtotal = sum(item["price"] * item["quantity"] for item in items)

    discount_code_raw = (validated.get("discount_code") or "").strip()
    discount_amount = 0
    discount_code_obj = None
    if discount_code_raw:
        discount_code_obj, discount_amount = promo_services.validate_discount(discount_code_raw, subtotal, validated.get("customer_phone"))

    shipping_method, shipping_cost, payment_method, postal, address = _resolve_shipping_and_payment(
        validated, subtotal, discount_amount
    )
    final_total = max(0, subtotal - discount_amount) + shipping_cost

    order = Order.objects.create(
        order_number=_generate_order_number(),
        customer_name=validated["customer_name"],
        customer_phone=validated["customer_phone"],
        customer_address=address or None,
        customer_postal_code=postal or None,
        shipping_method=shipping_method,
        shipping_cost=shipping_cost,
        payment_method=payment_method,
        total_amount=final_total,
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

    try:
        from apps.crm import services as crm_services
        crm_services.sync_customer_from_order(order)
    except Exception:
        logger.exception("همگام‌سازی CRM برای سفارش %s ناموفق بود", order.order_number)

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
