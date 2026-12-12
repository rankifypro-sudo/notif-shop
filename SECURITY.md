# سیاست امنیت — Notif Shop

## گزارش آسیب‌پذیری

اگر حفرهٔ امنیتی پیدا کردید، لطفاً قبل از افشای عمومی، «شمارهٔ commit» و مراحل بازتولید را
برای تیم ارسال کنید (ایمیل: security@notif-shop.ir). در اسرع وقت بررسی و پچ می‌شود.

## چیزهایی که همین حالا رعایت می‌شود

- رمز عبورها با PBKDF2 هش می‌شوند؛ مقایسهٔ لاگین هم‌زمان (constant-time) است و
  پیام خطای یکسانی برای «ایمیل اشتباه / رمز اشتباه» برمی‌گردد.
- JWT با الگوریتم HS256 و `exp` اجباری؛ secret فقط از env می‌آید و در production بدون
  `SECRET_KEY` واقعی سرور بالا نمی‌آید.
- تمام endpointهای مدیریتی پشت `IsAdminRole` هستند؛ endpointهای عمومی حساس
  (لاگین، OTP، ثبت سفارش، کد تخفیف، نظرات، لایک، آمار بازدید) تروتل دارند و پشت پروکسی،
  X-Forwarded-For فقط به اندازهٔ `NUM_PROXIES` قابل اتکاست.
- OTP کد ۵ رقمی hash‌شده، انقضای ۵ دقیقه، حداکثر ۵ تلاش و cooldown ارسال.
- آپلود تصویر: پسوند + حجم + امضای واقعی فایل (magic bytes) بررسی می‌شود.
- پیش‌نویس‌های وبلاگ/محصول برای کاربران ناشناس قابل مشاهده نیستند.
- فرانت هدرهای امنیتی (CSP، X-Frame-Options، nosniff، Referrer-Policy، Permissions-Policy)
  می‌فرستد و JSON-LD امن است (`<` اسکیپ می‌شود).
- `uploads/` در گیت نیست؛ `.env` در گیت نیست.

## مسئولیت شما (Ops)

در production حتماً مقداردهی کنید: `SECRET_KEY`, `ALLOWED_HOSTS`, `CORS_ORIGINS`,
`SECURE_SSL_REDIRECT=true`, `SECURE_HSTS_SECONDS=31536000`, `SESSION_COOKIE_SECURE=true`,
`CSRF_COOKIE_SECURE=true`, `CSRF_TRUSTED_ORIGINS`, و `NUM_PROXIES=1` پشت nginx.
رمز ادمین پیش‌فرض (`admin123456`) را بلافاصله بعد از seed عوض کنید.
