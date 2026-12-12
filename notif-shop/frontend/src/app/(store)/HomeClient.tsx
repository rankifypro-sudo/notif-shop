"use client";



import { useEffect, useState } from 'react';
import HeroSlider from '@/components/HeroSlider';
import Categories from '@/components/Categories';
import NotifTime from '@/components/NotifTime';
import ProductCarousel from '@/components/ProductCarousel';
import SpecialBanner from '@/components/SpecialBanner';
import BrandSlider from '@/components/BrandSlider';
import Features from '@/components/Features';
import FAQ from '@/components/FAQ';
import LatestBlogs from '@/components/LatestBlogs';
import { products as fallbackProducts, newProducts as fallbackNewProducts, Product } from '@/data';
import { api, mapApiProduct } from '@/lib/api';

// صفحه اصلی فروشگاه — محصولات از بک‌اند (Django + DRF) بارگذاری می‌شوند؛
// در صورت در دسترس نبودن API، داده‌ی استاتیک به‌عنوان fallback نمایش داده می‌شود.
export default function HomePage() {
  const [products, setProducts] = useState<Product[]>(fallbackProducts);
  const [newProducts, setNewProducts] = useState<Product[]>(fallbackNewProducts);

  useEffect(() => {
    let cancelled = false;
    api
      .getProducts('?limit=8')
      .then((res) => {
        if (cancelled) return;
        const mapped = res.items.map(mapApiProduct);
        if (mapped.length) setProducts(mapped);
      })
      .catch((err) => console.warn('اتصال به API برقرار نشد؛ نمایش داده‌ی محلی.', err));

    api
      .getProducts('?is_new=true&limit=8')
      .catch(() => api.getProducts('?limit=8&sort=newest')) // اگر پارامتر فیلتر پشتیبانی نشد
      .then((res) => {
        if (cancelled) return;
        const mapped = res.items.map(mapApiProduct);
        if (mapped.length) setNewProducts(mapped);
      })
      .catch((err) => console.warn('اتصال به API برقرار نشد؛ نمایش داده‌ی محلی.', err));

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <HeroSlider />
      <Categories />
      <NotifTime />

      <ProductCarousel
        title="پیشنهادهای ویژه نوتیف"
        products={products}
        bgColor="bg-[linear-gradient(135deg,rgba(254,242,242,0.96),rgba(236,253,245,0.98),rgba(220,252,231,0.92))] border border-emerald-100/80"
      />

      <SpecialBanner />

      <ProductCarousel
        title="جدیدترین محصولات"
        products={newProducts}
        bgColor="bg-[linear-gradient(135deg,rgba(236,253,250,0.98),rgba(239,246,255,0.96),rgba(250,245,255,0.98))] border border-cyan-100/80"
      />

      <BrandSlider />
      <Features />

      {/* Latest Blogs — before FAQ */}
      <LatestBlogs />

      {/* FAQ — after blogs */}
      <FAQ />
    </>
  );
}
