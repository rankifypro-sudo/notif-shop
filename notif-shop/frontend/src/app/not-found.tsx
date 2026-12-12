import type { Metadata } from 'next';
import Link from 'next/link';
import { Search, Home, LayoutGrid, Sparkles, TriangleAlert, Send } from 'lucide-react';
import NotFoundQuip from '@/components/NotFoundQuip';

export const metadata: Metadata = {
  title: 'صفحه پیدا نشد (۴۰۴)',
  description: 'این آدرس در فروشگاه نوتیف وجود ندارد. به صفحهٔ اصلی برگردید یا محصول موردنظرتان را مستقیم جستجو کنید.',
  robots: { index: false, follow: false },
};

/* میانبرهای محبوب — همان دسته‌های اصلی فروشگاه */
const QUICK_LINKS = [
  { label: '📱 گوشی موبایل', href: '/category/mobile' },
  { label: '🎧 هندزفری', href: '/category/headphones' },
  { label: '🔋 پاوربانک', href: '/category/powerbank' },
  { label: '🔌 شارژر و کابل', href: '/category/charger-cable' },
  { label: '🛡️ قاب و گلس', href: '/category/case-glass' },
  { label: '🧰 لوازم جانبی', href: '/category/accessories' },
];

export default function NotFound() {
  return (
    <div
      dir="rtl"
      className="relative min-h-[92svh] flex items-center overflow-hidden"
    >
      {/* ── پس‌زمینهٔ تزئینی: هاله‌ها + نقطه‌چین‌ها ───────────────── */}
      <div aria-hidden="true" className="pointer-events-none absolute -top-32 -right-32 w-96 h-96 rounded-full bg-teal-200/40 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 -left-32 w-[28rem] h-[28rem] rounded-full bg-yellow-200/40 blur-3xl" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage: 'radial-gradient(rgba(0,105,86,0.10) 1.2px, transparent 1.2px)',
          backgroundSize: '26px 26px',
        }}
      />

      <div className="relative max-w-6xl mx-auto w-full px-5 sm:px-8 py-12 grid lg:grid-cols-2 gap-10 lg:gap-6 items-center">
        {/* ── ستون متن ───────────────────────────────────────────── */}
        <div className="text-center lg:text-right order-2 lg:order-1">
          <span className="inline-flex items-center gap-2 rounded-full bg-yellow-300 px-4 py-1.5 text-[11px] sm:text-xs font-black text-gray-900 shadow-[0_6px_16px_rgba(250,204,21,0.4)] ring-1 ring-yellow-400 -rotate-1">
            <TriangleAlert size={13} strokeWidth={2.5} />
            خطای ۴۰۴ — صفحه گم شده!
            <Sparkles size={13} className="text-teal-700" />
          </span>

          <h1 className="mt-5 text-4xl sm:text-6xl font-black leading-[1.25] text-gray-800 tracking-tight">
            این صفحه توی
            <span className="block">
              <span className="text-transparent bg-clip-text bg-gradient-to-l from-teal-600 via-teal-500 to-emerald-500">انبار نوتیف</span>{' '}
              پیدا نشد!
            </span>
          </h1>

          <NotFoundQuip />

          {/* جستجوی واقعی — با فرم سادهٔ GET، بدون نیاز به جاوااسکریپت هم کار می‌کند */}
          <form action="/products" method="get" className="mt-6 flex items-center gap-2 max-w-md mx-auto lg:mx-0 bg-white rounded-2xl p-2 shadow-[0_10px_30px_rgba(0,77,63,0.10)] border border-teal-100 focus-within:ring-2 focus-within:ring-teal-400 transition-shadow">
            <Search size={19} className="mr-2 shrink-0 text-teal-600" aria-hidden="true" />
            <input
              type="text"
              name="search"
              required
              placeholder="مثلاً «گوشی سامسونگ» یا «هندزفری JBL»…"
              aria-label="جستجوی محصول"
              className="w-full bg-transparent outline-none text-sm py-2 text-gray-800 placeholder:text-gray-400"
            />
            <button
              type="submit"
              className="shrink-0 inline-flex items-center gap-1.5 bg-gradient-to-l from-teal-600 to-teal-500 text-white text-xs font-black px-4 py-2.5 rounded-xl hover:from-teal-700 hover:to-teal-600 transition-all active:scale-95"
            >
              بگرد
              <Send size={13} className="rtl:rotate-180" />
            </button>
          </form>

          {/* دکمه‌های اصلی */}
          <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-gradient-to-l from-teal-700 to-teal-600 text-white text-sm font-black px-6 py-3.5 rounded-2xl shadow-[0_12px_28px_rgba(0,105,86,0.35)] hover:shadow-[0_16px_34px_rgba(0,105,86,0.45)] hover:-translate-y-0.5 transition-all duration-300 active:scale-95"
            >
              <Home size={17} />
              برگرد به فروشگاه
            </Link>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 bg-white/90 backdrop-blur text-teal-800 text-sm font-black px-6 py-3.5 rounded-2xl border border-teal-100 hover:border-teal-300 hover:bg-teal-50 transition-all duration-300 active:scale-95"
            >
              <LayoutGrid size={17} />
              همهٔ محصولات
            </Link>
          </div>

          {/* میانبر دسته‌ها */}
          <div className="mt-6">
            <p className="text-[11px] font-bold text-gray-400 mb-2">یا یکی از این‌ها را ببین:</p>
            <div className="flex flex-wrap justify-center lg:justify-start gap-2">
              {QUICK_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="text-[11px] font-bold text-teal-800 bg-teal-50 hover:bg-yellow-100 hover:text-yellow-900 border border-teal-100 hover:border-yellow-300 rounded-xl px-3 py-2 transition-colors"
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* ── ستون تصویر: کیسهٔ گم‌شدهٔ بامزه ────────────────────── */}
        <div className="relative flex items-center justify-center order-1 lg:order-2" aria-hidden="true">
          {/* عدد غول‌پیکر ۴۰۴ در پس‌زمینه */}
          <span className="nf-outline select-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[7.5rem] sm:text-[11rem] lg:text-[13rem] font-black leading-none tracking-tighter">
            404
          </span>

          {/* علامت‌های شناور */}
          <span className="nf-float absolute top-6 right-6 sm:right-14 text-3xl sm:text-4xl rotate-12 select-none">❓</span>
          <span className="nf-float nf-float-late absolute top-24 left-4 sm:left-12 text-2xl sm:text-3xl -rotate-12 select-none">🔎</span>
          <span className="nf-float nf-float-slow absolute bottom-28 right-2 sm:right-10 text-2xl sm:text-3xl rotate-6 select-none">📦</span>
          <span className="nf-float nf-float-late absolute bottom-16 left-10 sm:left-20 text-xl sm:text-2xl -rotate-6 select-none">🛒</span>

          {/* صحنهٔ اصلی */}
          <svg viewBox="0 0 340 280" className="relative w-72 sm:w-96 lg:w-[26rem] drop-shadow-[0_24px_28px_rgba(0,77,63,0.25)]" role="img" aria-label="کیسهٔ خریدِ سردرگم که دنبال آدرس می‌گردد">
            <defs>
              <linearGradient id="nfBagBody" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#00917a" />
                <stop offset="0.55" stopColor="#008B72" />
                <stop offset="1" stopColor="#005f4e" />
              </linearGradient>
              <linearGradient id="nfBagSide" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#00a584" />
                <stop offset="1" stopColor="#007a64" />
              </linearGradient>
              <radialGradient id="nfGround" cx="0.5" cy="0.5" r="0.5">
                <stop offset="0" stopColor="#004d3f" stopOpacity="0.28" />
                <stop offset="1" stopColor="#004d3f" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* سایهٔ زمین */}
            <ellipse cx="170" cy="252" rx="118" ry="14" fill="url(#nfGround)" />

            {/* مسیر نقطه‌چینِ گم‌شده */}
            <path
              className="nf-dash"
              d="M18 236 C 78 190, 120 244, 168 210 S 268 150, 308 96"
              fill="none"
              stroke="#008B72"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="1 14"
              opacity="0.7"
            />
            {/* پرچم مقصد */}
            <g transform="translate(296 66)">
              <line x1="0" y1="0" x2="0" y2="30" stroke="#006956" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M0 2 L22 8 L0 14 Z" fill="#facc15" stroke="#eab308" strokeWidth="1.5" strokeLinejoin="round" />
            </g>

            {/* ── کیسهٔ خریدِ نگران ── */}
            <g className="nf-wiggle" style={{ transformOrigin: '170px 210px' }}>
              {/* دستهٔ کیسه */}
              <path d="M136 78 C136 46, 204 46, 204 78" fill="none" stroke="#004d3f" strokeWidth="11" strokeLinecap="round" />
              <path d="M136 78 C136 50, 204 50, 204 78" fill="none" stroke="#0ab392" strokeWidth="4" strokeLinecap="round" opacity="0.85" />
              {/* بدنه */}
              <path d="M104 84 L236 84 L252 226 Q252 240 238 240 L102 240 Q88 240 88 226 Z" fill="url(#nfBagBody)" />
              <path d="M104 84 L236 84 L239 112 L101 112 Z" fill="url(#nfBagSide)" opacity="0.9" />
              {/* خطِ دوخت */}
              <path d="M112 216 L228 216" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="2.5" strokeDasharray="7 7" strokeLinecap="round" />

              {/* صورتِ نگران */}
              <g className="nf-blink" style={{ transformOrigin: '170px 148px' }}>
                <ellipse cx="146" cy="150" rx="10.5" ry="11.5" fill="#ffffff" />
                <ellipse cx="198" cy="150" rx="10.5" ry="11.5" fill="#ffffff" />
                <circle cx="148.5" cy="153" r="4.6" fill="#083f33" />
                <circle cx="200.5" cy="153" r="4.6" fill="#083f33" />
                <circle cx="150" cy="151.4" r="1.4" fill="#ffffff" />
                <circle cx="202" cy="151.4" r="1.4" fill="#ffffff" />
              </g>
              {/* ابروهای نگران */}
              <rect x="133" y="128" width="20" height="5" rx="2.5" fill="#083f33" transform="rotate(14 143 130)" />
              <rect x="187" y="128" width="20" height="5" rx="2.5" fill="#083f33" transform="rotate(-14 197 130)" />
              {/* دهانِ موج‌دارِ مردد */}
              <path d="M150 190 q6 -7 12 0 q6 7 12 0 q6 -7 12 0 q6 7 12 0" fill="none" stroke="#083f33" strokeWidth="3.4" strokeLinecap="round" />

              {/* قطرهٔ عرق */}
              <path className="nf-drop" d="M236 118 q7 10 0 14 q-7 -4 0 -14" fill="#7dd3fc" stroke="#38bdf8" strokeWidth="1.4" />
            </g>

            {/* وسایل ریخته‌شدهٔ دور و برش */}
            <g transform="translate(52 214) rotate(-14)">
              <rect x="-16" y="-7" width="32" height="14" rx="3.5" fill="#1f2937" />
              <rect x="12" y="-4" width="7" height="8" rx="1.5" fill="#4b5563" />
            </g>
            <g transform="translate(272 224) rotate(10)">
              <circle r="9" fill="none" stroke="#facc15" strokeWidth="4" />
              <circle r="2.6" fill="#eab308" />
            </g>
            <path d="M84 96 l5 -9 l2 8 z" fill="#facc15" opacity="0.9" />
          </svg>
        </div>
      </div>
    </div>
  );
}
