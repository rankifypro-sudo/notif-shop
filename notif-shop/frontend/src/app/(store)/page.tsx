"use client";

import HeroSlider from '@/components/HeroSlider';
import Categories from '@/components/Categories';
import ProductCarousel from '@/components/ProductCarousel';
import SpecialBanner from '@/components/SpecialBanner';
import BrandSlider from '@/components/BrandSlider';
import Features from '@/components/Features';
import FAQ from '@/components/FAQ';
import LatestBlogs from '@/components/LatestBlogs';
import { products, newProducts } from '@/data';

export default function HomePage() {
  return (
    <>
      <HeroSlider />
      <Categories />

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
