"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { X, Flame, Zap, ChevronLeft } from 'lucide-react';
import { api, type ApiPromo } from '@/lib/api';

/**
 * نوار اعلام پروموشن‌ها — کاملاً داده‌محور از API (/promos/active).
 * اگر پرومو فعالی وجود نداشته باشد، چیزی رندر نمی‌شود (هیچ محتوای ساختگی نمایش داده نمی‌شود).
 */
export default function PromoBanner() {
  const [visible, setVisible] = useState(true);
  const [promos, setPromos] = useState<ApiPromo[] | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);

  // بارگذاری پروموهای فعال از بک‌اند
  useEffect(() => {
    let cancelled = false;
    api.getActivePromos()
      .then((rows) => { if (!cancelled) setPromos(rows.filter((p) => p.is_active)); })
      .catch(() => { if (!cancelled) setPromos([]); });
    return () => { cancelled = true; };
  }, []);

  const active = promos && promos.length > 0 ? promos[activeIndex % promos.length] : null;

  // اسلایدر: هر ۵ ثانیه پروموی بعدی
  useEffect(() => {
    if (!promos || promos.length <= 1) return;
    const slideTimer = setInterval(() => {
      setActiveIndex((current) => (current + 1) % promos.length);
    }, 5000);
    return () => clearInterval(slideTimer);
  }, [promos]);

  // تایمر از timer_hours پروموی جاری
  useEffect(() => {
    if (active?.show_timer) {
      setSecondsLeft(Math.max(1, (active.timer_hours ?? 1) * 3600));
    }
  }, [active?.id, active?.show_timer, active?.timer_hours]);

  useEffect(() => {
    if (!active?.show_timer) return;
    const timer = setInterval(() => setSecondsLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, [active?.show_timer]);

  if (!visible || !promos || promos.length === 0 || !active) return null;

  const pad = (n: number) => String(n).padStart(2, '0');
  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;

  const titleColor = active.title_color || 'from-yellow-300 via-orange-300 to-yellow-200';
  const enterAnimation = active.enter_effect || '-translate-x-32';

  return (
    <div className="relative hidden md:block overflow-hidden bg-gradient-to-r from-teal-950 via-teal-900 to-teal-950 border-b border-teal-800/50 transition-colors duration-1000">
      <div className="absolute inset-0">
        <div className="absolute top-0 left-[10%] w-32 h-32 bg-teal-400/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-[20%] w-40 h-40 bg-emerald-400/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute -top-10 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-teal-400/30 to-transparent" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 min-h-[90px] sm:min-h-[85px] flex items-center justify-center">
        {promos.map((promo, index) => {
          const isActive = index === activeIndex % promos.length;
          return (
            <div
              key={promo.id}
              className={`absolute inset-0 flex items-center justify-center transition-all duration-[800ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] px-4 py-3 sm:py-0 ${
                isActive ? 'opacity-100 translate-x-0 translate-y-0 pointer-events-auto scale-100' : `opacity-0 ${enterAnimation} pointer-events-none scale-90`
              }`}
              aria-hidden={!isActive}
            >
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-white w-full">
                <div className="hidden lg:flex items-center gap-2">
                  <Flame size={24} className="text-orange-400 animate-pulse" />
                  {promo.tag && (
                    <div className="flex items-center gap-1.5">
                      <Zap size={16} className="text-orange-400" />
                      <span className="text-xs font-bold text-orange-300 tracking-wider uppercase">{promo.tag}</span>
                      <Zap size={16} className="text-orange-400" />
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-5">
                  <div className="text-center sm:text-right">
                    <h3 className="font-black text-[15px] sm:text-lg leading-tight flex items-center justify-center sm:justify-start gap-1.5">
                      <Flame size={18} className="sm:hidden text-orange-400" />
                      <span className={`text-transparent bg-clip-text bg-gradient-to-r ${titleColor}`}>
                        {promo.title}
                      </span>
                    </h3>
                    {promo.subtitle && (
                      <p className="text-teal-100/80 text-[11px] sm:text-[13px] mt-0.5">{promo.subtitle}</p>
                    )}
                  </div>

                  {promo.show_timer && isActive && (
                    <div className="flex items-center gap-1 sm:gap-1.5" dir="ltr">
                      {[[hours, 'ساعت'], [minutes, 'دقیقه'], [seconds, 'ثانیه']].map(([value, label], i) => (
                        <div key={i} className="flex items-center gap-1 sm:gap-1.5">
                          {i > 0 && <span className="text-lg font-black text-yellow-400 animate-pulse">:</span>}
                          <div className="flex flex-col items-center bg-white/10 backdrop-blur-sm rounded-lg px-2 py-1 sm:px-2.5 sm:py-1.5 border border-white/10 min-w-[38px] sm:min-w-[46px]">
                            <span className="text-base sm:text-xl font-black text-white tabular-nums leading-none">{pad(Number(value))}</span>
                            <span className="text-[8px] text-teal-300 mt-0.5">{label}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <Link
                    href={promo.cta_link || '/products'}
                    className="flex items-center gap-1 bg-gradient-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-teal-900 font-black text-[11px] sm:text-[13px] py-1.5 px-3.5 sm:py-2 sm:px-5 rounded-lg sm:rounded-xl transition-all transform hover:scale-105 shadow-lg shadow-orange-500/20 shrink-0"
                  >
                    {promo.cta_text || 'مشاهده'}
                    <ChevronLeft size={14} className="sm:size-4" />
                  </Link>
                </div>
              </div>
            </div>
          );
        })}

        {promos.length > 1 && (
          <>
            <button
              onClick={() => setActiveIndex((current) => (current - 1 + promos.length) % promos.length)}
              aria-label="پروموشن قبلی"
              className="absolute left-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/10 hover:bg-white/20 rounded-full md:flex hidden items-center justify-center text-white/50 hover:text-white transition-all z-20"
            >
              <ChevronLeft size={16} className="rotate-180" />
            </button>
            <button
              onClick={() => setActiveIndex((current) => (current + 1) % promos.length)}
              aria-label="پروموشن بعدی"
              className="absolute right-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/10 hover:bg-white/20 rounded-full md:flex hidden items-center justify-center text-white/50 hover:text-white transition-all z-20"
            >
              <ChevronLeft size={16} />
            </button>
          </>
        )}
      </div>

      <button
        onClick={() => setVisible(false)}
        aria-label="بستن نوار تخفیف"
        className="absolute top-1.5 left-1.5 sm:top-3 sm:left-3 w-6 h-6 sm:w-7 sm:h-7 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors z-20"
      >
        <X size={12} className="sm:size-3.5 text-white/70" />
      </button>
    </div>
  );
}
