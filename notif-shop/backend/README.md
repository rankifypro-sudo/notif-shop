# 🐍 Notif Shop — Backend API v3 (Django + DRF)

بک‌اند فروشگاه نوتیف با **Django 5 + Django REST Framework + PostgreSQL + Redis** — بازنویسی کامل از FastAPI به جنگو (قرارداد API بدون تغییر: مسیرها، شکل پاسخ‌ها و پیام‌های فارسی دقیقاً مطابق نسخهٔ قبلی‌اند تا فرانت Next.js بدون هیچ تغییری به کار خود ادامه دهد).

## 🏗️ معماری

```
backend/
├── manage.py
├── requirements.txt          # همه وابستگی‌ها
├── Dockerfile                # ایمیج بک‌اند (gunicorn)
├── docker-compose.yml        # Postgres + Redis + Backend
├── .env.example              # الگوی متغیرهای محیطی
├── conftest.py               # fixtureهای تست (pytest-django)
├── pytest.ini
├── config/                   # تنظیمات پروژه (settings/urls/wsgi/asgi)
├── apps/
│   ├── common/               # مدل پایه (زمان)، استثناها، مجوزها، کش، آپلود، health/uploads
│   ├── auth/                 # لاگین JWT (PyJWT) — بدون django.contrib.auth
│   ├── users/                # کاربران و نقش‌ها
│   ├── products/             # محصولات + دسته‌بندی‌ها + متغیرها
│   ├── orders/               # سفارشات
│   ├── banners/              # بنرها + آمار کلیک/نمایش (کش)
│   ├── promos/               # پروموشن‌ها
│   ├── blog/                 # مقالات + دسته/برچسب مقاله
│   ├── crm/                  # مشتریان + یادداشت‌ها
│   ├── dashboard/            # آمار تجمیعی (کش)
│   └── seo/                  # امتیاز سئو (بدون مدل — فقط سرویس)
```

هر اپ از این فایل‌ها تشکیل می‌شود:

| فایل | مسئولیت |
|------|---------|
| `models.py` | جدول‌های دیتابیس (ORM جنگو) |
| `serializers.py` | اعتبارسنجی ورودی/خروجی (DRF serializers) |
| `services.py` | منطق کسب‌وکار |
| `views.py` | endpointهای HTTP (نازک — منطق در services) |
| `urls.py` | مسیرها |
| `tests/test_<app>.py` | تست‌های خودکار اپ |

## 🚀 اجرا

### حالت ۱: داکر (پیشنهادی — Postgres + Redis)
```bash
cd backend
docker compose up -d db redis   # فقط دیتابیس و کش (بک‌اند محلی)
# یا همه چیز با هم:
docker compose up -d            # db + redis + backend روی پورت 8000
```

### حالت ۲: محلی (sqlite — بدون هیچ سرویس جانبی)
```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # اختیاری؛ پیش‌فرض sqlite محلی است
python manage.py migrate
python manage.py seed_demo      # ساخت ادمین + دسته‌ها + دادهٔ نمونه (idempotent)
python manage.py runserver 0.0.0.0:8000
```

سلامت سرویس: `http://localhost:8000/health` — ریشه: `http://localhost:8000/`

### ادمین پیش‌فرض
ایمیل `admin@notif-shop.ir` / رمز `admin123456` (قابل تغییر در `.env`) — با `python manage.py seed_demo` ساخته می‌شود.
نقش این حساب **super_admin** است (مالک فروشگاه).

### پیامک و کد تایید (OTP)
ورود/ثبت‌نام مشتریان با کد یکبارمصرف ۵ رقمی است (انقضای ۵ دقیقه، محدودیت ۱ کد در هر ۶۰ ثانیه، حداکثر ۵ تلاش).
رفتار ارسال با متغیر محیطی کنترل می‌شود:

| متغیر | پیش‌فرض | توضیح |
|-------|---------|-------|
| `SMS_DRIVER` | `console` | `console`: کد در کنسول/لاگ چاپ و در پاسخ API هم برگردانده می‌شود (`dev_code`) — فقط برای توسعه. `kavenegar` / `smsir`: ارسال واقعی |
| `KAVENEGAR_API_KEY` | — | کلید API کاوه‌نگار (وقتی `SMS_DRIVER=kavenegar`) |
| `KAVENEGAR_SENDER` | — | شمارهٔ خط فرستنده کاوه‌نگار |
| `SMSIR_API_KEY` | — | کلید API sms.ir (هدر `X-API-KEY`) — وقتی `SMS_DRIVER=smsir` |
| `SMSIR_LINE_NUMBER` | — | شماره خط اپراتور sms.ir برای ارسال گروهی (buld/order notices) — عددی |
| `SMSIR_TEMPLATE_ID` | — | شناسه قالب تأیید sms.ir برای OTP (خط خدماتی، عبور از بلک‌لیست) — عددی |

در حالت واقعی (`kavenegar`/`smsir`) اگر ارسال شکست بخورد، خطای 502 فارسی برمی‌گردد و **کد هرگز در پاسخ نمایش داده نمی‌شود**.
با `SMS_DRIVER=smsir` و تنظیم `SMSIR_TEMPLATE_ID`، پیامک‌های OTP از مسیر `POST /v1/send/verify` sms.ir با پارامتر `CODE` ارسال می‌شوند؛
اعلان‌های سفارش (ثبت/لغو) و سایر پیام‌های مشتری از مسیر `POST /v1/send/bulk` با `SMSIR_LINE_NUMBER` ارسال می‌شوند.
مستندات: <https://sms.ir/rest-api/>

### بازوی بله «فروشندهٔ بی‌نظیر» + اعلان سفارش به بله + پیامک مشتری
**راه اصلی تنظیم بله، پنل مدیریت است** («فروشندهٔ بی‌نظیر ← بازوی بله»): توکن بازوی بله را وارد کنید، «تست اتصال» و «ثبت وبهوک بله» را بزنید — وبهوک با secret تصادفی مسیر ثبت می‌شود (`https://<host>/api/v1/notifbot/bale/<secret>`). با فعال‌سازی:
1. مشتریان در اپ بله با «فروشندهٔ بی‌نظیر» گفتگو می‌کنند (همان موتور، دانش و پیشنهادهای سایت).
2. گفتگوی زندهٔ سایت برای ادمین‌های تلگرام و بله ارسال می‌شود (Reply ادمین → همان چت سایت).
3. سفارش‌های جدید/لغوشده به چت/کانال بله ارسال می‌شود (`notifbot_bale_notify_chat`).

جدول متغیرها (فقط برای توسعه محلی؛ در تولید از پنل استفاده کنید):

| متغیر | پیش‌فرض | توضیح |
|-------|---------|-------|
| `SITE_URL` | `https://notif-shop.ir` | مبنای لینک‌های مطلق در دکمه‌ها/منابع پیام‌های بله |
| `BALE_BOT_TOKEN` | — | توکن بازوی بله (fallback برای تنظیمات پنل) |
| `BALE_API_BASE` | `https://tapi.bale.ai` | مبنای API بله |
| `BALE_ORDER_CHAT_ID` | — | صرفاً fallback: شناسهٔ چت هدف اعلان سفارش اگر در پنل تنظیم نشده باشد |

نکته: `chat_id` چت‌های گروهی در بله منفی است؛ بعد از افزودن ربات به گروه، با ارسال یک پیام و صدا زدن `getUpdates` شناسه را پیدا کنید.

### کد تخفیف (DiscountCode)
- مدل `discount_codes` با `discount_type` = `percent` یا `amount`، `min_total`، `max_uses`، `expires_at`، `used_count`.
- **عمومی:** `POST /promos/codes/validate` با `{"code": "NOTAF10", "total": 1000000}` → مبلغ تخفیف و `final_total`.
- **ادمین:** `GET/POST /promos/codes`، `PUT/DELETE /promos/codes/{id}`، `PATCH /promos/codes/{id}/toggle`.
- در ثبت سفارش می‌توان `discount_code` فرستاد؛ تخفیف به‌صورت اتمیک اعمال و مصرف (`used_count`) می‌شود.
- دو کد نمونه با `seed_demo` ساخته می‌شوند: `NOTAF10` (۱۰٪) و `NOTAF100K` (۱۰۰ هزار تومان، حداقل سبد ۵۰۰ هزار).
- تست‌ها: `apps/orders/tests/test_orders.py` (اعمال درصد/مبلغ، رد کد نامعتبر، حداقل سبد، endpoint اعتبارسنجی).

### نوتیف بات (دستیار هوشمند فروشگاه)
چت هوش مصنوعی/پشتیبانی قدیمی (`/crm/chat/*`) **به‌طور کامل حذف شد**؛ جای آن را اپ مستقل `notifbot` گرفته که پورت بومی همان ویجت «نوتیف بات» است (Shadow DOM + بک‌اند Django):

| مسیر | شرح |
|------|-----|
| `GET /notifbot/config` | پیکربندی عمومی ویجت (رنگ/آیکون/موقعیت/فلگ گفتگوی زنده؛ «فروشندهٔ بی‌نظیر») — بدون راز |
| `POST /notifbot/chat` | گفتگو با موتور قوانین + RAG (دانش محصولات/بلاگ) و اختیاری LLM — نرخ‌محدود per-IP |
| `POST /notifbot/feedback` | ثبت بازخورد 👍/👎 |
| `GET /notifbot/health` | سلامت موتور (ادمین) |
| `POST /notifbot/live/start` `POST /notifbot/live/send` `GET /notifbot/live/poll` | گفتگوی زنده با ادمین (پل تلگرام) |
| `POST /notifbot/tg` | وب‌هوک ربات تلگرام (بررسی `X-Telegram-Bot-Api-Secret-Token`) |
| `POST /notifbot/bale/<secret>` | وب‌هوک بازوی بله «فروشندهٔ بی‌نظیر» (secret تصادفی در مسیر — بله از هدر پشتیبانی نمی‌کند) |
| `GET/PUT /notifbot/admin/*` | آمار، همگام‌سازی دانش، سرنخ‌ها، لاگ گفتگوها، تست LLM، ثبت وب‌هوک تلگرام، تست و ثبت وب‌هوک بله (ادمین) |

| متغیر/تنظیم | پیش‌فرض | توضیح |
|-------|---------|-------|
| `notifbot_enabled` | `true` | کلید اصلی ویجت (قابل‌ویرایش از پنل «فروشندهٔ بی‌نظیر» در سایدبار) |
| `notifbot_icon` | `bag` | آیکون دکمه (۱۶ آیکون آماده در پنل «فروشندهٔ بی‌نظیر») |
| `notifbot_api_key` | خالی | کلید LLM سازگار با OpenAI (پاسخ‌های هوشمند؛ بدون LLM هم موتور قوانین + RAG کار می‌کند) |
| `notifbot_tg_token` | خالی | توکن ربات تلگرام ادمین (گفتگوی زنده) — هرگز عمومی نمی‌شود |
| `notifbot_tg_admins` | خالی | Chat ID ادمین‌های تلگرام (گفتگوی زنده) |
| `notifbot_tg_secret` | خالی | Secret وبهوک تلگرام (خودکار هنگام ثبت وبهوک تولید می‌شود) |
| `notifbot_bale_enabled` | `false` | فعال‌سازی مشتری‌گفتگو در اپ بله (بازوی «فروشندهٔ بی‌نظیر») |
| `notifbot_bale_token` | خالی | توکن بازوی بله از BotFather بله |
| `notifbot_bale_admins` | خالی | Chat ID ادمین‌های بله (اعلان‌های گفتگوی زنده؛ گروه `g-*` هم پشتیبانی می‌شود) |
| `notifbot_bale_webhook_secret` | خالی | رمز مسیر وبهوک بله (تولید خودکار هنگام «ثبت وبهوک بله») |
| `notifbot_bale_live_enabled` | `false` | ارسال پیام‌های گفتگوی زندهٔ سایت برای ادمین‌های بله |
| `notifbot_bale_notify_enabled` | `false` | اعلان سفارش‌های جدید/لغوشده به چت/کانال بله |
| `notifbot_bale_notify_chat` | خالی | شناسهٔ چت/کانال مقصد اعلان سفارش |

دانش ویجت با `python manage.py notifbot_sync` از روی محصولات/بلاگ ساخته می‌شود (BM25 + تکه‌بندی خودکار).
مدل‌ها در `notifbot_*` (lead/chatlog/kbchunk/livevisitor/livemessage/livemap) — اپ CRM دیگر جدولی برای چت ندارد (migration `crm.0003` جداول را حذف می‌کند). مدل `Booking` کاملاً حذف شده است (migration `notifbot.0002`).

### مشخصات فنی محصول (specs)
- فیلد جدید `Product.specs` (JSON): `[{"name": "حافظه داخلی", "value": "۲۵۶ گیگابایت"}]` — در `GET /products/<slug>` و `POST/PUT /products` پذیرفته می‌شود.
- خروجی محصول همچنین `full_description` را برمی‌گرداند (صفحهٔ محصول از آن برای حالت «مشاهده بیشتر» استفاده می‌کند).
- `seed_demo` نمونه‌ها را برای ۶ محصول دمو (سامسونگ/شیائومی/انکر/…) می‌سازد؛ روی دیتابیس‌های قدیمی، فقط specs/برند/`full_description` خالی را تکمیل می‌کند.

### علاقه‌مندی‌های هر مشتری
- ایزولهٔ کامل per-user: `GET/POST /users/favorites` و `DELETE /users/favorites/{product_id}` — هر مشتری فقط علاقه‌مندی‌های خودش را می‌بیند (تست‌های ایزولهٔ دوکاربره در `apps/users/tests/test_users.py`). ورودی `POST` با `product_id` عددی اعتبارسنجی می‌شود (عدد نامعتبر → ۴۲۲).

## 🧪 تست‌ها
```bash
pytest                 # ۵۴ تست؛ دیتابیس تست ایزولهٔ pytest-django (بدون نیاز به Docker)
```

## 🔌 اتصال فرانت
فرانت (Next.js) از طریق پروکسی Next به همین API وصل می‌شود:
مسیر `/api/v1/*` → `API_INTERNAL_URL` (پیش‌فرض `http://localhost:8000`).
جزئیات در `../frontend/README.md`.

## 📋 خلاصه API (پیشوند `/api/v1`)

| گروه | مسیرها |
|------|--------|
| auth | `POST /auth/login` (ادمین)، `GET /auth/me`، `PUT /auth/me/update` (ویرایش نام)، `POST /auth/request-otp`، `POST /auth/register` (ثبت‌نام مشتری با کد)، `POST /auth/login-otp` (ورود مشتری با کد)، `POST /auth/logout` |
| users | `GET/POST /users`، `GET/PUT/DELETE /users/{id}`، `PATCH /users/{id}/toggle` — فقط ادمین، **به‌اضافهٔ `GET/POST /users/favorites` و `DELETE /users/favorites/{product_id}` (علاقه‌مندی‌های مشتری)** |
| products | `GET/POST /products`، `GET/PUT/DELETE /products/{idOrSlug}`، `POST /products/{id}/attributes`، `POST/DELETE /products/{id}/variations…`، `POST /products/upload/image` و `/upload/gallery` |
| categories | `GET/POST /categories`، `PUT/DELETE /categories/{id}` |
| orders | `GET /orders/mine` (سفارش‌های خود مشتری — IsActiveUser)، `POST /orders/mine/{id}/cancel` (لغو توسط خود مشتری تا قبل از پردازش + نوتیف بله/پیامک)، `POST /orders` (چک‌اوت عمومی؛ پشتیبانی از `discount_code` در ورودی و `discount_amount` در خروجی)، `GET /orders` (با فیلتر status و search و limit≤500)، `PATCH /orders/{id}/status` — مدیریت فقط ادمین؛ ثبت/لغو خودکار پیامک + پیام به بلهٔ ربات سفارش‌ها |
| banners | `GET /banners` (ادمین)، `GET /banners/active?placement=…` (عمومی)، مدیریت، `POST {id}/click`/`impression` (عمومی)، `PATCH {id}/toggle`، `PATCH /reorder` |
| promos | `GET /promos` (ادمین)، `GET /promos/active` (عمومی)، مدیریت + `PATCH {id}/toggle`، `GET/POST /promos/codes`، `PUT/DELETE /promos/codes/{id}`، `PATCH /promos/codes/{id}/toggle` (ادمین کد تخفیف)، `POST /promos/codes/validate` (عمومی) |
| blog | `GET/POST /blog/posts`، `GET /blog/posts/slug/{slug}` (+ شمارندهٔ بازدید)، `GET/POST /blog/categories`، `/blog/tags` |
| crm | `GET/POST /crm/customers`، `notes`، `stats` — فقط ادمین (چت حذف شد؛ ببینید «نوتیف بات») |
| notifbot | `GET /notifbot/config`، `POST /notifbot/chat`، `POST /notifbot/feedback`، `live/*`، `tg` (عمومی) + `/notifbot/admin/*` (ادمین) |
| dashboard | `GET /dashboard/stats`، `sales-chart` (۱۲ ماه شمسی محاسبه‌شده از orders؛ لغوشده‌ها حذف)، `category-sales` (سهم فروش دسته‌ها از order_items)، `top-products` (۵ تای پرفروش از order_items) |
| seo | `POST /seo/analyze` (عمومی) |

مسیرهای مدیریتی با Bearer token ادمین محافظت می‌شوند (از `POST /auth/login`).
خطاها همیشه به شکل `{"detail": "…"}` هستند؛ خطاهای اعتبارسنجی با کد **422** و پیام فارسی برمی‌گردند (مثل قبل).

## 🔐 نکته‌های امنیتی
- ورود با JWT (HS256) — اعتبار ۲۴ ساعت (`ACCESS_TOKEN_EXPIRE_MINUTES`)
- رمزها با PBKDF2 جنگو هش می‌شوند
- فایل‌های آپلودی فقط JPG/PNG/WebP تا ۵ مگابایت؛ سرو آن‌ها از `uploads/` با محافظت در برابر path traversal
- هیچ مسیر `/admin/`ای وجود ندارد — پنل مدیریت، اختصاصی فرانت است

## ⚠️ تفاوت‌های آگاهانه نسبت به FastAPI
- **خطای نبود توکن 403 است** (مثل قبل) — DRF در نبود کاربر ناشناس `NotAuthenticated` (401) نمی‌دهد چون `UNAUTHENTICATED_USER=None` تنظیم شده و مجوزها `False` برمی‌گردانند؛ به‌هرحال فرانت به این کد وابسته نیست.
- جایگاه (`placement`) بنرها: `hero|sidebar|sidebar_left|sidebar_right|promo` — نسخهٔ قبلی `sidebar_left/sidebar_right` را رد می‌کرد (با گزینه‌های ادمین فرانت ناسازگار بود).
- کش بنرها: به‌جای wildcard با کلیدهای صریح به‌ازای هر جایگاه باطل می‌شود (cache pattern جنگو wildcard ندارد).

## تنظیمات سایت (SiteSetting) — جدید

تنظیمات قابل‌ویرایش از پنل مدیریت (آدرس/عکس/ساعت کاری تماس با ما، بنر درباره ما، پیکربندی sms.ir و روش‌های پرداخت) در جدول `site_settings` ذخیره می‌شوند.

| مسیر | دسترسی | توضیح |
|---|---|---|
| `GET /api/v1/settings/public` | عمومی | فقط کلیدهای غیرحساس (contact_*، about_banner_*، sms_enabled) |
| `GET/PUT /api/v1/settings/admin` | ادمین | همهٔ کلیدهای قابل‌نوشتن |
| `POST /api/v1/settings/upload-image` | ادمین | آپلود تصویر تنظیمات (multipart، فیلد `file`) → `/uploads/settings/...` |

- اولویت خواندن: **دیتابیس ← متغیر محیطی** (مثلاً `sms_driver` از پنل مقدم بر `SMS_DRIVER` در `.env` است).
- کلید `smsir_api_key` هرگز در پاسخ public افشا نمی‌شود.
- ارسال OTP ثبت‌نام/ورود مشتری از طریق sms.ir: در پنل «تنظیمات سایت → پیامک» کلید `X-API-KEY`، شمارهٔ خط اختصاصی و شناسهٔ قالب (پارامتر `CODE`) را وارد و ذخیره کنید. بدون قالب، از خط اختصاصی (`/v1/send/bulk`) استفاده می‌شود.
