"use client";

import Link from 'next/link';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, EffectCoverflow, Mousewheel, Keyboard } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/effect-coverflow';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { Product } from '@/data';
import ProductCard from '@/components/ProductCard';

interface ProductCarouselProps {
  title: string;
  products: Product[];
  bgColor?: string;
  accentColor?: 'teal' | 'yellow';
}

export default function ProductCarousel({
  title,
  products,
  bgColor = 'bg-white',
  accentColor = 'teal',
}: ProductCarouselProps) {
  return (
    <section className="max-w-7xl mx-auto px-4 mt-8">
      <div className={`${bgColor} rounded-2xl p-5 sm:p-6 shadow-sm relative overflow-hidden`}>
        {/* Glow accent */}
        <div className="absolute -top-10 -left-10 w-32 h-32 bg-yellow-400/8 rounded-full blur-2xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between mb-5 relative z-10">
          <div className="flex items-center gap-2.5">
            <span className="w-1 h-6 bg-yellow-400 rounded-full shrink-0" />
            <h2 className="text-lg sm:text-xl font-black text-gray-800">{title}</h2>
            {accentColor === 'yellow' && <Sparkles size={16} className="text-yellow-400" />}
          </div>
          <Link
            href="/products"
            className="flex items-center gap-1 text-sm text-teal-600 hover:text-yellow-500 font-semibold transition-colors"
          >
            مشاهده همه
            <ArrowLeft size={16} />
          </Link>
        </div>

        {/* 3D Coverflow Swiper — smoother + sharper */}
        <Swiper
          modules={[Navigation, EffectCoverflow, Mousewheel, Keyboard]}
          navigation
          effect="coverflow"
          grabCursor={true}
          centeredSlides={true}
          loop={true}
          /* کلیک‌ها را بلاک نکن — کارت‌ها و دکمه‌های اکشن داخل کاروسل باید کار کنند؛
             ناوبریِ اشتباهی پس از درگ با گارد فاصلهٔ اشاره در ProductCard خنثی می‌شود */
          preventClicks={false}
          preventClicksPropagation={false}
          touchStartPreventDefault={false}
          speed={820}
          mousewheel={{ forceToAxis: true, sensitivity: 0.8 }}
          keyboard={{ enabled: true }}
          touchRatio={1.25}
          resistanceRatio={0.82}
          followFinger={true}
          watchSlidesProgress={true}
          coverflowEffect={{
            rotate: 0,
            stretch: 0,
            depth: 72,
            modifier: 0.85,
            scale: 0.965,
            slideShadows: false,
          }}
          slidesPerView={1.2}
          breakpoints={{
            480: {
              slidesPerView: 1.5,
              coverflowEffect: { rotate: 0, stretch: 0, depth: 74, modifier: 0.84, scale: 0.965, slideShadows: false },
            },
            640: {
              slidesPerView: 2.2,
              coverflowEffect: { rotate: 0, stretch: 0, depth: 76, modifier: 0.82, scale: 0.968, slideShadows: false },
            },
            768: {
              slidesPerView: 2.8,
              coverflowEffect: { rotate: 0, stretch: 0, depth: 78, modifier: 0.8, scale: 0.97, slideShadows: false },
            },
            1024: {
              slidesPerView: 3.5,
              coverflowEffect: { rotate: 0, stretch: 0, depth: 82, modifier: 0.78, scale: 0.972, slideShadows: false },
            },
            1280: {
              slidesPerView: 4.2,
              coverflowEffect: { rotate: 0, stretch: 0, depth: 86, modifier: 0.76, scale: 0.975, slideShadows: false },
            },
          }}
          dir="rtl"
          className="product-swiper product-3d-swiper !overflow-visible"
        >
          {products.map((product) => (
            <SwiperSlide key={product.id} className="pb-8 pt-2">
              <ProductCard product={product} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
