"""مدل کد تایید موبایل (OTP)."""
from django.db import models

from apps.common.models import TimeStampModel


class OtpCode(TimeStampModel):
    """کد تایید یکبارمصرف برای ورود/ثبت‌نام با موبایل."""

    phone = models.CharField(max_length=20, db_index=True)
    code_hash = models.CharField(max_length=64)           # sha256 کد — کد خام ذخیره نمی‌شود
    purpose = models.CharField(max_length=20, default="login")  # login | register
    attempts = models.IntegerField(default=0)              # تعداد تلاش‌های ناموفق
    expires_at = models.DateTimeField()
    consumed = models.BooleanField(default=False)

    class Meta:
        db_table = "otp_codes"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"OTP({self.phone}, {self.purpose})"
