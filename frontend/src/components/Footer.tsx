"use client";

import { useEffect, useState } from 'react';
import { Bell, Phone, MapPin } from 'lucide-react';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function Footer() {
  const [logo, setLogo] = useState('');

  useEffect(() => {
    let cancelled = false;
    api.getPublicSettings()
      .then((s) => { if (!cancelled && s.site_logo) setLogo(String(s.site_logo)); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  return (
    <footer className="relative mt-10">
      {/* ===== WAVE SVG ===== */}
      <div className="relative -mb-1 leading-none overflow-hidden" style={{ height: '90px' }}>
        <svg
          viewBox="0 0 1440 90"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="absolute bottom-0 w-full h-full"
        >
          {/* Back wave — lighter teal */}
          <path
            d="M0,30 C240,80 480,0 720,40 C960,80 1200,10 1440,50 L1440,90 L0,90 Z"
            fill="#006956"
            opacity="0.4"
          />
          {/* Front wave — main teal */}
          <path
            d="M0,55 C180,10 360,70 600,45 C840,20 1080,65 1440,30 L1440,90 L0,90 Z"
            fill="#004d3f"
          />
          {/* Yellow sparkle dots on wave */}
          <circle cx="360" cy="52" r="4" fill="#FBBF24" opacity="0.7" />
          <circle cx="720" cy="43" r="3" fill="#FBBF24" opacity="0.5" />
          <circle cx="1080" cy="38" r="4" fill="#FBBF24" opacity="0.6" />
          <circle cx="200" cy="62" r="2.5" fill="#FDE68A" opacity="0.5" />
          <circle cx="1280" cy="48" r="2.5" fill="#FDE68A" opacity="0.5" />
        </svg>
      </div>

      {/* ===== Main Footer Body ===== */}
      <div className="relative bg-gradient-to-b from-teal-800 to-teal-900 overflow-hidden">

        {/* NOTIF watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
          <span
            className="text-[11rem] sm:text-[16rem] lg:text-[21rem] font-black tracking-widest leading-none"
            style={{ fontFamily: 'Arial Black, Arial, sans-serif', color: 'rgba(255,255,255,0.022)' }}
          >
            NOTIF
          </span>
        </div>

        {/* Yellow glow accents */}
        <div className="absolute top-0 right-[15%] w-64 h-64 bg-yellow-400/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-[10%] w-48 h-48 bg-yellow-300/4 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 pt-10 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">

            {/* Brand */}
            <div className="lg:col-span-1">
              <div className="flex items-center gap-2.5 mb-5">
                {logo ? (
                  <div className="h-12 flex items-center bg-white/95 rounded-xl px-3 shadow-lg shadow-yellow-400/5 border border-yellow-400/20">
                    <img src={logo} alt="نوتیف" className="h-8 w-auto max-w-[160px] object-contain" />
                  </div>
                ) : (
                  <>
                    <div className="w-11 h-11 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center border border-yellow-400/20 shadow-lg shadow-yellow-400/5">
                      <Bell className="text-yellow-300" size={22} />
                    </div>
                    <div>
                      <span className="text-2xl font-black text-white block leading-none">نوتیف</span>
                      <span
                        className="text-[10px] tracking-[0.35em]"
                        style={{ fontFamily: 'Arial, sans-serif', color: 'rgba(251,191,36,0.55)' }}
                      >
                        NOTIF STORE
                      </span>
                    </div>
                  </>
                )}
              </div>
              <p className="text-teal-200/65 text-sm leading-7 mb-4">
                فروشگاه تخصصی موبایل و لوازم جانبی
              </p>
              <p className="text-teal-300/40 text-xs leading-6">
                نوتیف با ارائه بهترین محصولات موبایل و لوازم جانبی با ضمانت اصالت کالا، تجربه‌ای مطمئن از خرید را فراهم می‌کند.
              </p>
              {/* Yellow accent dash */}
              <div className="mt-4 flex gap-1.5">
                <span className="w-8 h-1 bg-yellow-400 rounded-full" />
                <span className="w-3 h-1 bg-yellow-400/40 rounded-full" />
                <span className="w-1.5 h-1 bg-yellow-400/20 rounded-full" />
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <div className="flex items-center gap-2 mb-5">
                <span className="w-1 h-5 bg-yellow-400 rounded-full" />
                <h3 className="font-bold text-base text-white">دسترسی سریع</h3>
              </div>
              <ul className="space-y-3.5">
                {[
                  { label: 'صفحه اصلی', to: '/' },
                  { label: 'فروشگاه', to: '/products' },
                  { label: 'درباره ما', to: '/about' },
                  { label: 'وبلاگ', to: '/blog' },
                  { label: 'تماس با ما', to: '/contact' },
                  { label: 'سبد خرید', to: '/cart' },
                ].map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.to}
                      className="text-teal-200/55 hover:text-yellow-300 text-sm transition-all flex items-center gap-2 group"
                    >
                      <span className="w-1.5 h-1.5 bg-teal-400/50 rounded-full group-hover:bg-yellow-400 transition-colors" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <div className="flex items-center gap-2 mb-5">
                <span className="w-1 h-5 bg-yellow-400 rounded-full" />
                <h3 className="font-bold text-base text-white">ارتباط با ما</h3>
              </div>
              <div className="space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/8 rounded-xl flex items-center justify-center shrink-0 border border-yellow-400/15">
                    <Phone size={17} className="text-yellow-300" />
                  </div>
                  <div>
                    <p className="text-white font-bold text-[15px] tracking-wide" dir="ltr">0902748429</p>
                    <p className="text-teal-300/45 text-[11px] mt-0.5">پشتیبانی و مشاوره خرید</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-white/8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 border border-yellow-400/15">
                    <MapPin size={17} className="text-yellow-300" />
                  </div>
                  <p className="text-teal-200/55 text-sm leading-7">
                    رشت، حمیدیان، خیابان جمهوری، نبش کوچه ایثار، پلاک ۲۳، طبقه همکف
                  </p>
                </div>
              </div>
            </div>

            {/* Social */}
            <div>
              <div className="flex items-center gap-2 mb-5">
                <span className="w-1 h-5 bg-yellow-400 rounded-full" />
                <h3 className="font-bold text-base text-white">همراه نوتیف باشید</h3>
              </div>
              <p className="text-teal-200/55 text-sm mb-5 leading-7">
                ما را دنبال کنید تا از آخرین محصولات و تخفیف‌ها باخبر شوید.
              </p>
              <div className="flex items-center gap-3">
                <a href="#" className="w-11 h-11 bg-green-600/80 hover:bg-green-500 rounded-xl flex items-center justify-center transition-all hover:scale-110 hover:shadow-lg hover:shadow-green-500/20 border border-green-400/10" title="واتساپ">
                  <svg viewBox="0 0 24 24" fill="white" width="20" height="20"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                </a>
                <a href="#" className="w-11 h-11 bg-blue-500/80 hover:bg-blue-400 rounded-xl flex items-center justify-center transition-all hover:scale-110 hover:shadow-lg hover:shadow-blue-500/20 border border-blue-400/10" title="تلگرام">
                  <svg viewBox="0 0 24 24" fill="white" width="20" height="20"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.479.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
                </a>
                <a href="#" className="w-11 h-11 bg-gradient-to-br from-pink-500/80 to-purple-600/80 hover:from-pink-400 hover:to-purple-500 rounded-xl flex items-center justify-center transition-all hover:scale-110 hover:shadow-lg hover:shadow-purple-500/20 border border-pink-400/10" title="اینستاگرام">
                  <svg viewBox="0 0 24 24" fill="white" width="20" height="20"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright bar */}
      <div className="bg-teal-950 border-t border-yellow-400/8">
        <div className="max-w-7xl mx-auto px-4 py-4 text-center">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-teal-400/45 text-xs order-2 sm:order-1">
              تمامی حقوق برای فروشگاه <span className="text-yellow-400/70 font-bold">نوتیف</span> محفوظ است © ۱۴۰۴
            </p>
            
            <p className="text-teal-300/40 text-xs font-medium order-1 sm:order-2 flex items-center gap-1.5">
              <span>طراح:</span>
              <span className="text-yellow-400/60 font-bold">شاهین بهزاد</span>
              <span className="text-teal-500/30">|</span>
              <a href="https://veroweb.ir" target="_blank" rel="noopener noreferrer" className="hover:text-yellow-400 transition-colors tracking-wider">veroweb.ir</a>
            </p>

            <p
              className="text-[11px] tracking-[0.25em] order-3 hidden lg:block"
              style={{ fontFamily: 'Arial, sans-serif', color: 'rgba(251,191,36,0.15)' }}
            >
              NOTIF MOBILE ACCESSORIES
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
