"""منطق کسب‌وکار CRM — مشتریان + یادداشت‌ها + آمار."""
from django.db.models import Q

from apps.common.exceptions import BusinessRuleError
from apps.crm.models import Customer, CustomerNote


def list_customers(search: str | None = None, tag: str | None = None):
    qs = Customer.objects.order_by("-created_at")
    if search:
        qs = qs.filter(
            Q(name__icontains=search) | Q(phone__icontains=search) | Q(email__icontains=search)
        )
    if tag:
        # فیلتر روی JSON array — به‌صورت پرتابل (بدون SQL اختصاصی دیتابیس) در پایتون انجام می‌شود
        return [c for c in qs.filter(tags__isnull=False) if tag in (c.tags or [])]
    return list(qs)


def get_customer(customer_id: int) -> Customer:
    customer = Customer.objects.filter(pk=customer_id).first()
    if not customer:
        raise BusinessRuleError("مشتری یافت نشد", 404)
    return customer


def create_customer(validated: dict) -> Customer:
    email = validated.get("email")
    if email and Customer.objects.filter(email=email).exists():
        raise BusinessRuleError("این ایمیل قبلاً ثبت شده است", 400)
    return Customer.objects.create(**validated)


def update_customer(customer_id: int, validated: dict) -> Customer:
    customer = get_customer(customer_id)
    email = validated.get("email")
    if email and email != customer.email and Customer.objects.filter(email=email).exists():
        raise BusinessRuleError("این ایمیل قبلاً ثبت شده است", 400)
    for key, value in validated.items():
        setattr(customer, key, value)
    customer.save()
    return customer


def delete_customer(customer_id: int) -> None:
    customer = get_customer(customer_id)
    # یادداشت‌ها با on_delete=CASCADE خودکار حذف می‌شوند
    customer.delete()


def list_notes(customer_id: int):
    get_customer(customer_id)  # اگر مشتری نباشد 404
    return list(CustomerNote.objects.filter(customer_id=customer_id).order_by("-created_at"))


def add_note(customer_id: int, validated: dict) -> CustomerNote:
    get_customer(customer_id)
    return CustomerNote.objects.create(customer_id=customer_id, **validated)


def crm_stats() -> dict:
    from django.db.models import Sum

    total = Customer.objects.count()
    active = Customer.objects.filter(status="active").count()
    vip = Customer.objects.filter(score__gte=80).count()
    total_spent = Customer.objects.aggregate(total=Sum("total_spent"))["total"] or 0
    return {"total": total, "active": active, "vip": vip, "inactive": total - active, "total_spent_sum": total_spent}


# ─── همگام‌سازی با سفارشات ───────────────────────────────────
def _score_for(total_orders: int, total_spent: int) -> int:
    """امتیاز وفاداری قطعی: پایه ۱۰ + ۱۰ به ازای هر سفارش + ۵ به ازای هر ۵۰ میلیون تومان خرید."""
    return max(5, min(100, 10 + total_orders * 10 + (total_spent // 50_000_000) * 5))


def _apply_order_stats(customer: Customer, orders) -> Customer:
    from django.utils import timezone

    items = list(orders)
    spent = sum(o.total_amount or 0 for o in items)
    count = len(items)
    last = max((o.created_at for o in items), default=None)
    name = (items[-1].customer_name or "").strip() if items else customer.name
    customer.total_orders = count
    customer.total_spent = spent
    customer.last_order = last.date().isoformat() if last else None
    customer.score = _score_for(count, spent)
    if name and name != customer.name:
        customer.name = name
    customer.save()
    return customer


def sync_customers_from_orders() -> dict:
    """بازسازی کامل آمار CRM از روی جدول سفارشات (idempotent).

    برای هر شماره تلفن، یک مشتری در CRM ساخته/به‌روزرسانی می‌شود و
    total_orders/total_spent/last_order/score از خودِ سفارشات محاسبه می‌گردد.
    """
    from collections import defaultdict

    from apps.orders.models import Order

    by_phone: dict[str, list] = defaultdict(list)
    for order in Order.objects.exclude(customer_phone="").order_by("created_at"):
        phone = (order.customer_phone or "").strip()
        if phone:
            by_phone[phone].append(order)

    created = updated = 0
    for phone, items in by_phone.items():
        customer = Customer.objects.filter(phone=phone).first()
        if customer is None:
            customer = Customer(
                name=(items[-1].customer_name or "مشتری").strip() or "مشتری",
                phone=phone,
                status="active",
                source="سفارش آنلاین",
            )
            created += 1
        else:
            updated += 1
        _apply_order_stats(customer, items)

    total_spent = sum(c.total_spent for c in Customer.objects.all()) if by_phone else 0
    return {"phones": len(by_phone), "created": created, "updated": updated, "total_spent_sum": total_spent}


def sync_customer_from_order(order) -> None:
    """همگام‌سازی فوری یک سفارش (پس از ثبت/بازسازی) — فقط آن شمارهٔ تلفن."""
    from apps.orders.models import Order

    phone = (getattr(order, "customer_phone", "") or "").strip()
    if not phone:
        return
    items = Order.objects.filter(customer_phone=phone).order_by("created_at")
    customer = Customer.objects.filter(phone=phone).first()
    if customer is None:
        customer = Customer(
            name=(order.customer_name or "مشتری").strip() or "مشتری",
            phone=phone,
            status="active",
            source="سفارش آنلاین",
        )
    _apply_order_stats(customer, items)
