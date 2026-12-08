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
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cartCount, subscribeCart } from '@/lib/cart';
import { api } from '@/lib/api';

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobilePromoIndex, setMobilePromoIndex] = useState(0);
  const [mobilePromos, setMobilePromos] = useState<Array<{ id: number; text: string; badge: string }>>([]);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<number>(0);
  const pathname = usePathname() ?? '/';
  const router = useRouter();

  // تعداد اقلام سبد — زنده و همگام بین تب‌ها
  useEffect(() => {
    const update = () => setItems(cartCount());
    update();
    return subscribeCart(update);
  }, []);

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
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 bg-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/20">
              <Bell className="text-white" size={20} />
            </div>
            <span className="text-xl sm:text-2xl font-black text-teal-800 tracking-tight">نوتیف</span>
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
          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-gray-700">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.to}
                className={`hover:text-teal-600 transition-colors relative after:absolute after:bottom-[-4px] after:right-0 after:h-0.5 after:bg-teal-500 after:transition-all ${
                  pathname === link.to
                    ? 'text-teal-600 after:w-full'
                    : 'after:w-0 hover:after:w-full'
                }`}
              >
                {link.label}
              </Link>
            ))}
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
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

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
            {navLinks.map((link) => (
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
