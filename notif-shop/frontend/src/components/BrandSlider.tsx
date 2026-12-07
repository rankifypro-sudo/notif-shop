"use client";

import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, FreeMode } from 'swiper/modules';
import 'swiper/css';

const brands = [
  { name: 'Apple', emoji: '🍎' },
  { name: 'Samsung', emoji: '📱' },
  { name: 'Xiaomi', emoji: '🔧' },
  { name: 'Huawei', emoji: '🌐' },
  { name: 'JBL', emoji: '🔊' },
  { name: 'Anker', emoji: '🔋' },
  { name: 'Sony', emoji: '🎧' },
  { name: 'Baseus', emoji: '⚡' },
];

export default function BrandSlider() {
  return (
    <section className="max-w-7xl mx-auto px-4 mt-8">
      <div className="relative bg-white rounded-2xl p-5 shadow-sm overflow-hidden">
        {/* Yellow accent glow */}
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-48 h-16 bg-yellow-400/8 blur-2xl pointer-events-none" />

        <div className="flex items-center justify-center gap-2 mb-4">
          <span className="w-6 h-0.5 bg-yellow-400 rounded-full" />
          <h2 className="text-lg font-black text-gray-800">برندهای محبوب</h2>
          <span className="w-6 h-0.5 bg-yellow-400 rounded-full" />
        </div>

        <Swiper
          modules={[Autoplay, FreeMode]}
          autoplay={{ delay: 2500, disableOnInteraction: false }}
          freeMode
          loop
          spaceBetween={12}
          slidesPerView={3}
          breakpoints={{
            480: { slidesPerView: 4 },
            640: { slidesPerView: 5 },
            768: { slidesPerView: 6 },
            1024: { slidesPerView: 8 },
          }}
          dir="rtl"
        >
          {brands.map((brand, idx) => (
            <SwiperSlide key={idx}>
              <div className="flex flex-col items-center gap-2 py-3 px-2 rounded-xl hover:bg-teal-50 cursor-pointer transition-colors group">
                <div className="relative w-14 h-14 bg-gray-50 group-hover:bg-white rounded-2xl flex items-center justify-center text-2xl border border-gray-100 group-hover:border-teal-200 transition-all shadow-sm">
                  {brand.emoji}
                  {/* yellow dot on first few */}
                  {idx % 4 === 0 && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-yellow-400 rounded-full border-[1.5px] border-white" />
                  )}
                </div>
                <span className="text-xs font-semibold text-gray-600 group-hover:text-teal-700 transition-colors">
                  {brand.name}
                </span>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
