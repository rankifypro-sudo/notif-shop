"""مدل پروموشن — کارت‌های تبلیغاتی فروشگاه با تایمر و افکت ورودی."""
from django.db import models

from apps.common.models import TimeStampModel


class Promo(TimeStampModel):
    title = models.CharField(max_length=255)
    subtitle = models.CharField(max_length=255, blank=True, null=True)
    tag = models.CharField(max_length=50, blank=True, null=True)
    cta_text = models.CharField(max_length=100, blank=True, null=True)
    cta_link = models.CharField(max_length=500, blank=True, null=True)
    image = models.CharField(max_length=500, blank=True, null=True)
    image_alt = models.CharField(max_length=255, blank=True, null=True)

    is_active = models.BooleanField(default=True)
    sort_order = models.IntegerField(default=0)

    # ظاهر (کلاس‌های Tailwind)
    bg_gradient = models.CharField(max_length=200, default="from-teal-900 via-teal-800 to-teal-900")
    title_color = models.CharField(max_length=200, default="from-yellow-300 via-orange-300 to-yellow-200")
    enter_effect = models.CharField(max_length=100, default="-translate-x-32")

    # تایمر
    show_timer = models.BooleanField(default=False)
    timer_hours = models.IntegerField(default=7)
    duration = models.IntegerField(default=5)

    class Meta:
        db_table = "promos"
        ordering = ["sort_order", "id"]

    def __str__(self) -> str:
        return self.title


class DiscountCode(TimeStampModel):
    """کد تخفیف سبد خرید (درصدی/مبلغی)."""

    TYPE_CHOICES = (
        ("percent", "درصدی"),
        ("amount", "مبلغی"),
    )

    code = models.CharField(max_length=50, unique=True, db_index=True)
    description = models.CharField(max_length=255, blank=True, default="")
    discount_type = models.CharField(max_length=10, choices=TYPE_CHOICES, default="percent")
    discount_value = models.IntegerField()                    # درصد (۰-۱۰۰) یا تومان
    min_total = models.BigIntegerField(default=0)             # حداقل مبلغ سبد برای اعمال
    max_uses = models.IntegerField(null=True, blank=True)     # None = نامحدود
    used_count = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)
    starts_at = models.DateTimeField(null=True, blank=True)   # شروع اعتبار (خالی = از همیشه)
    expires_at = models.DateTimeField(null=True, blank=True)  # پایان اعتبار (خالی = برای همیشه)
    # اگر پر شود، فقط همین مشتری CRM با شمارهٔ موبایلش می‌تواند استفاده کند (خالی = عمومی)
    customer = models.ForeignKey(
        "crm.Customer", on_delete=models.SET_NULL, blank=True, null=True,
        related_name="discount_codes", db_index=True,
    )

    class Meta:
        db_table = "discount_codes"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.code} ({self.discount_value}{'%' if self.discount_type == 'percent' else ' تومان'})"
