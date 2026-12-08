"""
دستور `manage.py seed_demo` — دادهٔ پایهٔ محیط توسعه/دمو را می‌سازد (idempotent):

- کاربر ادمین پیش‌فرض (ADMIN_EMAIL/ADMIN_PASSWORD در .env؛ پیش‌فرض: admin@notif-shop.ir / admin123456)
- چند دسته‌بندی پرکاربرد
- چند محصول نمونه + چند بنر/پرومو/نوشتهٔ وبلاگ (فقط اگر جدول‌ها خالی باشند)

در production با --skip-demo می‌توان فقط ادمین/دسته‌ها را ساخت.
"""
import os

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.auth.services import hash_password
from apps.users.models import User
from apps.products.models import Category, Product
from apps.banners.models import Banner
from apps.promos.models import Promo, DiscountCode
from apps.blog.models import BlogPost, BlogCategory, BlogTag


class Command(BaseCommand):
    help = "دادهٔ پایهٔ توسعه/دمو را می‌سازد (idempotent)."

    def add_arguments(self, parser):
        parser.add_argument("--skip-demo", action="store_true",
                            help="فقط ادمین و دسته‌های پایه را بساز؛ دادهٔ نمونه نساز")

    @transaction.atomic
    def handle(self, *args, **options):
        # ─── ادمین پیش‌فرض ───
        admin_email = settings.ADMIN_EMAIL
        admin, created = User.objects.get_or_create(
            email=admin_email,
            defaults={
                "full_name": settings.ADMIN_FULL_NAME,
                "hashed_password": hash_password(settings.ADMIN_PASSWORD),
                "is_admin": True,
                "role": "super_admin",
                "is_active": True,
            },
        )
        if created:
            self.stdout.write(self.style.SUCCESS(f"✓ ادمین ساخته شد: {admin_email}"))
        else:
            self.stdout.write(f"• ادمین از قبل موجود است: {admin_email}")

        # ─── دسته‌بندی‌های پایه ───
        categories = [
            ("موبایل", "mobile", "smartphone", 45),
            ("هندزفری", "headphones", "headphones", 65),
            ("پاوربانک", "powerbank", "battery-charging", 30),
            ("شارژر و کابل", "charger-cable", "plug-zap", 28),
            ("قاب و گلس", "case-glass", "shield", 38),
            ("لوازم جانبی", "accessories", "package", 52),
        ]
        for name, slug, icon, count in categories:
            Category.objects.get_or_create(
                slug=slug,
                defaults={"name": name, "icon": icon, "product_count": count},
            )
        self.stdout.write(self.style.SUCCESS("✓ دسته‌بندی‌های پایه آماده‌اند"))

        if options["skip_demo"]:
            self.stdout.write("پایان (بدون دادهٔ نمونه).")
            return

        # ─── محصولات نمونه (فقط اگر جدولی خالی باشد) ───
        if not Product.objects.exists():
            cat = {c.slug: c for c in Category.objects.all()}
            samples = [
                ("گوشی موبایل سامسونگ Galaxy S25", "samsung-galaxy-s25", 52_000_000, "mobile", "🏆 پرفروش"),
                ("گوشی موبایل شیائومی Redmi Note 14", "xiaomi-redmi-note-14", 18_500_000, "mobile", "🔥 جدید"),
                ("هندزفری بلوتوثی انکر Soundcore R50i", "anker-soundcore-r50i", 2_850_000, "headphones", None),
                ("پاوربانک انکر 20000 میلی‌آمپر", "anker-powercore-20000", 3_400_000, "powerbank", "⚡ پرفروش"),
                ("شارژر سریع دیواری 65 وات", "usb-charger-65w", 1_250_000, "charger-cable", None),
                ("قاب سیلیکونی آیفون 16", "iphone-16-silicone-case", 450_000, "case-glass", None),
            ]
            for name, slug, price, cat_slug, badge in samples:
                Product.objects.create(
                    name=name, slug=slug, price=price, stock=25,
                    category=cat.get(cat_slug), badge=badge,
                    is_active=True, is_featured=badge is not None, is_new=badge == "🔥 جدید",
                    description=f"{name} با بهترین قیمت و گارانتی اصالت کالا در فروشگاه نوتیف.",
                )
            self.stdout.write(self.style.SUCCESS("✓ محصولات نمونه ساخته شدند (۶ عدد)"))
        else:
            self.stdout.write("• محصولات از قبل موجودند؛ دست‌نخورده ماندند")

        # ─── بنرها ───
        if not Banner.objects.exists():
            Banner.objects.create(title="پیشنهاد ویژه نوتیف", subtitle="تا ۳۰٪ تخفیف روی صدها کالا",
                                  placement="hero", sort_order=0, is_active=True,
                                  image="/images/hero-mobile.jpg",
                                  link="/products", alt_text="پیشنهاد ویژه نوتیف")
            Banner.objects.create(title="هندزفری‌های ویژه", subtitle="صدای بی‌نظیر با گارانتی",
                                  placement="hero", sort_order=1, is_active=True,
                                  image="/images/hero-earbuds.jpg",
                                  link="/products?category=headphones", alt_text="هندزفری بلوتوثی")
            self.stdout.write(self.style.SUCCESS("✓ بنرهای نمونه ساخته شدند"))
        else:
            self.stdout.write("• بنرها از قبل موجودند؛ دست‌نخورده ماندند")

        # ─── کدهای تخفیف نمونه ───
        for code, desc, dtype, dvalue, min_total in [
            ("NOTAF10", "۱۰٪ تخفیف همهٔ سبدها", "percent", 10, 0),
            ("NOTAF100K", "۱۰۰٬۰۰۰ تومان تخفیف سبدهای بالای ۵۰۰٬۰۰۰", "amount", 100_000, 500_000),
        ]:
            DiscountCode.objects.get_or_create(
                code=code,
                defaults={"description": desc, "discount_type": dtype,
                          "discount_value": dvalue, "min_total": min_total, "is_active": True},
            )
        self.stdout.write(self.style.SUCCESS("✓ کدهای تخفیف نمونه آماده‌اند (NOTAF10، NOTAF100K)"))

        # ─── پروموشن‌ها ───
        if not Promo.objects.exists():
            Promo.objects.create(title="جشنواره فروش ویژه", subtitle="تا پایان هفته",
                                 cta_text="مشاهده تخفیف‌ها", cta_link="/products",
                                 is_active=True, sort_order=0, show_timer=True, timer_hours=7)
            self.stdout.write(self.style.SUCCESS("✓ پروموشن نمونه ساخته شد"))

        # ─── وبلاگ ───
        if not BlogPost.objects.exists():
            cat, _ = BlogCategory.objects.get_or_create(name="راهنمای خرید", slug="buying-guide")
            BlogTag.objects.get_or_create(name="گوشی موبایل", slug="smartphone")
            BlogPost.objects.create(
                title="راهنمای خرید گوشی موبایل در سال ۱۴۰۴",
                slug="buy-phone-guide-1404",
                excerpt="مهم‌ترین نکات هنگام خرید گوشی موبایل چیست؟",
                content=("خرید گوشی موبایل قبل از هر چیز به نیاز شما بستگی دارد. "
                         "اگر عکاسی برایتان مهم است… " * 20),
                is_published=True, category=cat.name,
                tags=["گوشی موبایل"], read_time="۸ دقیقه",
                meta_title="راهنمای خرید گوشی موبایل ۱۴۰۴ | فروشگاه نوتیف",
                meta_description="با نکات کلیدی خرید گوشی در سال ۱۴۰۴ آشنا شوید؛ مقایسه قیمت و مشخصات بهترین گوشی‌های بازار.",
                focus_keyword="خرید گوشی موبایل",
                og_title="راهنمای خرید گوشی موبایل", og_description="نکات خرید گوشی در ۱۴۰۴",
            )
            self.stdout.write(self.style.SUCCESS("✓ نوشتهٔ وبلاگ نمونه ساخته شد"))

        self.stdout.write(self.style.SUCCESS("Seed کامل شد."))
