"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import { Flame, ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import { api, mapApiProduct } from '@/lib/api';
import type { Product } from '@/data';
import ProductCard from '@/components/ProductCard';

interface Countdown {
  days: number; hours: number; minutes: number; seconds: number; done: boolean;
}

function diffCountdown(end: Date): Countdown {
  const ms = end.getTime() - Date.now();
  if (ms <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
  const s = Math.floor(ms / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    done: false,
  };
}

const fa = (n: number) => n.toLocaleString('fa-IR', { minimumIntegerDigits: 2, useGrouping: false });

/**
 * «نوتیف تایم» — بخش ویژهٔ محصولات تخفیف‌دار با شمارشگر معکوس.
 * فعال‌سازی/عنوان/زمان پایان از پنل مدیریت (تنظیمات → نوتیف تایم) خوانده می‌شود.
 */
export default function NotifTime() {
  const [enabled, setEnabled] = useState(false);
  const [title, setTitle] = useState('نوتیف تایم');
  const [endIso, setEndIso] = useState<string>('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [cd, setCd] = useState<Countdown>({ days: 0, hours: 0, minutes: 0, seconds: 0, done: false });

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.getPublicSettings().catch(() => null),
      api.getProducts('?discounted=1&limit=12').catch(() => ({ items: [] })),
    ]).then(([settings, res]: [any, any]) => {
      if (cancelled) return;
      if (settings) {
        setEnabled(Boolean(settings.notif_time_enabled));
        if (settings.notif_time_title) setTitle(String(settings.notif_time_title));
        setEndIso(String(settings.notif_time_end ?? ''));
      }
      const mapped = (res?.items ?? []).map(mapApiProduct);
      setProducts(mapped);
      setLoaded(true);
    });
    return () => { cancelled = true; };
  }, []);

  const endDate = endIso ? new Date(endIso) : null;
  const hasValidEnd = endDate && !Number.isNaN(endDate.getTime());

  useEffect(() => {
    if (!hasValidEnd) return;
    setCd(diffCountdown(endDate!));
    const t = setInterval(() => setCd(diffCountdown(endDate!)), 1000);
    return () => clearInterval(t);
  }, [endIso, hasValidEnd]);

  // مخفی اگر: بارگذاری نشده / غیرفعال / پایان گذشته / محصولی نباشد
  if (!loaded || !enabled) return null;
  if (hasValidEnd && cd.done) return null;
  if (products.length === 0) return null;

  const units = [
    { v: cd.days, label: 'روز' },
    { v: cd.hours, label: 'ساعت' },
    { v: cd.minutes, label: 'دقیقه' },
    { v: cd.seconds, label: 'ثانیه' },
  ];

  return (
    <section className="relative mt-8 overflow-hidden">
      {/* بدنهٔ تیرهٔ آتشین */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(251,146,60,0.22),transparent_55%),linear-gradient(135deg,#190a05_0%,#2b0d06_45%,#1c0703_100%)]" />
      {/* خطوط نور متحرک */}
      <div className="absolute top-0 right-0 left-0 h-px bg-gradient-to-l from-transparent via-amber-400/70 to-transparent" />
      <div className="absolute bottom-0 right-0 left-0 h-px bg-gradient-to-l from-transparent via-red-500/60 to-transparent" />

      <div className="relative max-w-7xl mx-auto px-4 py-6 sm:py-7">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          {/* عنوان */}
          <div className="flex items-center gap-3">
            <div className="relative">
              <span className="absolute inset-0 bg-orange-500/40 rounded-2xl blur-xl animate-pulse" />
              <span className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-rose-600 flex items-center justify-center shadow-lg shadow-orange-600/40 border border-orange-300/40">
                <Flame size={26} className="text-amber-300 fill-amber-400" />
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-l from-amber-300 via-orange-400 to-rose-400 leading-tight">
                  {title}
                </h2>
                <Zap size={16} className="text-amber-400 fill-amber-400" />
              </div>
              <p className="text-[10px] sm:text-[11px] text-orange-200/60 font-bold mt-0.5">تا پایان فرصت، قیمت‌ها آتشی است 🔥</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* شمارشگر */}
            {hasValidEnd && (
              <div className="flex items-center gap-1.5 sm:gap-2" dir="ltr" aria-label="زمان باقی‌مانده">
                {units.map((u, i) => (
                  <div key={i} className="flex items-center gap-1.5 sm:gap-2">
                    <div className="flex flex-col items-center">
                      <div className="min-w-[2.6rem] sm:min-w-[3rem] text-center bg-black/50 border border-orange-500/30 rounded-xl px-1.5 py-1.5 sm:py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                        <span className="text-lg sm:text-2xl font-black text-amber-300 tabular-nums leading-none" style={{ textShadow: '0 0 18px rgba(251,191,36,0.45)' }}>
                          {fa(u.v)}
                        </span>
                      </div>
                      <span className="text-[8px] sm:text-[9px] text-orange-200/70 font-bold mt-1">{u.label}</span>
                    </div>
                    {i < units.length - 1 && <span className="text-orange-500/70 font-black text-lg sm:text-xl -mt-4">:</span>}
                  </div>
                ))}
              </div>
            )}

            <Link href="/products?discounted=1"
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-black text-orange-100 bg-orange-600/25 hover:bg-orange-600/40 border border-orange-500/40 rounded-xl px-4 py-2.5 transition-colors whitespace-nowrap">
              همهٔ تخفیف‌دارها <ChevronLeft size={13} />
            </Link>
          </div>
        </div>

        {/* کاروسل محصولات */}
        <Swiper
          modules={[Autoplay, Navigation]}
          navigation={{ prevEl: '.notiftime-prev', nextEl: '.notiftime-next' }}
          autoplay={{ delay: 2600, disableOnInteraction: false, pauseOnMouseEnter: true }}
          loop={products.length > 3}
          speed={650}
          slidesPerView={1.15}
          spaceBetween={14}
          breakpoints={{
            480: { slidesPerView: 1.6 },
            640: { slidesPerView: 2.3 },
            900: { slidesPerView: 3.1 },
            1100: { slidesPerView: 4.1 },
          }}
          className="notiftime-swiper !pb-1"
        >
          {products.map((p) => (
            <SwiperSlide key={p.id} className="h-auto">
              <div className="h-full [&>a]:h-full">
                <ProductCard product={p} />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>

        {/* دکمه‌های ناوبری گوشه‌ای */}
        <div className="absolute left-3 bottom-16 hidden md:flex items-center gap-1.5 z-10">
          <button className="notiftime-next w-8 h-8 rounded-full bg-white/10 hover:bg-orange-500 border border-white/15 text-orange-100 flex items-center justify-center transition-colors backdrop-blur" aria-label="بعدی">
            <ChevronLeft size={16} />
          </button>
          <button className="notiftime-prev w-8 h-8 rounded-full bg-white/10 hover:bg-orange-500 border border-white/15 text-orange-100 flex items-center justify-center transition-colors backdrop-blur" aria-label="قبلی">
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
