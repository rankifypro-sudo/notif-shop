"use client";

import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import 'swiper/css/effect-fade';
import { heroSlides } from '@/data';

const SLIDER_HEIGHT = 'h-[200px] sm:h-[280px] md:h-[360px] lg:h-[420px]';

export default function HeroSlider() {
  return (
    <section className="max-w-7xl mx-auto px-4 mt-4">
      <div className="flex gap-3 lg:gap-4">
        {/* Left Side Banners — two stacked squares (Desktop) */}
        <div className={`hidden lg:flex flex-col gap-3 w-[200px] xl:w-[220px] shrink-0 ${SLIDER_HEIGHT}`}>
          {/* Top banner */}
          <div className="relative rounded-2xl overflow-hidden flex-1 group cursor-pointer">
            <img
              src="/images/banner-left.jpg"
              alt="هندزفری بی‌سیم"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
            <div className="absolute bottom-3 right-3 left-3 text-white">
              <p className="text-[10px] opacity-80">صدای شفاف، آزادی کامل</p>
              <h3 className="font-bold text-sm xl:text-base leading-snug">هندزفری بی‌سیم</h3>
              <p className="text-[11px] mt-0.5 text-teal-300">از ۱٬۰۹۱٬۰۰۰ تومان</p>
              <button className="mt-1.5 bg-teal-500 hover:bg-teal-600 text-white text-[10px] py-1.5 px-3 rounded-lg transition-colors">
                مشاهده محصولات
              </button>
            </div>
          </div>

          {/* Bottom banner */}
          <div className="relative rounded-2xl overflow-hidden flex-1 group cursor-pointer">
            <img
              src="/images/hero-earbuds.jpg"
              alt="اسپیکر بلوتوثی"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
            <div className="absolute bottom-3 right-3 left-3 text-white">
              <p className="text-[10px] opacity-80">کیفیت صدای بی‌نظیر</p>
              <h3 className="font-bold text-sm xl:text-base leading-snug">اسپیکر بلوتوثی</h3>
              <p className="text-[11px] mt-0.5 text-teal-300">از ۸۹۰٬۰۰۰ تومان</p>
              <button className="mt-1.5 bg-teal-500 hover:bg-teal-600 text-white text-[10px] py-1.5 px-3 rounded-lg transition-colors">
                مشاهده محصولات
              </button>
            </div>
          </div>
        </div>

        {/* Main Slider (Center) */}
        <div className={`flex-1 rounded-2xl overflow-hidden relative ${SLIDER_HEIGHT}`}>
          <Swiper
            modules={[Autoplay, Pagination, Navigation, EffectFade]}
            effect="fade"
            autoplay={{ delay: 4000, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            navigation
            loop
            className="hero-swiper w-full h-full rounded-2xl"
            dir="rtl"
          >
            {heroSlides.map((slide) => (
              <SwiperSlide key={slide.id}>
                <div className="relative w-full h-full">
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-l from-black/60 via-black/30 to-transparent" />
                  <div className="absolute top-1/2 right-6 sm:right-10 -translate-y-1/2 text-white max-w-md">
                    <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-black leading-tight mb-2 sm:mb-3 drop-shadow-lg">
                      {slide.title}
                    </h2>
                    <p className="text-sm sm:text-base opacity-90 mb-3 sm:mb-5 drop-shadow">
                      {slide.subtitle}
                    </p>
                    <button className="bg-teal-500 hover:bg-teal-600 text-white font-bold py-2.5 px-6 sm:py-3 sm:px-8 rounded-xl transition-all transform hover:scale-105 shadow-lg">
                      {slide.cta}
                    </button>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* Right Side Banner — full height rectangle (Desktop) */}
        <div className={`hidden lg:block w-[200px] xl:w-[220px] shrink-0 ${SLIDER_HEIGHT}`}>
          <div className="relative rounded-2xl overflow-hidden h-full group cursor-pointer">
            <img
              src="/images/banner-right.jpg"
              alt="لوازم جانبی خاص"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <div className="absolute top-5 right-4 left-4 text-white">
              <h3 className="font-black text-lg xl:text-xl leading-snug">لوازم جانبی خاص</h3>
              <p className="text-xs mt-1 opacity-80">استایل گوشیات رو کامل کن</p>
            </div>
            <div className="absolute bottom-4 right-4 left-4">
              <button className="w-full bg-white/90 hover:bg-white text-teal-800 font-bold text-sm py-2.5 px-5 rounded-xl transition-colors shadow-lg">
                شروع خرید
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
