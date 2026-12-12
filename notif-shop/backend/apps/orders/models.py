"""مدل‌های اپ سفارشات: Order و OrderItem."""
import enum

from django.db import models

from apps.common.models import TimeStampModel


class OrderStatus(str, enum.Enum):
    pending = "pending"
    processing = "processing"
    delivered = "delivered"
    cancelled = "cancelled"


VALID_STATUSES = tuple(s.value for s in OrderStatus)

# روش‌های ارسال مجاز و برچسب فارسی آن‌ها
SHIPPING_METHODS = ("courier", "post", "tipax")
SHIPPING_METHOD_FA = {"courier": "پیک در رشت", "post": "پست سراسری", "tipax": "تیپاکس"}

# روش‌های پرداخت مجاز و برچسب فارسی آن‌ها
PAYMENT_METHODS = ("online", "torobpay", "card", "cod")
PAYMENT_METHOD_FA = {
    "online": "درگاه پرداخت بانکی",
    "torobpay": "ترب پی (اقساطی)",
    "card": "کارت به کارت",
    "cod": "پرداخت در محل",
}


class Order(TimeStampModel):
    order_number = models.CharField(max_length=20, unique=True, db_index=True)
    customer_name = models.CharField(max_length=255)
    customer_phone = models.CharField(max_length=20)
    customer_address = models.CharField(max_length=500, blank=True, null=True)
    customer_postal_code = models.CharField(max_length=10, blank=True, null=True)
    shipping_method = models.CharField(max_length=20, default="post", db_index=True)
    shipping_cost = models.BigIntegerField(default=0)
    payment_method = models.CharField(max_length=20, default="online", db_index=True)
    total_amount = models.BigIntegerField()
    discount_code = models.CharField(max_length=50, blank=True, null=True)
    discount_amount = models.BigIntegerField(default=0)
    status = models.CharField(max_length=20, default=OrderStatus.pending.value, db_index=True)
    # تیپاکس (ای‌تیپاکس) — در صورت فعال بودن «ثبت خودکار»، پس از ثبت سفارش توسط سرویس تیپاکس پر می‌شوند
    tipax_order_id = models.CharField(max_length=64, blank=True, default="")
    tipax_trace_code = models.CharField(max_length=64, blank=True, default="")
    tipax_sync_error = models.TextField(blank=True, default="")

    user = models.ForeignKey(
        "users.User", on_delete=models.SET_NULL, blank=True, null=True, related_name="orders"
    )

    class Meta:
        db_table = "orders"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.order_number


class OrderItem(TimeStampModel):
    quantity = models.IntegerField(default=1)
    price = models.BigIntegerField()

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(
        "products.Product", on_delete=models.SET_NULL, blank=True, null=True, related_name="order_items"
    )

    class Meta:
        db_table = "order_items"

    def __str__(self) -> str:
        return f"{self.order_id} × {self.product_id}"

    # نام/تصویر محصول برای نمایش در فرانت (از رابطه خوانده می‌شود، ستون جداگانه ندارد)
    @property
    def product_name(self):
        return self.product.name if self.product_id and self.product else None

    @property
    def product_image(self):
        return self.product.image if self.product_id and self.product else None
