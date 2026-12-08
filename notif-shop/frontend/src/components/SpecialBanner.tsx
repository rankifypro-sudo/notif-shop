"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, type ApiBanner } from '@/lib/api';

interface PromoTile { id: number; tag: string; title: string; subtitle: string; cta: string; link: string; img: string; dark: boolean }

// fallback محلی وقتی API در دسترس نیست
const fallbackTiles: PromoTile[] = [
  { id: -1, tag: '✦ تا ۳۰٪ تخفیف', title: 'فروش ویژه موبایل', subtitle: 'بهترین قیمت‌ها فقط در نوتیف', cta: 'مشاهده محصولات', link: '/products', img: '/images/hero-mobile.jpg', dark: false },
  { id: -2, tag: '✦ ارسال رایگان', title: 'لوازم جانبی اورجینال', subtitle: 'گارانتی اصالت و کیفیت', cta: 'خرید کنید', link: '/products', img: '/images/hero-accessories.jpg', dark: true },
];

const mapTile = (b: ApiBanner): PromoTile => ({
  id: b.id,
  tag: b.subtitle ?? '✦ ویژه',
  title: b.title,
  subtitle: b.description ?? '',
  cta: 'مشاهده',
  link: b.link || '/products',
  img: b.image,
  dark: b.sort_order % 2 === 1,
});

/**
 * بنرهای پروموشن زیر اسلایدر — داده‌محور از /banners/active?placement=promo
 * (همان بنرهایی که از داشبورد مدیریت می‌شوند). بدون داده → fallback محلی.
 */
export default function SpecialBanner() {
  const [tiles, setTiles] = useState<PromoTile[]>(fallbackTiles);

  useEffect(() => {
    let cancelled = false;
    api.getActiveBanners('promo')
      .then((rows) => {
        if (cancelled) return;
        const mapped = rows.slice().sort((a, b) => a.sort_order - b.sort_order).slice(0, 2).map(mapTile);
        if (mapped.length > 0) setTiles(mapped);
      })
      .catch(() => { /* fallback باقی می‌ماند */ });
    return () => { cancelled = true; };
  }, []);

  return (
    <section className="max-w-7xl mx-auto px-4 mt-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tiles.map((tile) => (
          <Link
            key={tile.id}
            href={tile.link}
            onClick={() => { if (tile.id > 0) api.trackBannerClick(tile.id).catch(() => {}); }}
            className={`relative rounded-2xl overflow-hidden h-40 sm:h-48 cursor-pointer group ${
              tile.dark
                ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-teal-900'
                : 'bg-gradient-to-br from-teal-700 via-teal-600 to-teal-800'
            }`}
          >
            <div
              className="absolute inset-0 bg-cover bg-center opacity-20 group-hover:opacity-30 transition-opacity duration-500"
              style={{ backgroundImage: `url('${tile.img}')` }}
            />
            <div className={`absolute inset-0 bg-gradient-to-l ${tile.dark ? 'from-transparent to-gray-900/85' : 'from-transparent to-teal-800/85'}`} />

            <div className="relative z-10 p-6 flex flex-col justify-center h-full">
              <span className="inline-flex items-center gap-1.5 bg-yellow-400/20 text-yellow-300 text-xs font-bold px-3 py-1 rounded-full border border-yellow-400/30 w-fit mb-2">
                {tile.tag}
              </span>
              <h3 className="text-white text-xl sm:text-2xl font-black mb-1.5">{tile.title}</h3>
              <p className={`text-sm mb-3 ${tile.dark ? 'text-gray-300/80' : 'text-teal-100/80'}`}>{tile.subtitle}</p>
              <span className={`text-sm py-2 px-5 rounded-xl w-fit transition-all font-black shadow-lg ${
                tile.dark
                  ? 'bg-teal-500 group-hover:bg-yellow-400 text-white group-hover:text-teal-900 shadow-yellow-400/20'
                  : 'bg-yellow-400 group-hover:bg-yellow-300 text-teal-900 shadow-yellow-500/20'
              }`}>
                {tile.cta}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
