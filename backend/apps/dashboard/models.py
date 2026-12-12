"""آمار بازدید سایت — صفحهٔ دیده‌شده + زمان ماندگاری (تمبر).

یک رکورد به ازای هر «بازدید صفحهٔ» استورفرانت؛ بازدیدکننده با session_key
(شناسهٔ تصادفی در localStorage مرورگر) شمارش می‌شود. دول‌تایم با beacon جداگانه به‌روز می‌شود.
"""
from django.db import models

from apps.common.models import TimeStampModel


class PageView(TimeStampModel):
    path = models.CharField(max_length=300, db_index=True)
    session_key = models.CharField(max_length=64, db_index=True)
    dwell_ms = models.IntegerField(default=0)
    referrer = models.CharField(max_length=300, blank=True, default="")

    class Meta:
        db_table = "dashboard_page_views"
        indexes = [
            models.Index(fields=["created_at"], name="pageview_created_idx"),
            models.Index(fields=["path", "created_at"], name="pageview_path_idx"),
            models.Index(fields=["session_key", "created_at"], name="pageview_session_idx"),
        ]

    def __str__(self) -> str:
        return f"{self.path} @ {self.created_at:%Y-%m-%d %H:%M}"
