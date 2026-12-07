# Frontend — Notif Shop (Next.js)

فرانت‌اند فروشگاه نوتیف — **Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS 4**

> پروژه از React + Vite به Next.js App Router مهاجرت داده شد.
> روتینگ قدیمی با `react-router-dom` (HashRouter) به روتینگ فایل‌محور Next تبدیل شد؛
> آدرس‌ها دیگر هش ندارند (مثلاً `/blog` به‌جای `/#/blog`).

## 🚀 راه‌اندازی

```bash
# ۱. ورود به پوشه فرانت‌اند
cd frontend

# ۲. نصب وابستگی‌ها
npm install

# ۳. اجرای محیط توسعه (روی پورت 3000)
npm run dev

# ۴. بیلد و اجرای نسخه production
npm run build
npm start
```

## 📁 ساختار

```
frontend/
├── next.config.ts        # کانفیگ Next.js
├── postcss.config.mjs    # Tailwind CSS 4 (PostCSS)
├── next-env.d.ts         # تایپ‌های تولیدی Next (خودکار)
├── public/images/        # تصاویر استاتیک
└── src/
    ├── app/
    │   ├── layout.tsx                 # Root Layout (metadata، JSON-LD، اسکرول‌تاپ)
    │   ├── globals.css                # استایل‌های Tailwind + فونت وزیرمتن
    │   ├── not-found.tsx              # ریدایرکت صفحات ناموجود به /
    │   ├── (store)/                   # گروه مسیر صفحات فروشگاه
    │   │   ├── layout.tsx             #   قالب فروشگاه (PromoBanner، TopBar، Header، Footer، MobileNav)
    │   │   ├── page.tsx               #   /
    │   │   ├── contact/page.tsx       #   /contact
    │   │   ├── about/page.tsx         #   /about
    │   │   └── blog/page.tsx          #   /blog
    │   └── admin/
    │       ├── login/page.tsx         #   /admin/login (بدون محافظ)
    │       └── (dashboard)/           # گروه مسیر پنل مدیریت (محافظ)
    │           ├── layout.tsx         #   گارد auth (localStorage) + سایدبار + هدر
    │           ├── page.tsx           #   /admin  (داشبورد)
    │           ├── products/          #   /admin/products و /admin/products/new
    │           ├── blog/              #   /admin/blog، /admin/blog/new، /admin/blog/edit/[id]
    │           └── ...                #   orders, banners, promos, analytics, crm, users, settings
    ├── components/                    # کامپوننت‌های فروشگاه (client components)
    ├── dashboard/
    │   ├── components/                # Sidebar، DashHeader، ClassicEditor
    │   └── blogStore.ts               # استور مشترک نوشته‌های بلاگ (دموی سمت کلاینت)
    ├── data.ts / dashboard/dashboardData.ts   # داده‌های دمو
    └── utils/                         # توابع کمکی
```

## 🔐 پنل مدیریت

آدرس: `/admin/login` — محافظت سمت کلاینت با `admin_token` در `localStorage`
(دمو: ایمیل `admin@notif.ir` / رمز `admin123`).
در صورت نبود توکن، کاربر خودکار به `/admin/login` هدایت می‌شود.

## 🔗 ارتباط با بک‌اند (FastAPI)

بک‌اند در پوشه `../backend` (پورت 8000) است؛ همه درخواست‌ها از پروکسی داخلی Next عبور می‌کنند:

```
مرورگر → Next.js (/api/v1/*) → FastAPI (http://localhost:8000/api/v1/*)
```

- آدرس بک‌اند با `API_INTERNAL_URL` تعیین می‌شود (پیش‌فرض `http://localhost:8000` — الگو در `.env.example`)
- نیازی به CORS برای کاربر نهایی نیست
- اجرا: `docker compose up -d db redis` در `../backend` سپس `npm run dev` (یا `npm start` با بیلد production)

### بخش‌های متصل‌شده به API واقعی
| بخش | منبع |
|-----|------|
| صفحه اصلی — کاروسل محصولات | `GET /products?limit=8` |
| وبلاگ + آخرین مطالب | `GET /blog/posts?published_only=true` |
| لاگین پنل مدیریت | `POST /auth/login` (JWT واقعی) |
| داشبورد — کارت‌های آمار | `GET /dashboard/stats` |
| پنل مدیریت — لیست محصولات | `GET /products?limit=100` |
| پنل مدیریت — لیست نوشته‌ها | `GET /blog/posts` |

همهٔ فراخوانی‌ها در صورت در دسترس نبودن API به دادهٔ محلی fallback می‌کنند تا سایت همیشه بالا بماند.
کامپوننت `src/lib/api.ts` کلاینت تایپ‌دار همه endpointهاست.

## ⚙️ نکات مهم مهاجرت

- `react-router-dom` → `next/link` + `next/navigation` (`useRouter`، `usePathname`، `useParams`)
- `react-helmet-async` حذف شد → metadata داخلی Next (`export const metadata`)
- همه کامپوننت‌های تعاملی با `"use client"` مشخص شده‌اند
- `localStorage` فقط داخل `useEffect` / رویدادها خوانده می‌شود (SSR-safe)
- فونت وزیرمتن از طریق `@import` در `globals.css` لود می‌شود
