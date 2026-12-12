"""مدل کاربران — هم ادمین‌ها و هم مشتریان عادی."""
from django.db import models

from apps.common.models import TimeStampModel

# نقش‌های مجاز سیستم (هم‌راستا با پنل مدیریت فرانت)
VALID_ROLES = ["super_admin", "admin", "editor", "marketer", "support", "customer"]
ADMIN_ROLES = {"super_admin", "admin"}


class User(TimeStampModel):
    # ایمیل فقط برای ادمین‌ها اجباری است؛ مشتریان با کد تایید موبایل ثبت‌نام می‌کنند
    email = models.EmailField(max_length=255, unique=True, db_index=True, blank=True, null=True)
    first_name = models.CharField(max_length=100, blank=True, default="")
    last_name = models.CharField(max_length=100, blank=True, default="")
    full_name = models.CharField(max_length=255)
    phone = models.CharField(max_length=20, blank=True, null=True, unique=True, db_index=True)
    phone_verified = models.BooleanField(default=False)
    hashed_password = models.CharField(max_length=255)
    role = models.CharField(max_length=20, default="customer")
    is_active = models.BooleanField(default=True)
    is_admin = models.BooleanField(default=False)

    class Meta:
        db_table = "users"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.full_name} <{self.email}>"

    @property
    def is_authenticated(self) -> bool:
        """قرارداد جنگو/DRF — اشیای کاربر همیشه احرازشده‌اند (کاربر ناشناس None است)."""
        return True

    @property
    def is_anonymous(self) -> bool:
        return False


class Favorite(TimeStampModel):
    """علاقه‌مندی مشتری — هر جفت (کاربر، محصول) فقط یک‌بار ثبت می‌شود."""

    user = models.ForeignKey(User, related_name="favorites", on_delete=models.CASCADE, db_index=True)
    product = models.ForeignKey("products.Product", related_name="favorited_by",
                                on_delete=models.CASCADE, db_index=True)

    class Meta:
        db_table = "user_favorites"
        ordering = ["-created_at"]
        constraints = [
            models.UniqueConstraint(fields=["user", "product"], name="unique_user_favorite"),
        ]

    def __str__(self) -> str:
        return f"Fav({self.user_id} → {self.product_id})"
