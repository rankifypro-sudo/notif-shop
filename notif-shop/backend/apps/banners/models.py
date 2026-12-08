"""مدل بنر — تصویر، جایگاه نمایش، ترتیب نمایش و آمار کلیک/نمایش."""
from django.db import models

from apps.common.models import TimeStampModel

# جایگاه‌های مجاز (سازگار با گزینه‌های ادمین فرانت: hero/sidebar_left/sidebar_right/promo
# + «sidebar» که در نسخهٔ قبلی API پذیرفته می‌شد)
VALID_PLACEMENTS = ("hero", "sidebar", "sidebar_left", "sidebar_right", "promo")


class Banner(TimeStampModel):
    title = models.CharField(max_length=255)
    subtitle = models.CharField(max_length=255, blank=True, null=True)
    image = models.CharField(max_length=500, default="")   # مسیر نسبی /uploads/banners/x.jpg
    link = models.CharField(max_length=500, blank=True, null=True)
    placement = models.CharField(max_length=50, default="hero")
    sort_order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)

    # سئو
    alt_text = models.CharField(max_length=255, blank=True, null=True)
    description = models.TextField(blank=True, null=True)

    # آمار
    clicks = models.IntegerField(default=0)
    impressions = models.IntegerField(default=0)

    class Meta:
        db_table = "banners"
        ordering = ["sort_order", "id"]

    def __str__(self) -> str:
        return self.title
