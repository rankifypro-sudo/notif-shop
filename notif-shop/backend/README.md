# 🐍 Notif Shop — Backend API v2

بک‌اند فروشگاه نوتیف با **FastAPI + SQLAlchemy 2 + PostgreSQL + Redis** — به‌صورت **اپ‌های ماژولار** (الهام‌گرفته از ساختار اپ‌های Django).

## 🏗️ معماری

```
backend/
├── requirements.txt          # همه وابستگی‌ها (یکی برای کل پروژه)
├── docker-compose.yml        # Postgres + Redis + Backend (داکر)
├── Dockerfile                # ایمیج بک‌اند
├── .env.example              # الگوی متغیرهای محیطی
├── conftest.py               # fixtureهای تست (SQLite in-memory)
├── pytest.ini
└── app/
    ├── main.py               # نقطه ورود FastAPI + ثبت روترهای همه اپ‌ها
    ├── core/                 # اشتراکی: config، security، deps، cache (Redis)، uploads
    ├── db/                   # Base مدل‌ها، session (pooling)، init_db + seed
    └── apps/                 # هر قابلیت = یک اپ مستقل
        ├── auth/             #   models ندارند — لاگین JWT
        ├── users/            #   کاربران و نقش‌ها
        ├── products/         #   محصولات + دسته‌بندی‌ها + متغیرها
        ├── orders/           #   سفارشات
        ├── banners/          #   بنرها + آمار کلیک/نمایش (کش)
        ├── promos/           #   پروموشن‌ها
        ├── blog/             #   مقالات + دسته/برچسب مقاله
        ├── crm/              #   مشتریان + یادداشت‌ها
        ├── dashboard/        #   آمار تجمیعی (کش ردیس)
        └── seo/              #   امتیاز سئو (بدون مدل — فقط سرویس)
```

هر اپ از این فایل‌ها تشکیل می‌شود:

| فایل | مسئولیت |
|------|---------|
| `models.py` | جدول‌های دیتابیس (SQLAlchemy) |
| `schemas.py` | اعتبارسنجی ورودی/خروجی (Pydantic v2) |
| `service.py` | منطق کسب‌وکار |
| `router.py` | endpointهای HTTP |
| `tests/test_<app>.py` | تست‌های خودکار اپ |
| `README.md` | شرح اپ و ارتباطش با سایر اپ‌ها |

## 🚀 اجرا

### حالت ۱: داکر (پیشنهادی — Postgres + Redis)
```bash
cd backend
docker compose up -d db redis   # فقط دیتابیس و کش (بک‌اند محلی)
# یا همه چیز با هم:
docker compose up -d            # db + redis + backend روی پورت 8000
```

### حالت ۲: محلی
```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # DATABASE_URL را تنظیم کنید
uvicorn app.main:app --reload --port 8000
```

مستندات Swagger: http://localhost:8000/docs — سلامت: http://localhost:8000/health

### ادمین پیش‌فرض
ایمیل `admin@notif-shop.ir` / رمز `admin123456` (قابل تغییر در `.env`)

## 🧪 تست‌ها
```bash
pytest                 # ۳۹ تست، هر اپ دیتابیس SQLite in-memory ایزوله دارد
```

## 🔌 اتصال فرانت
فرانت (Next.js) از طریق پروکسی Next به همین API وصل می‌شود:
مسیر `/api/v1/*` → `API_INTERNAL_URL` (پیش‌فرض `http://localhost:8000`).
جزئیات در `../frontend/README.md`.

## 📋 خلاصه API (پیشوند `/api/v1`)

| گروه | مسیرها |
|------|--------|
| auth | `POST /auth/login`، `GET /auth/me` |
| users | `GET/POST /users`، `GET/PUT/DELETE /users/{id}`، `PATCH /users/{id}/toggle` |
| products | `GET/POST /products`، `GET/PUT/DELETE /products/{id}`، `POST /products/{id}/variations`، آپلود تصویر/گالری |
| categories | `GET/POST /categories`، `PUT/DELETE /categories/{id}` |
| orders | `POST /orders` (چک‌اوت)، `GET /orders`، `PATCH /orders/{id}/status` |
| banners | `GET /banners[/active]`، مدیریت، `click`/`impression`، `reorder` |
| promos | `GET /promos[/active]` + مدیریت |
| blog | `GET/POST /blog/posts`، `/blog/categories`، `/blog/tags` |
| crm | `GET/POST /crm/customers`، `notes`، `stats` |
| dashboard | `GET /dashboard/stats`، `sales-chart`، `category-sales` |
| seo | `POST /seo/analyze` |

مسیرهای مدیریتی با Bearer token ادمین محافظت می‌شوند (`POST /auth/login`).
