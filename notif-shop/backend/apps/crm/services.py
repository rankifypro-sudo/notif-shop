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
    total = Customer.objects.count()
    active = Customer.objects.filter(status="active").count()
    vip = Customer.objects.filter(score__gte=80).count()
    return {"total": total, "active": active, "vip": vip, "inactive": total - active}
