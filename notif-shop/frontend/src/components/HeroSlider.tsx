"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation, EffectFlip } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import 'swiper/css/effect-flip';
import { heroSlides } from '@/data';
import { api, type ApiBanner } from '@/lib/api';

const SLIDER_HEIGHT = 'h-[200px] sm:h-[280px] md:h-[360px] lg:h-[420px]';

// بنرهای پیش‌فرض (وقتی API در دسترس نیست یا بنری ثبت نشده)
const fallbackLeft = [
  { id: -1, title: 'هندزفری بی‌سیم', subtitle: 'صدای شفاف، آزادی کامل', img: '/images/banner-left.jpg', price: 'از ۱٬۰۹۱٬۰۰۰ تومان', alt: 'هندزفری بی‌سیم', link: '/products' },
  { id: -2, title: 'اسپیکر بلوتوثی', subtitle: 'کیفیت صدای بی‌نظیر', img: '/images/hero-earbuds.jpg', price: 'از ۸۹۰٬۰۰۰ تومان', alt: 'اسپیکر بلوتوثی', link: '/products' },
];
const fallbackRight = { title: 'لوازم جانبی خاص', subtitle: 'استایل گوشیات رو کامل کن', img: '/images/banner-right.jpg', alt: 'لوازم جانبی خاص', link: '/products' };

interface SideBanner { id: number; title: string; subtitle: string; img: string; alt: string; link: string }

const mapSide = (b: ApiBanner): SideBanner => ({
  id: b.id, title: b.title, subtitle: b.subtitle ?? '', img: b.image, alt: b.alt_text ?? b.title, link: b.link || '/products',
});

export default function HeroSlider() {
  const [slides, setSlides] = useState(() => heroSlides.map((s) => ({ ...s, link: '/products' as string, isApi: false, apiId: undefined as number | undefined })));
  const [leftBanners, setLeftBanners] = useState<SideBanner[]>(fallbackLeft.map((b) => ({ ...b })));
  interface RightBanner { id: number; title: string; subtitle: string; img: string; alt: string; link: string }
  const [rightBanner, setRightBanner] = useState<RightBanner>({ id: 0, ...fallbackRight });

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [hero, left, right] = await Promise.all([
          api.getActiveBanners('hero'),
          api.getActiveBanners('sidebar_left'),
          api.getActiveBanners('sidebar_right'),
        ]);
        if (cancelled) return;
        if (hero.length > 0) {
          setSlides(hero.map((b) => ({
            id: b.id,
            title: b.title,
            subtitle: b.subtitle ?? '',
            cta: 'مشاهده',
            image: b.image,
            bgColor: 'from-teal-700 to-teal-900',
            link: b.link || '/products',
            isApi: true,
            apiId: b.id,
          })));
        }
        if (left.length > 0) {
          setLeftBanners(left.slice().sort((a, b) => a.sort_order - b.sort_order).slice(0, 2).map(mapSide));
        }
        if (right.length > 0) {
          const b = right.slice().sort((a, c) => a.sort_order - c.sort_order)[0];
          setRightBanner(mapSide(b));
        }
      } catch {
        /* fallback محلی باقی می‌ماند */
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const track = (id?: number) => { if (id && id > 0) api.trackBannerClick(id).catch(() => {}); };

  return (
    <section className="max-w-7xl mx-auto px-4 mt-4">
      <div className="flex gap-3 lg:gap-4">
        {/* Left Side Banners — two stacked squares (Desktop) */}
        <div className={`hidden lg:flex flex-col gap-3 w-[200px] xl:w-[220px] shrink-0 ${SLIDER_HEIGHT}`}>
          {leftBanners.map((banner) => (
            <Link
              key={banner.id}
              href={banner.link}
              onClick={() => track(banner.id)}
              className="relative rounded-2xl overflow-hidden flex-1 group"
            >
              <img
                src={banner.img}
                alt={banner.alt}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
              <div className="absolute bottom-3 right-3 left-3 text-white">
                <p className="text-[10px] opacity-80">{banner.subtitle}</p>
                <h3 className="font-bold text-sm xl:text-base leading-snug">{banner.title}</h3>
                <span className="mt-1.5 inline-block bg-teal-500 group-hover:bg-teal-600 text-white text-[10px] py-1.5 px-3 rounded-lg transition-colors">
                  مشاهده محصولات
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Main Slider (Center) */}
        <div className={`flex-1 rounded-2xl overflow-hidden relative ${SLIDER_HEIGHT}`}>
          <Swiper
            modules={[Autoplay, Pagination, Navigation, EffectFlip]}
            effect="flip"
            flipEffect={{ slideShadows: true, limitRotation: true }}
            autoplay={{ delay: 4000, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            navigation
            loop
            className="hero-swiper w-full h-full rounded-2xl"
            dir="rtl"
          >
            {slides.map((slide) => (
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
                    <Link
                      href={slide.link}
                      onClick={() => track(slide.apiId)}
                      className="inline-block bg-teal-500 hover:bg-teal-600 text-white font-bold py-2.5 px-6 sm:py-3 sm:px-8 rounded-xl transition-all transform hover:scale-105 shadow-lg"
                    >
                      {slide.cta}
                    </Link>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        {/* Right Side Banner — full height rectangle (Desktop) */}
        <div className={`hidden lg:block w-[200px] xl:w-[220px] shrink-0 ${SLIDER_HEIGHT}`}>
          <Link
            href={rightBanner.link}
            onClick={() => track(rightBanner.id)}
            className="relative rounded-2xl overflow-hidden h-full group block"
          >
            <img
              src={rightBanner.img}
              alt={rightBanner.alt}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <div className="absolute top-5 right-4 left-4 text-white">
              <h3 className="font-black text-lg xl:text-xl leading-snug">{rightBanner.title}</h3>
              <p className="text-xs mt-1 opacity-80">{rightBanner.subtitle}</p>
            </div>
            <div className="absolute bottom-4 right-4 left-4">
              <span className="block text-center w-full bg-white/90 group-hover:bg-white text-teal-800 font-bold text-sm py-2.5 px-5 rounded-xl transition-colors shadow-lg">
                شروع خرید
              </span>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
