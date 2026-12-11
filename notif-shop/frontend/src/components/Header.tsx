"use client";

import { useEffect, useState } from 'react';
import {
  Search,
  Heart,
  ShoppingCart,
  User,
  Menu,
  X,
  Bell,
  Flame,
  ChevronLeft,
  ChevronDown,
  Smartphone,
  Headphones,
  BatteryCharging,
  PlugZap,
  Shield,
  Package,
  LayoutGrid,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cartCount, subscribeCart } from '@/lib/cart';
import { api, type ApiCategory } from '@/lib/api';

const CATEGORY_ICONS: Record<string, any> = {
  mobile: Smartphone,
  headphones: Headphones,
  powerbank: BatteryCharging,
  'charger-cable': PlugZap,
  'case-glass': Shield,
  accessories: Package,
};
const catIcon = (slug: string) => CATEGORY_ICONS[slug] ?? Package;

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobilePromos, setMobilePromos] = useState<Array<{ id: number; text: string; badge: string }>>([]);
  const [mobilePromoIndex, setMobilePromoIndex] = useState(0);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<number>(0);
  const [logo, setLogo] = useState('');
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const pathname = usePathname() ?? '/';
  const router = useRouter();

  // تعداد اقلام سبد — زنده و همگام بین تب‌ها
  useEffect(() => {
    const update = () => setItems(cartCount());
    update();
    return subscribeCart(update);
  }, []);

  // لوگو از تنظیمات سایت (پنل مدیریت → ظاهر سایت)
  useEffect(() => {
    let cancelled = false;
    api.getPublicSettings()
      .then((s) => { if (!cancelled && s.site_logo) setLogo(String(s.site_logo)); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  // دسته‌بندی‌ها برای مگامنو
  useEffect(() => {
    let cancelled = false;
    api.getCategories()
      .then((rows) => { if (!cancelled) setCategories(rows); })
      .catch(() => { /* سکوت */ });
    return () => { cancelled = true; };
  }, []);

  // بستن مگامنو با تغییر مسیر
  useEffect(() => { setMegaOpen(false); setMenuOpen(false); }, [pathname]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
    setMenuOpen(false);
  };

  useEffect(() => {
    let cancelled = false;
    api.getActivePromos()
      .then((rows) => {
        if (cancelled) return;
        setMobilePromos(rows.filter((p) => p.is_active).map((p) => ({
          id: p.id,
          text: p.title,
          badge: p.tag ?? 'ویژه',
        })));
      })
      .catch(() => { if (!cancelled) setMobilePromos([]); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (mobilePromos.length <= 1) return;
    const interval = setInterval(() => {
      setMobilePromoIndex((current) => (current + 1) % mobilePromos.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [mobilePromos.length]);

  const navLinks = [
    { label: 'صفحه اصلی', to: '/' },
    { label: 'فروشگاه', to: '/products' },
    { label: 'وبلاگ', to: '/blog' },
    { label: 'درباره ما', to: '/about' },
    { label: 'تماس با ما', to: '/contact' },
  ];

  return (
    <header className="bg-white/95 backdrop-blur-md shadow-sm sticky top-0 z-50">
      {/* ─── Mega Menu (دسکتاپ) ─── */}
      {megaOpen && (
        <div
          className="hidden lg:block absolute top-full right-0 left-0 z-40"
          onMouseEnter={() => setMegaOpen(true)}
          onMouseLeave={() => setMegaOpen(false)}
        >
          <div className="max-w-7xl mx-auto px-4 pt-3 pb-5">
            <div className="relative bg-white/95 backdrop-blur-2xl rounded-3xl border border-teal-100/70 shadow-[0_30px_80px_-20px_rgba(0,77,63,0.35)] overflow-hidden animate-[megaIn_.28s_cubic-bezier(.22,1.2,.36,1)]">
              {/* نوار گرادیان بالایی */}
              <div className="h-1.5 w-full bg-gradient-to-l from-teal-400 via-yellow-400 to-teal-600" />
              <div className="p-6 grid grid-cols-12 gap-6">
                {/* ستون معرفی */}
                <div className="col-span-3 bg-gradient-to-br from-teal-700 via-teal-800 to-[#003b2f] rounded-2xl p-6 flex flex-col justify-between text-white relative overflow-hidden">
                  <div className="absolute -top-10 -left-10 w-40 h-40 bg-yellow-400/20 rounded-full blur-3xl" />
                  <div className="relative">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mb-4">
                      <LayoutGrid size={22} className="text-yellow-300" />
                    </div>
                    <h3 className="text-lg font-black leading-snug">همهٔ دسته‌بندی‌های نوتیف</h3>
                    <p className="text-[11px] text-teal-100/80 mt-2 leading-5">موبایل و لوازم جانبی اصل با ضمانت اصالت — همه‌چیز یک‌جا</p>
                  </div>
                  <Link href="/products" className="relative mt-6 inline-flex items-center gap-2 text-xs font-black bg-yellow-400 text-teal-900 rounded-xl px-4 py-2.5 hover:bg-yellow-300 transition-colors w-fit">
                    مشاهدهٔ همهٔ محصولات <ChevronLeft size={13} />
                  </Link>
                </div>
                {/* شبکهٔ دسته‌ها */}
                <div className="col-span-9 grid grid-cols-3 gap-3">
                  {categories.map((cat) => {
                    const Icon = catIcon(cat.slug);
                    return (
                      <Link
                        key={cat.id}
                        href={`/products?category=${encodeURIComponent(cat.slug)}`}
                        className="group/item flex items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50/60 hover:bg-teal-50 hover:border-teal-200 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-teal-600/10"
                      >
                        <span className="w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 text-white flex items-center justify-center shadow-md shadow-teal-600/25 group-hover/item:scale-110 group-hover/item:from-yellow-400 group-hover/item:to-amber-500 group-hover/item:text-teal-900 transition-all duration-300">
                          <Icon size={20} />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-sm font-black text-gray-800 group-hover/item:text-teal-800 transition-colors">{cat.name}</span>
                          <span className="block text-[10px] text-gray-400 mt-0.5">{cat.product_count?.toLocaleString('fa-IR')} محصول</span>
                        </span>
                        <ChevronLeft size={14} className="mr-auto text-gray-300 group-hover/item:text-teal-600 group-hover/item:-translate-x-1 transition-all" />
                      </Link>
                    );
                  })}
                  {categories.length === 0 && (
                    <div className="col-span-3 flex items-center justify-center text-sm text-gray-400 py-10">دسته‌بندی‌ها بارگذاری می‌شوند…</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0" aria-label="نوتیف — صفحهٔ اصلی">
            {logo ? (
              <img src={logo} alt="نوتیف" className="h-9 sm:h-11 w-auto max-w-[150px] sm:max-w-[180px] object-contain" />
            ) : (
              <>
                <div className="w-9 h-9 sm:w-10 sm:h-10 bg-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20">
                  <Bell className="text-white" size={20} />
                </div>
                <span className="text-xl sm:text-2xl font-black text-teal-800 tracking-tight">نوتیف</span>
              </>
            )}
          </Link>

          {/* Search Bar - Desktop */}
          <div className="hidden md:flex flex-1 max-w-xl">
            <form onSubmit={submitSearch} className="relative w-full" role="search">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجوی موبایل، هندزفری، قاب و لوازم جانبی ..."
                aria-label="جستجوی محصولات"
                className="w-full bg-gray-100 rounded-xl py-2.5 px-4 pr-11 text-sm border-2 border-transparent focus:border-teal-400 focus:bg-white focus:outline-none transition-all"
              />
              <button type="submit" aria-label="جستجو" className="absolute right-0 top-0 h-full px-3 flex items-center">
                <Search className="text-gray-400 hover:text-teal-600 transition-colors" size={18} />
              </button>
            </form>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-4 text-sm font-medium text-gray-700">
            <Link href="/" className={`hover:text-teal-600 transition-colors relative after:absolute after:bottom-[-4px] after:right-0 after:h-0.5 after:bg-teal-500 after:transition-all ${pathname === '/' ? 'text-teal-600 after:w-full' : 'after:w-0 hover:after:w-full'}`}>
              صفحه اصلی
            </Link>

            {/* تب دسته‌بندی‌ها — مگامنو */}
            <button
              type="button"
              aria-expanded={megaOpen}
              aria-haspopup="true"
              onClick={() => setMegaOpen((v) => !v)}
              onMouseEnter={() => setMegaOpen(true)}
              className={`flex items-center gap-1 transition-colors relative py-1 ${megaOpen ? 'text-teal-600' : 'hover:text-teal-600'}`}
            >
              دسته‌بندی‌ها
              <ChevronDown size={15} strokeWidth={2.5} className={`transition-transform duration-300 ${megaOpen ? 'rotate-180' : ''}`} />
              <span className={`absolute bottom-[-4px] right-0 h-0.5 bg-teal-500 transition-all duration-300 ${megaOpen ? 'w-full' : 'w-0'}`} />
            </button>

            <Link href="/products" className={`hover:text-teal-600 transition-colors relative after:absolute after:bottom-[-4px] after:right-0 after:h-0.5 after:bg-teal-500 after:transition-all ${pathname === '/products' ? 'text-teal-600 after:w-full' : 'after:w-0 hover:after:w-full'}`}>
              فروشگاه
            </Link>

            {/* تب هات‌سیل — جذاب و آتشین */}
            <Link
              href="/products?discounted=1"
              className="relative inline-flex items-center gap-1.5 font-black text-[12px] text-white bg-gradient-to-l from-orange-600 via-red-500 to-rose-500 rounded-full pl-4 pr-3 py-2 shadow-lg shadow-red-500/30 hover:shadow-xl hover:shadow-orange-500/40 hover:scale-105 active:scale-95 transition-all duration-200 overflow-hidden group/hs"
            >
              <span className="absolute inset-0 bg-gradient-to-l from-yellow-400/0 via-white/25 to-yellow-400/0 -translate-x-full group-hover/hs:translate-x-full transition-transform duration-700" />
              <Flame size={14} className="relative text-yellow-300 fill-yellow-400 animate-pulse" />
              <span className="relative">هات‌سیل</span>
              <span className="relative text-[8px] font-bold bg-white/25 rounded-full px-1.5 py-0.5 leading-none">ویژه</span>
            </Link>

            <Link href="/blog" className={`hover:text-teal-600 transition-colors relative after:absolute after:bottom-[-4px] after:right-0 after:h-0.5 after:bg-teal-500 after:transition-all ${pathname.startsWith('/blog') ? 'text-teal-600 after:w-full' : 'after:w-0 hover:after:w-full'}`}>
              وبلاگ
            </Link>
            <Link href="/about" className={`hover:text-teal-600 transition-colors relative after:absolute after:bottom-[-4px] after:right-0 after:h-0.5 after:bg-teal-500 after:transition-all ${pathname === '/about' ? 'text-teal-600 after:w-full' : 'after:w-0 hover:after:w-full'}`}>
              درباره ما
            </Link>
            <Link href="/contact" className={`hover:text-teal-600 transition-colors relative after:absolute after:bottom-[-4px] after:right-0 after:h-0.5 after:bg-teal-500 after:transition-all ${pathname === '/contact' ? 'text-teal-600 after:w-full' : 'after:w-0 hover:after:w-full'}`}>
              تماس با ما
            </Link>
          </nav>

          {/* Icons */}
          <div className="flex items-center gap-3">
            <Link href="/account" aria-label="حساب کاربری" className="relative p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <User size={22} className="text-gray-600" />
            </Link>
            <Link href="/favorites" aria-label="علاقه‌مندی‌ها" className="hidden md:flex relative p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <Heart size={22} className="text-gray-600" />
            </Link>
            <Link href="/cart" aria-label="سبد خرید" className="relative p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <ShoppingCart size={22} className="text-gray-600" />
              {items > 0 && (
                <span className="absolute -top-0.5 -left-0.5 min-w-5 h-5 px-1 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                  {items.toLocaleString('fa-IR')}
                </span>
              )}
            </Link>
            <button
              className="lg:hidden p-2 hover:bg-gray-100 rounded-xl transition-colors"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="منو"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* بستن مگامنو هنگام خروج از ناحیه (بیرون از پنل) */}
        {megaOpen && (
          <button aria-label="بستن دسته‌بندی‌ها" className="hidden lg:block fixed inset-0 -z-10 cursor-default" onClick={() => setMegaOpen(false)} />
        )}

        {/* Mobile Thin Promo — below brand, before search */}
        {mobilePromos.length > 0 && (
        <div className="md:hidden mt-3 mb-3">
          <div className="relative h-10 rounded-2xl overflow-hidden border border-teal-100 bg-gradient-to-r from-white via-teal-50/70 to-white shadow-[0_8px_20px_rgba(0,139,114,0.08)]">
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 left-[15%] w-20 h-20 bg-yellow-400/8 rounded-full blur-2xl" />
              <div className="absolute bottom-0 right-[10%] w-20 h-20 bg-teal-400/8 rounded-full blur-2xl" />
            </div>

            {mobilePromos.map((promo, index) => {
              const isActive = index === mobilePromoIndex;

              return (
                <Link
                  key={promo.id}
                  href="/products"
                  className={`absolute inset-0 flex items-center px-3 transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                    isActive
                      ? 'opacity-100 translate-y-0 scale-100'
                      : 'opacity-0 translate-y-2 scale-[0.98] pointer-events-none'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="relative w-6 h-6 rounded-xl bg-white shadow-sm border border-white/60 flex items-center justify-center shrink-0">
                        <Flame size={13} className="relative text-orange-400" />
                      </div>
                      <p className="text-[11px] font-bold text-gray-700 truncate">{promo.text}</p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[9px] font-black px-2 py-1 rounded-full border bg-yellow-400/15 text-yellow-700 border-yellow-300/30">
                        {promo.badge}
                      </span>
                      <div className="w-5 h-5 rounded-full bg-teal-500/10 flex items-center justify-center text-teal-600">
                        <ChevronLeft size={11} />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}

            <div className="absolute bottom-0 left-0 h-[2px] w-full bg-teal-100/80 overflow-hidden">
              <div
                key={mobilePromoIndex}
                className="h-full bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-300 animate-[mobilePromoProgress_3.5s_linear]"
              />
            </div>
          </div>
        </div>
        )}

        {/* Mobile Search */}
        <div className="md:hidden">
          <form onSubmit={submitSearch} className="relative w-full" role="search">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجو در نوتیف ..."
              aria-label="جستجوی محصولات"
              className="w-full bg-gray-100 rounded-xl py-2.5 px-4 pr-11 text-sm border-2 border-transparent focus:border-teal-400 focus:bg-white focus:outline-none transition-all"
            />
            <button type="submit" aria-label="جستجو" className="absolute right-0 top-0 h-full px-3 flex items-center">
              <Search className="text-gray-400" size={18} />
            </button>
          </form>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="lg:hidden bg-white border-t animate-fade-in-up">
          <nav className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-2">
            <Link href="/" className={`py-2.5 px-4 rounded-xl font-medium transition-colors ${pathname === '/' ? 'bg-teal-50 text-teal-700' : 'hover:bg-teal-50 hover:text-teal-700 text-gray-700'}`} onClick={() => setMenuOpen(false)}>
              صفحه اصلی
            </Link>

            {/* هات‌سیل موبایل */}
            <Link href="/products?discounted=1" onClick={() => setMenuOpen(false)}
              className="py-2.5 px-4 rounded-xl font-black text-white bg-gradient-to-l from-orange-600 via-red-500 to-rose-500 flex items-center gap-2 shadow-md shadow-red-500/25">
              <Flame size={16} className="text-yellow-300 fill-yellow-400" /> هات‌سیل <span className="text-[9px] bg-white/25 rounded-full px-2 py-0.5 mr-auto">ویژه</span>
            </Link>

            {/* دسته‌بندی‌ها در موبایل */}
            <div className="pt-1">
              <p className="px-4 text-[10px] font-black text-gray-400 mb-1.5 flex items-center gap-1"><LayoutGrid size={11} /> دسته‌بندی‌ها</p>
              <div className="grid grid-cols-3 gap-2 px-1">
                {categories.map((cat) => {
                  const Icon = catIcon(cat.slug);
                  return (
                    <Link key={cat.id} href={`/products?category=${encodeURIComponent(cat.slug)}`} onClick={() => setMenuOpen(false)}
                      className="flex flex-col items-center gap-1.5 rounded-2xl border border-gray-100 bg-gray-50 hover:bg-teal-50 hover:border-teal-200 p-3 transition-colors">
                      <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 text-white flex items-center justify-center"><Icon size={17} /></span>
                      <span className="text-[10px] font-bold text-gray-700 text-center leading-4">{cat.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {[
              { label: 'فروشگاه', to: '/products' },
              { label: 'وبلاگ', to: '/blog' },
              { label: 'درباره ما', to: '/about' },
              { label: 'تماس با ما', to: '/contact' },
            ].map((link) => (
              <Link
                key={link.label}
                href={link.to}
                className={`py-2.5 px-4 rounded-xl font-medium transition-colors ${
                  pathname === link.to
                    ? 'bg-teal-50 text-teal-700'
                    : 'hover:bg-teal-50 hover:text-teal-700 text-gray-700'
                }`}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
