"use client";

import { useState, useEffect } from 'react';
import { X, Flame, Zap, ChevronLeft, Truck, Gamepad2, Watch } from 'lucide-react';

const promos = [
  {
    id: 1,
    title: "جشنواره فروش ویژه نوتیف",
    titleGradient: "from-yellow-300 via-orange-300 to-yellow-200",
    subtitle: "تا ۵۰٪ تخفیف روی تمامی لوازم جانبی",
    tag: "MEGA SALE",
    tagColor: "text-yellow-300",
    icon: Flame,
    iconColor: "text-orange-400",
    glowColor: "bg-orange-400/40",
    showTimer: true,
    cta: "مشاهده تخفیف‌ها",
    ctaBg: "from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 text-teal-900 shadow-orange-500/20",
    enterAnimation: "-translate-x-32", // Comes from LEFT
  },
  {
    id: 2,
    title: "ارسال رایگان به سراسر کشور",
    titleGradient: "from-cyan-300 via-blue-300 to-cyan-200",
    subtitle: "برای سبدهای خرید بالای ۲ میلیون تومان",
    tag: "FREE DELIVERY",
    tagColor: "text-cyan-300",
    icon: Truck,
    iconColor: "text-cyan-400",
    glowColor: "bg-cyan-400/40",
    showTimer: false,
    cta: "شرایط ارسال",
    ctaBg: "from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 text-white shadow-cyan-500/20",
    enterAnimation: "translate-x-32", // Comes from RIGHT
  },
  {
    id: 3,
    title: "هفته گیمینگ نوتیف",
    titleGradient: "from-purple-300 via-pink-300 to-purple-200",
    subtitle: "تا ۳۰٪ تخفیف ویژه برای لوازم گیمینگ",
    tag: "GAMING WEEK",
    tagColor: "text-purple-300",
    icon: Gamepad2,
    iconColor: "text-purple-400",
    glowColor: "bg-purple-400/40",
    showTimer: false,
    cta: "لوازم گیمینگ",
    ctaBg: "from-purple-400 to-pink-500 hover:from-purple-500 hover:to-pink-600 text-white shadow-purple-500/20",
    enterAnimation: "translate-y-20", // Comes from BOTTOM
  },
  {
    id: 4,
    title: "تخفیف ویژه ساعت‌های هوشمند",
    titleGradient: "from-emerald-300 via-green-300 to-emerald-200",
    subtitle: "تخفیف استثنایی برای اپل‌واچ و گلکسی‌واچ",
    tag: "SMART WATCH",
    tagColor: "text-emerald-300",
    icon: Watch,
    iconColor: "text-emerald-400",
    glowColor: "bg-emerald-400/40",
    showTimer: false,
    cta: "خرید ساعت",
    ctaBg: "from-emerald-400 to-green-500 hover:from-emerald-500 hover:to-green-600 text-white shadow-emerald-500/20",
    enterAnimation: "-translate-y-20", // Comes from TOP
  }
];

export default function PromoBanner() {
  const [visible, setVisible] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState({ hours: 7, minutes: 42, seconds: 18 });

  // Timer logic
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        let { hours, minutes, seconds } = prev;
        seconds--;
        if (seconds < 0) { seconds = 59; minutes--; }
        if (minutes < 0) { minutes = 59; hours--; }
        if (hours < 0) { hours = 23; minutes = 59; seconds = 59; }
        return { hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Slider logic
  useEffect(() => {
    const slideTimer = setInterval(() => {
      setActiveIndex((current) => (current + 1) % promos.length);
    }, 5000); // 5 seconds per promo
    return () => clearInterval(slideTimer);
  }, []);

  if (!visible) return null;

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="relative hidden md:block overflow-hidden bg-gradient-to-r from-teal-950 via-teal-900 to-teal-950 border-b border-teal-800/50 transition-colors duration-1000">
      {/* Animated background particles */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-[10%] w-32 h-32 bg-teal-400/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-[20%] w-40 h-40 bg-emerald-400/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        {/* Cinematic light streaks */}
        <div className="absolute -top-10 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-teal-400/30 to-transparent" />
        {/* Diagonal shine effect */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.1) 10px, rgba(255,255,255,0.1) 11px)',
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 min-h-[90px] sm:min-h-[85px] flex items-center justify-center">
        
        {promos.map((promo, index) => {
          const isActive = index === activeIndex;
          const Icon = promo.icon;
          
          return (
            <div 
              key={promo.id}
              // Using a custom cubic-bezier for a fast entry with a bouncy stop effect
              className={`absolute inset-0 flex items-center justify-center transition-all duration-[800ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] px-4 py-3 sm:py-0 ${
                isActive 
                  ? 'opacity-100 translate-x-0 translate-y-0 pointer-events-auto scale-100' 
                  : `opacity-0 ${promo.enterAnimation} pointer-events-none scale-90`
              }`}
            >
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-white w-full">
                
                {/* Icon & Tag */}
                <div className="hidden lg:flex items-center gap-2">
                  <div className="relative">
                    <Icon size={24} className={`${promo.iconColor} animate-pulse`} />
                    <div className={`absolute inset-0 blur-md ${promo.glowColor} rounded-full`} />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Zap size={16} className={promo.iconColor} />
                    <span className={`text-xs font-bold ${promo.tagColor} tracking-wider uppercase`}>{promo.tag}</span>
                    <Zap size={16} className={promo.iconColor} />
                  </div>
                </div>

                {/* Main text */}
                <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-5">
                  <div className="text-center sm:text-right">
                    <h3 className="font-black text-[15px] sm:text-lg leading-tight flex items-center justify-center sm:justify-start gap-1.5">
                      <Icon size={18} className={`sm:hidden ${promo.iconColor}`} />
                      <span className={`text-transparent bg-clip-text bg-gradient-to-r ${promo.titleGradient}`}>
                        {promo.title}
                      </span>
                    </h3>
                    <p className="text-teal-100/80 text-[11px] sm:text-[13px] mt-0.5">
                      {promo.subtitle}
                    </p>
                  </div>

                  {/* Timer (Only if showTimer is true) */}
                  {promo.showTimer && (
                    <div className="flex items-center gap-1 sm:gap-1.5 dir-ltr" dir="ltr">
                      <div className="flex flex-col items-center bg-white/10 backdrop-blur-sm rounded-lg px-2 py-1 sm:px-2.5 sm:py-1.5 border border-white/10 min-w-[38px] sm:min-w-[46px]">
                        <span className="text-base sm:text-xl font-black text-white tabular-nums leading-none">{pad(timeLeft.hours)}</span>
                        <span className="text-[8px] text-teal-300 mt-0.5">ساعت</span>
                      </div>
                      <span className="text-lg font-black text-yellow-400 animate-pulse">:</span>
                      <div className="flex flex-col items-center bg-white/10 backdrop-blur-sm rounded-lg px-2 py-1 sm:px-2.5 sm:py-1.5 border border-white/10 min-w-[38px] sm:min-w-[46px]">
                        <span className="text-base sm:text-xl font-black text-white tabular-nums leading-none">{pad(timeLeft.minutes)}</span>
                        <span className="text-[8px] text-teal-300 mt-0.5">دقیقه</span>
                      </div>
                      <span className="text-lg font-black text-yellow-400 animate-pulse">:</span>
                      <div className="flex flex-col items-center bg-white/10 backdrop-blur-sm rounded-lg px-2 py-1 sm:px-2.5 sm:py-1.5 border border-white/10 min-w-[38px] sm:min-w-[46px]">
                        <span className="text-base sm:text-xl font-black text-white tabular-nums leading-none">{pad(timeLeft.seconds)}</span>
                        <span className="text-[8px] text-teal-300 mt-0.5">ثانیه</span>
                      </div>
                    </div>
                  )}

                  {/* CTA Button */}
                  <button className={`flex items-center gap-1 bg-gradient-to-r ${promo.ctaBg} font-black text-[11px] sm:text-[13px] py-1.5 px-3.5 sm:py-2 sm:px-5 rounded-lg sm:rounded-xl transition-all transform hover:scale-105 shadow-lg shrink-0`}>
                    {promo.cta}
                    <ChevronLeft size={14} className="sm:size-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Small Navigation Arrows for Mobile/Desktop */}
        <button 
          onClick={() => setActiveIndex((current) => (current - 1 + promos.length) % promos.length)}
          className="absolute left-10 sm:left-4 top-1/2 -translate-y-1/2 w-6 h-6 sm:w-8 sm:h-8 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white/50 hover:text-white transition-all z-20 hidden md:flex"
        >
          <ChevronLeft size={16} className="rotate-180" />
        </button>
        <button 
          onClick={() => setActiveIndex((current) => (current + 1) % promos.length)}
          className="absolute right-10 sm:right-4 top-1/2 -translate-y-1/2 w-6 h-6 sm:w-8 sm:h-8 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white/50 hover:text-white transition-all z-20 hidden md:flex"
        >
          <ChevronLeft size={16} />
        </button>

      </div>

      {/* Close button */}
      <button
        onClick={() => setVisible(false)}
        className="absolute top-1.5 left-1.5 sm:top-3 sm:left-3 w-6 h-6 sm:w-7 sm:h-7 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center transition-colors z-20"
      >
        <X size={12} className="sm:size-3.5 text-white/70" />
      </button>

      {/* Progress Bar indicator */}
      <div className="absolute bottom-0 left-0 w-full h-[2px] bg-white/10">
        <div 
          className="h-full bg-yellow-400 transition-all duration-[5000ms] ease-linear" 
          key={activeIndex} // this forces re-render/animation restart
          style={{ width: '100%', animation: 'progress 5s linear' }}
        />
      </div>
      <style>{`
        @keyframes progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
}
