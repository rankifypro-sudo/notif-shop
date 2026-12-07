"use client";

import { Home, Search, Grid3X3, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function MobileNav() {
  const pathname = usePathname() ?? '/';

  const items = [
    {
      id: '/',
      label: 'خانه',
      icon: Home,
      gradient: 'from-teal-500 to-emerald-500',
      glow: 'shadow-teal-500/35',
      soft: 'bg-teal-50 text-teal-600',
    },
    {
      id: '/blog',
      label: 'وبلاگ',
      icon: Grid3X3,
      gradient: 'from-violet-500 to-fuchsia-500',
      glow: 'shadow-fuchsia-500/30',
      soft: 'bg-violet-50 text-violet-600',
    },
    {
      id: '/contact',
      label: 'تماس',
      icon: Search,
      gradient: 'from-cyan-500 to-sky-500',
      glow: 'shadow-cyan-500/30',
      soft: 'bg-cyan-50 text-cyan-600',
    },
    {
      id: '/about',
      label: 'درباره',
      icon: User,
      gradient: 'from-amber-400 to-orange-500',
      glow: 'shadow-orange-500/30',
      soft: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <nav className="md:hidden fixed bottom-4 left-4 right-4 z-50">
      <div className="relative rounded-[26px] border border-teal-400/20 bg-gradient-to-br from-teal-800/90 via-teal-700/85 to-teal-800/90 backdrop-blur-xl shadow-[0_18px_40px_rgba(0,77,63,0.3)] px-2 py-2.5 overflow-hidden">
        {/* floating light */}
        <div className="absolute inset-x-6 top-0 h-7 bg-gradient-to-r from-transparent via-teal-300/15 to-transparent blur-md pointer-events-none" />
        <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-32 h-14 bg-teal-300/10 blur-2xl rounded-full pointer-events-none" />

        <div className="relative flex items-end justify-around gap-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.id;

            return (
              <Link
                key={item.id}
                href={item.id}
                className="relative flex flex-col items-center gap-1 min-w-0 px-1"
              >
                {/* active glow */}
                {isActive && (
                  <div className={`absolute -top-2 w-14 h-14 rounded-2xl blur-xl bg-white/30 ${item.glow}`} />
                )}

                <div
                  className={`relative transition-all duration-300 ${
                    isActive ? '-translate-y-2 scale-105' : 'translate-y-0 scale-100'
                  }`}
                >
                  <div
                    className={`relative rounded-[18px] p-[2px] shadow-lg transition-all duration-300 ${
                      isActive
                        ? `bg-gradient-to-br ${item.gradient} ${item.glow}`
                        : 'bg-white/80 shadow-slate-200/60'
                    }`}
                  >
                    <div
                      className={`relative flex h-11 w-11 items-center justify-center rounded-[16px] transition-all duration-300 ${
                        isActive
                          ? 'bg-white/12 text-white'
                          : `${item.soft} shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]`
                      }`}
                    >
                      {/* top shine */}
                      <span className="absolute top-1 left-1/2 h-2.5 w-7 -translate-x-1/2 rounded-full bg-white/25 blur-[2px]" />
                      {/* bottom depth */}
                      <span className="absolute inset-x-2 bottom-1 h-2 rounded-full bg-black/8 blur-[3px]" />

                      <Icon size={20} strokeWidth={isActive ? 2.6 : 2.1} className="relative z-10" />
                    </div>
                  </div>

                  {isActive && (
                    <span className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-yellow-400 shadow-[0_0_10px_rgba(251,191,36,0.8)]" />
                  )}
                </div>

                <span
                  className={`text-[10px] transition-all duration-300 ${
                    isActive
                      ? 'font-black text-white opacity-100'
                      : 'font-semibold text-teal-200/70 opacity-90'
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
