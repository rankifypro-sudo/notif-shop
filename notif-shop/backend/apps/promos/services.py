"""منطق کسب‌وکار پروموشن‌ها."""
from apps.common.exceptions import BusinessRuleError
from apps.promos.models import Promo


def list_promos(active_only: bool = False):
    qs = Promo.objects.order_by("sort_order", "id")
    if active_only:
        qs = qs.filter(is_active=True)
    return list(qs)


def get_promo(promo_id: int) -> Promo:
    promo = Promo.objects.filter(pk=promo_id).first()
    if not promo:
        raise BusinessRuleError("پرومو یافت نشد", 404)
    return promo


def create_promo(validated: dict) -> Promo:
    return Promo.objects.create(**validated)


def update_promo(promo_id: int, validated: dict) -> Promo:
    promo = get_promo(promo_id)
    for key, value in validated.items():
        setattr(promo, key, value)
    promo.save()
    return promo


def toggle_promo(promo_id: int) -> Promo:
    promo = get_promo(promo_id)
    promo.is_active = not promo.is_active
    promo.save(update_fields=["is_active", "updated_at"])
    return promo


def delete_promo(promo_id: int) -> None:
    get_promo(promo_id).delete()


# ─── کد تخفیف ───────────────────────────────────────────────
import re
from datetime import datetime, timezone as _tz

from django.utils import timezone

from apps.promos.models import DiscountCode


def normalize_code(raw: str) -> str:
    return (raw or "").strip().upper()


def list_discount_codes():
    return list(DiscountCode.objects.select_related("customer").all())


def create_discount_code(validated: dict) -> DiscountCode:
    code = normalize_code(validated["code"])
    if not re.fullmatch(r"[A-Z0-9_\-]{3,50}", code):
        raise BusinessRuleError("کد تخفیف فقط می‌تواند شامل حروف انگلیسی، عدد، خط تیره و زیرخط باشد (حداقل ۳ کاراکتر)", 400)
    if DiscountCode.objects.filter(code__iexact=code).exists():
        raise BusinessRuleError("این کد تخفیف قبلاً ثبت شده است", 400)
    validated = {**validated, "code": code}
    return DiscountCode.objects.create(**validated)


def update_discount_code(code_id: int, validated: dict) -> DiscountCode:
    dc = get_discount_code(code_id)
    if "code" in validated:
        validated["code"] = normalize_code(validated["code"])
        if DiscountCode.objects.filter(code__iexact=validated["code"]).exclude(pk=dc.pk).exists():
            raise BusinessRuleError("این کد تخفیف قبلاً ثبت شده است", 400)
    for key, value in validated.items():
        setattr(dc, key, value)
    dc.save()
    return dc


def get_discount_code(code_id: int) -> DiscountCode:
    dc = DiscountCode.objects.filter(pk=code_id).first()
    if not dc:
        raise BusinessRuleError("کد تخفیف یافت نشد", 404)
    return dc


def toggle_discount_code(code_id: int) -> DiscountCode:
    dc = get_discount_code(code_id)
    dc.is_active = not dc.is_active
    dc.save(update_fields=["is_active", "updated_at"])
    return dc


def delete_discount_code(code_id: int) -> None:
    dc = get_discount_code(code_id)
    dc.delete()


def _discount_amount(dc: DiscountCode, total: int) -> int:
    if dc.discount_type == "percent":
        return int(total * dc.discount_value / 100)
    return min(dc.discount_value, total)


def validate_discount(code_raw: str, total: int, phone: str | None = None):
    """
    بررسی کد تخفیف نسبت به مبلغ سبد.
    خروجی: (discount_code_obj, discount_amount)
    در خطا BusinessRuleError با پیام فارسی می‌اندازد.
    اگر کد «مختص مشتری خاص» باشد، شمارهٔ موبایل باید با همان مشتری بخواند.
    """
    from apps.notifbot.fa import norm_mobile

    code = normalize_code(code_raw)
    if not code:
        raise BusinessRuleError("کد تخفیف را وارد کنید", 400)
    dc = DiscountCode.objects.select_related("customer").filter(code__iexact=code).first()
    if not dc:
        raise BusinessRuleError("کد تخفیف نامعتبر است", 400)
    if not dc.is_active:
        raise BusinessRuleError("این کد تخفیف غیرفعال شده است", 400)
    if dc.starts_at and timezone.now() < dc.starts_at:
        raise BusinessRuleError("این کد تخفیف هنوز فعال نشده است", 400)
    if dc.expires_at and dc.expires_at < timezone.now():
        raise BusinessRuleError("مهلت استفاده از این کد تخفیف تمام شده است", 400)
    if dc.customer_id:
        norm = norm_mobile(phone or "")
        owner = norm_mobile(dc.customer.phone or "") if dc.customer_id else ""
        if not norm:
            raise BusinessRuleError("این کد تخفیف اختصاصی است؛ شمارهٔ موبایل خود را وارد کنید", 400)
        if norm != owner:
            raise BusinessRuleError("این کد تخفیف مخصوص مشتری دیگری است", 400)
    if dc.max_uses is not None and dc.used_count >= dc.max_uses:
        raise BusinessRuleError("ظرفیت استفاده از این کد تخفیف تکمیل شده است", 400)
    if total < dc.min_total:
        raise BusinessRuleError(f"حداقل مبلغ سبد برای این کد {dc.min_total:,.0f} تومان است", 400)
    return dc, _discount_amount(dc, total)


def consume_discount(dc: DiscountCode) -> None:
    DiscountCode.objects.filter(pk=dc.pk).update(used_count=dc.used_count + 1)
