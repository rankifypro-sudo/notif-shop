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
            specs_map = {
                "samsung-galaxy-s25": [("برند", "سامسونگ"), ("سیستم عامل", "اندروید ۱۵ (One UI 7)"), ("حافظه داخلی", "۲۵۶ گیگابایت"),
                                        ("رم", "۸ گیگابایت"), ("دوربین", "۵۰ + ۱۰ + ۱۲ مگاپیکسل"), ("باتری", "۴۰۰۰ میلی‌آمپر"), ("گارانتی", "۱۸ ماهه معتبر")],
                "xiaomi-redmi-note-14": [("برند", "شیائومی"), ("سیستم عامل", "HyperOS (اندروید ۱۵)"), ("حافظه داخلی", "۲۵۶ گیگابایت"),
                                          ("رم", "۸ گیگابایت"), ("دوربین", "۱۲۵ + ۸ مگاپیکسل"), ("باتری", "۵۱۱۰ میلی‌آمپر"), ("گارانتی", "۱۸ ماهه")],
                "anker-soundcore-r50i": [("برند", "انکر"), ("نوع", "هندزفری بلوتوثی TWS"), ("درایور", "۱۱ میلی‌متری"),
                                          ("باتری", "تا ۲۴ ساعت با کیس"), ("ضدآب", "IPX7"), ("ارزش نویز", "ANC غیر فعال"), ("گارانتی", "۱۸ ماهه")],
                "anker-powercore-20000": [("برند", "انکر"), ("ظرفیت", "۲۰۰۰۰ میلی‌آمپر"), ("خروجی", "۲ × USB-A + ۱ × USB-C (۲۲.۵ وات)"),
                                           ("فناوری", "PowerIQ + VoltageBoost"), ("ورودی", "USB-C درگاه سریع"), ("گارانتی", "۱۸ ماهه")],
                "usb-charger-65w": [("برند", "نوتیف"), ("توان خروجی", "۶۵ وات GaN"), ("درگاه‌ها", "دو USB-C + یک USB-A"),
                                     ("سازگاری", "PD / QC ۳.۰ / PPS"), ("ولتاژ ورودی", "۱۰۰–۲۴۰ ولت"), ("گارانتی", "۱۲ ماهه")],
                "iphone-16-silicone-case": [("سازگار با", "آیفون ۱۶"), ("جنس", "سیلیکون مایع + میکروفیبر"), ("ویژگی", "ضد ضربه + سازگار با MagSafe"),
                                             ("وزن", "۲۸ گرم"), ("گارانتی", "اصالت کالا")],
            }
            brand_map = {
                "samsung-galaxy-s25": "Samsung", "xiaomi-redmi-note-14": "Xiaomi",
                "anker-soundcore-r50i": "Anker", "anker-powercore-20000": "Anker",
                "usb-charger-65w": "Notif", "iphone-16-silicone-case": "Apple",
            }
            for name, slug, price, cat_slug, badge in samples:
                Product.objects.create(
                    name=name, slug=slug, price=price, stock=25,
                    category=cat.get(cat_slug), badge=badge, brand=brand_map.get(slug),
                    specs=[{"name": k, "value": v} for k, v in specs_map.get(slug, [])],
                    is_active=True, is_featured=badge is not None, is_new=badge == "🔥 جدید",
                    description=DEMO_DESCRIPTION,
                    full_description=DEMO_FULL_DESCRIPTION.format(name=name),
                )
            self.stdout.write(self.style.SUCCESS("✓ محصولات نمونه ساخته شدند (۶ عدد)"))
        else:
            # سازگاری با دیتابیس‌های قدیمی: تکمیل specs/برند خالی
            fallback_specs = {
                "samsung-galaxy-s25": ("Samsung", [("برند", "سامسونگ"), ("سیستم عامل", "اندروید ۱۵ (One UI 7)"), ("حافظه داخلی", "۲۵۶ گیگابایت"), ("رم", "۸ گیگابایت"), ("دوربین", "۵۰ + ۱۰ + ۱۲ مگاپیکسل"), ("باتری", "۴۰۰۰ میلی‌آمپر"), ("گارانتی", "۱۸ ماهه معتبر")]),
                "xiaomi-redmi-note-14": ("Xiaomi", [("برند", "شیائومی"), ("سیستم عامل", "HyperOS (اندروید ۱۵)"), ("حافظه داخلی", "۲۵۶ گیگابایت"), ("رم", "۸ گیگابایت"), ("دوربین", "۱۲۵ + ۸ مگاپیکسل"), ("باتری", "۵۱۱۰ میلی‌آمپر"), ("گارانتی", "۱۸ ماهه")]),
                "anker-soundcore-r50i": ("Anker", [("برند", "انکر"), ("نوع", "هندزفری بلوتوثی TWS"), ("درایور", "۱۱ میلی‌متری"), ("باتری", "تا ۲۴ ساعت با کیس"), ("ضدآب", "IPX7"), ("گارانتی", "۱۸ ماهه")]),
                "anker-powercore-20000": ("Anker", [("برند", "انکر"), ("ظرفیت", "۲۰۰۰۰ میلی‌آمپر"), ("خروجی", "۲ × USB-A + ۱ × USB-C (۲۲.۵ وات)"), ("فناوری", "PowerIQ + VoltageBoost"), ("ورودی", "USB-C درگاه سریع"), ("گارانتی", "۱۸ ماهه")]),
                "usb-charger-65w": ("Notif", [("برند", "نوتیف"), ("توان خروجی", "۶۵ وات GaN"), ("درگاه‌ها", "دو USB-C + یک USB-A"), ("سازگاری", "PD / QC ۳.۰ / PPS"), ("ولتاژ ورودی", "۱۰۰–۲۴۰ ولت"), ("گارانتی", "۱۲ ماهه")]),
                "iphone-16-silicone-case": ("Apple", [("سازگار با", "آیفون ۱۶"), ("جنس", "سیلیکون مایع + میکروفیبر"), ("ویژگی", "ضد ضربه + سازگار با MagSafe"), ("وزن", "۲۸ گرم"), ("گارانتی", "اصالت کالا")]),
            }
            filled = 0
            for slug, (brand, pairs) in fallback_specs.items():
                p = Product.objects.filter(slug=slug).first()
                if p and not (p.specs or []):
                    p.specs = [{"name": k, "value": v} for k, v in pairs]
                    if not p.brand:
                        p.brand = brand
                    p.save(update_fields=["specs", "brand", "updated_at"])
                    filled += 1
            if filled:
                self.stdout.write(self.style.SUCCESS(f"✓ مشخصات فنی برای {filled} محصول قدیمی تکمیل شد"))
            else:
                self.stdout.write("• محصولات از قبل موجودند؛ دست‌نخورده ماندند")

        # توضیحات بلند برای نمایش حالت «مشاهده بیشتر» در صفحه محصول
        DEMO_DESCRIPTION = """گوشی‌های این ردیف با گارانتی معتبر شرکتی، مهلت ۷ روز بازگشت کالا و اصالت ۱۰۰٪ در فروشگاه نوتیف عرضه می‌شوند. بسته‌بندی شامل شارژر، کابل و مستندات اصلی است و همه‌ی دستگاه‌ها پلمپ و تست‌شده تحویل داده می‌شوند.

خرید از نوتیف یعنی قیمت منصفانه، مشاوره پیش از خرید، ارسال سریع به سراسر کشور و پشتیبانی آنلاین در «بله» — هر سوالی داشتید، همین‌جا در چت سایت جواب می‌گیریم."""

        DEMO_FULL_DESCRIPTION = """{name} را با یکی از منحصربه‌فردترین تجربه‌های کار با گوشی‌های هوشمند امتحان کنید. دوربین باکیفیت برای عکاسی در شب و روز، نمایشگری درخشان و روان برای مطالعه و بازی، و سخت‌افزاری پرقدرت که هیچ کاری برایش سخت نیست.

باتری با مدیریت مصرف هوشمند یک روز کامل را برایتان می‌گذراند و شارژ سریع، وقت‌تان را نمی‌گیرد. کیفیت ساخت بالاست و طراحی خوش‌دست آن، استفاده‌ی طولانی‌مدت را دلچسب می‌کند.

همه‌ی محصولات نوتیف با گارانتی معتبر، اصالت کالا و مهلت ۷ روز بازگشت بدون قیدوبند ارائه می‌شوند. ارسال سریع به سراسر کشور، بسته‌بندی ایمن و پشتیبانی ۲۴ ساعته در چت سایت و «بله»، خیال‌تان را از هر جهت راحت می‌کند."""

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
