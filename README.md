# فروشگاه نوتیف | Notif Shop

فروشگاه اینترنتی گوشی و لوازم جانبی (رشت) — **Next.js 15 (فرانت) + Django 5 / DRF (بک‌اند) + PostgreSQL + Redis**، با پنل مدیریت فارسی، نوتیف‌بات (مشاور خرید هوشمند) و اتصال تیپاکس.

## ساختار مخزن

```
.
├── backend/          # بک‌اند جنگو + Dockerfile + docker-compose.yml
│   ├── apps/         # محصولات، سفارش، کاربران، نوتیف‌بات، سئو، CRM و …
│   ├── config/       # تنظیمات Django
│   └── README.md     # راهنمای کامل بک‌اند (مدل‌ها، API، تست)
├── frontend/         # فرانت Next.js (App Router)
│   ├── src/app/      # صفحات فروشگاه + /admin (پنل مدیریت)
│   └── README.md     # راهنمای فرانت
├── docs/             # مستندات فنی (مثل TIPAX.md)
├── .github/workflows # CI (تست بک‌اند + type-check و build فرانت)
└── SECURITY.md       # گزارش آسیب‌پذیری
```

## اجرای سریع (ویندوز)

```bat
:: بک‌اند (فقط کافی است Docker Desktop فعال باشد)
cd backend
copy .env.example .env
:: یک SECRET_KEY واقعی در .env بگذارید، سپس:
docker compose up -d --build backend

:: فرانت (ترمینال دوم)
cd ..\frontend
npm install
npm run build
npm start
```

مرورگر: `http://localhost:3000` — پنل مدیریت: `http://localhost:3000/admin`

> مدیریت و لاگین پیش‌فرض توسعه در `backend/.env.example` آمده است؛ در محیط واقعی حتماً عوض کنید.

## توسعه و تست

- CI روی هر `push`/`PR` اجرا می‌شود: `pytest` برای بک‌اند، `tsc --noEmit` + `next build` برای فرانت.
- راهنمای جزئی‌تر بک‌اند: [`backend/README.md`](backend/README.md) — فرانت: [`frontend/README.md`](frontend/README.md) — تیپاکس: [`docs/TIPAX.md`](docs/TIPAX.md).
