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
    │   │   ├── products/page.tsx      #   /products (جستجو/فیلتر دسته/مرتب‌سازی/پجینیشن)
    │   │   ├── products/[slug]/page.tsx #  /products/{slug|id} — صفحه محصول (سبد + علاقه‌مندی)
    │   │   ├── blog/page.tsx          #   /blog (سایدبار + پجینیشن + Breadcrumb)
    │   │   ├── blog/[slug]/page.tsx   #   /blog/{slug} — صفحه سینگل مقاله (سایدبار)
    │   │   ├── account/page.tsx       #   /account — ورود/ثبت‌نام با کد تایید + پروفایل
    │   │   ├── favorites/page.tsx     #   /favorites — علاقه‌مندی‌های مشتری
    │   │   ├── cart/page.tsx          #   /cart — سبد خرید اختصاصی (کد تخفیف، محصولات مشابه/مرتبط)
    │   │   ├── contact/page.tsx       #   /contact
    │   │   └── about/page.tsx         #   /about
    │   └── admin/
    │       ├── login/page.tsx         #   /admin/login (بدون محافظ)
    │       └── (dashboard)/           # گروه مسیر پنل مدیریت (محافظ)
    │           ├── layout.tsx         #   گارد auth (localStorage) + سایدبار + هدر
    │           ├── page.tsx           #   /admin  (داشبورد)
    │           ├── products/          #   /admin/products و /admin/products/new
    │           ├── blog/              #   /admin/blog، /admin/blog/new، /admin/blog/edit/[id]
    │           └── ...                #   orders, banners, promos, analytics, crm, users, settings
    ├── components/                    # کامپوننت‌های فروشگاه (client components) — شامل NotifBot (لودر ویجت «نوتیف بات») و ProductCarousel
    ├── dashboard/
    │   ├── components/                # Sidebar، DashHeader، ClassicEditor
    │   └── blogStore.ts               # استور مشترک نوشته‌های بلاگ (دموی سمت کلاینت)
    ├── data.ts / dashboard/dashboardData.ts   # داده‌های دمو
    └── utils/                         # توابع کمکی
```

## 💜 فروشندهٔ بی‌نظیر — نوتیف بات (جایگزین کامل چت قبلی)
دستیار هوشمند فروش «فروشندهٔ بی‌نظیر» در همهٔ صفحات فروشگاه (غیراز مسیرهای «عدم نمایش») دکمهٔ شناور می‌سازد؛ موتوری که نیاز مشتری را می‌سنجد، محصول را پیشنهاد می‌دهد، قانع می‌کند و به خرید دعوت می‌کند.

- سورس ویجت: `public/notifbot/widget.js` (Shadow DOM، بدون وابستگی) — فقط برند/متون/آیکون‌ها برای نوتیف سازگار شده‌اند.
- لودر: `src/components/NotifBot.tsx` — پیکربندی را از `GET /api/v1/notifbot/config` می‌گیرد (رنگ، آیکون، موقعیت، آفست، «عدم نمایش در صفحات»، فلگ گفتگوی زنده) و اسکریپت را یک‌بار تزریق می‌کند؛ روی موبایل دکمه بالای منوی پایین شناور می‌نشیند.
- هوش: موتور قوانین فروش + RAG روی دانش محصولات/بلاگ (`POST /api/v1/notifbot/chat`)؛ بدون کلید LLM هم کار می‌کند (پاسخ‌های «اطلاعات سایت»).
- قابلیت‌ها: نیازسنجی → پیشنهاد → اقناع → دعوت به خرید؛ سرنخ/تماس مجدد، گفتگوی زنده با ادمین از طریق تلگرام و **اپ بله** (در صورت پیکربندی توکن توسط ادمین). رزرو نوبت به‌طور کامل حذف شده است.
- ظاهر و رفتار ویجت از پنل مدیریت → «فروشندهٔ بی‌نظیر» در سایدبار قابل تغییر است (۱۶ آیکون آماده + پیش‌نمایش زنده، تنظیمات بله و لاگ/نرخ).

## 🔐 پنل مدیریت

آدرس: `/admin/login` — محافظت سمت کلاینت با `admin_token` در `localStorage`
(دمو: ایمیل `admin@notif-shop.ir` / رمز `admin123456` — حساب **سوپرادمین** مالک).
در صورت نبود توکن، کاربر خودکار به `/admin/login` هدایت می‌شود.
در فوتر فروشگاه هیچ لینکی به پنل نیست؛ دسترسی به پنل داخل `/account` فقط برای ادمین/سوپرادمین نمایش داده می‌شود.

## 🔗 ارتباط با بک‌اند (Django + DRF)

بک‌اند در پوشه `../backend` (پورت 8000) است؛ همه درخواست‌ها از پروکسی داخلی Next عبور می‌کنند:

```
مرورگر → Next.js (/api/v1/*) → Django API (http://localhost:8000/api/v1/*)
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
| حساب مشتری — ورود/ثبت‌نام با OTP | `POST /auth/request-otp`، `POST /auth/register`، `POST /auth/login-otp` |
| حساب مشتری — پروفایل | `GET /auth/me`، `PUT /auth/me/update` |
| علاقه‌مندی‌ها | `GET/POST /users/favorites`، `DELETE /users/favorites/{id}` |
| فروشگاه — همه محصولات | `GET /products` (با search/category/sort/page) |
| فروشگاه — سینگل محصول | `GET /products/{slug}` — صفحه: تب‌های «توضیحات»/«مشخصات فنی»، «مشاهده بیشتر» برای توضیحات بلند، زیر آن محصولات مشابه (هم‌دسته) و مرتبط (هم‌برند) |
| بنرهای هیرو/کناری/پرومو (صفحه اصلی) | `GET /banners/active?placement=…` |
| نوار بالایی پروموها | `GET /promos/active` |
| نوار پرومو موبایل (زیر هدر) | `GET /promos/active` (فقط هنگام وجود پروموی فعال) |
| حساب مشتری — سفارش‌های من + لغو | `GET /orders/mine`، `POST /orders/mine/{id}/cancel` |
| سبد خرید — محصولات مشابه/مرتبط | `GET /products?category={slug}` / `GET /products?brand={brand}` (خالی → `?featured=true`) |
| سبد خرید — کد تخفیف | `POST /promos/codes/validate` (اعمال/حذف؛ ارسال `discount_code` در `POST /orders`) |
| نوتیف بات — پیکربندی/گفتگو | `GET /api/v1/notifbot/config`، `POST /api/v1/notifbot/chat`، `POST /api/v1/notifbot/feedback` |
| نوتیف بات — گفتگوی زنده | `POST /api/v1/notifbot/live/start`، `POST /api/v1/notifbot/live/send`، `GET /api/v1/notifbot/live/poll` |
| پنل مدیریت — کدهای تخفیف | `GET/POST /promos/codes`، `PUT/DELETE /promos/codes/{id}`، `PATCH /promos/codes/{id}/toggle` (در `/admin/promos`) |

همهٔ فراخوانی‌ها در صورت در دسترس نبودن API به دادهٔ محلی fallback می‌کنند تا سایت همیشه بالا بماند.
کامپوننت `src/lib/api.ts` کلاینت تایپ‌دار همه endpointهاست.

## ⚙️ نکات مهم مهاجرت

- `react-router-dom` → `next/link` + `next/navigation` (`useRouter`، `usePathname`، `useParams`)
- `react-helmet-async` حذف شد → metadata داخلی Next (`export const metadata`)
- همه کامپوننت‌های تعاملی با `"use client"` مشخص شده‌اند
- `localStorage` فقط داخل `useEffect` / رویدادها خوانده می‌شود (SSR-safe)
- فونت وزیرمتن از طریق `@import` در `globals.css` لود می‌شود
