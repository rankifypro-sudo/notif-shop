"""مدل پایه انتزاعی — شناسه + زمان ایجاد/به‌روزرسانی برای همهٔ جداول پروژه."""
from django.db import models


class TimeStampModel(models.Model):
    """همهٔ مدل‌های پروژه از این کلاس ارث می‌برند تا created_at/updated_at یکجا مدیریت شود."""

    id = models.BigAutoField(primary_key=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class SiteSetting(TimeStampModel):
    """تنظیمات سایت — کلید → مقدار JSON (تماس با ما، پیامک، بنر درباره ما و …)."""

    key = models.CharField(max_length=100, unique=True)
    value = models.JSONField(default=dict)

    class Meta:
        db_table = "site_settings"

    def __str__(self) -> str:
        return self.key
