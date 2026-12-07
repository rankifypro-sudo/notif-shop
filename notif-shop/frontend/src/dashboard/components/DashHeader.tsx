"use client";

import { Bell, Search, Moon, Sun, LogOut, Settings, User, ChevronDown, Package, FileText, AlertCircle } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

const notifications = [
  { id: 1, text: 'سفارش جدید #NO-1025 ثبت شد', time: '۲ دقیقه پیش', type: 'order', read: false },
  { id: 2, text: 'موجودی پاوربانک ۲۰۰۰۰ به صفر رسید', time: '۱ ساعت پیش', type: 'stock', read: false },
  { id: 3, text: 'نظر جدید روی iPhone 15 Pro', time: '۳ ساعت پیش', type: 'review', read: true },
  { id: 4, text: 'سفارش #NO-1023 تکمیل شد', time: 'دیروز', type: 'order', read: true },
];

const notiIcons: Record<string, any> = { order: Package, stock: AlertCircle, review: FileText };

export default function DashHeader({ title }: { title: string }) {
  const [dark, setDark] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notiOpen, setNotiOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const notiRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    setDark(localStorage.getItem('admin_dark') === '1');
  }, []);

  useEffect(() => {
    if (dark) { document.documentElement.classList.add('dark'); localStorage.setItem('admin_dark', '1'); }
    else { document.documentElement.classList.remove('dark'); localStorage.setItem('admin_dark', '0'); }
  }, [dark]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (notiRef.current && !notiRef.current.contains(e.target as Node)) setNotiOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-white/90 dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 px-5 py-3.5 flex items-center justify-between transition-colors">
      <div className="flex items-center gap-3">
        <div className="lg:hidden w-6" />
        <div>
          <h1 className="text-lg font-black text-gray-800 dark:text-white">{title}</h1>
          <p className="text-xs text-gray-400 dark:text-gray-500">فروشگاه نوتیف — پنل مدیریت</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="hidden sm:flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-xl px-3 py-2 w-52">
          <Search size={15} className="text-gray-400" />
          <input type="text" placeholder="جستجو..." className="bg-transparent text-sm outline-none w-full text-gray-600 dark:text-gray-300" />
        </div>
        <button onClick={() => setDark(!dark)} className="w-9 h-9 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl flex items-center justify-center transition-colors">
          {dark ? <Sun size={17} className="text-yellow-400" /> : <Moon size={17} className="text-gray-500" />}
        </button>

        {/* ─── Notifications ─── */}
        <div ref={notiRef} className="relative">
          <button onClick={() => { setNotiOpen(!notiOpen); setProfileOpen(false); }} className="relative w-9 h-9 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl flex items-center justify-center transition-colors">
            <Bell size={17} className="text-gray-500 dark:text-gray-400" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-white dark:border-gray-900">{unreadCount}</span>
            )}
          </button>
          {notiOpen && (
            <div className="absolute left-0 top-full mt-2 w-80 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50 animate-fade-in-up">
              <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                <h4 className="font-black text-gray-800 dark:text-white text-sm">اعلان‌ها</h4>
                {unreadCount > 0 && <span className="text-[10px] font-bold text-teal-600 bg-teal-50 dark:bg-teal-900/40 px-2 py-0.5 rounded-full">{unreadCount} جدید</span>}
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.map(n => {
                  const Icon = notiIcons[n.type] || Bell;
                  return (
                    <div key={n.id} className={`flex items-start gap-3 p-3.5 border-b border-gray-50 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors cursor-pointer ${!n.read ? 'bg-teal-50/40 dark:bg-teal-900/20' : ''}`}>
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${!n.read ? 'bg-teal-100 dark:bg-teal-900/50 text-teal-600' : 'bg-gray-100 dark:bg-gray-700 text-gray-400'}`}>
                        <Icon size={14} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs leading-5 ${!n.read ? 'font-bold text-gray-800 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>{n.text}</p>
                        <p className="text-[10px] text-gray-400 mt-1">{n.time}</p>
                      </div>
                      {!n.read && <span className="w-2 h-2 bg-teal-500 rounded-full shrink-0 mt-1.5" />}
                    </div>
                  );
                })}
              </div>
              <div className="p-3 border-t border-gray-100 dark:border-gray-700">
                <button className="w-full text-center text-xs font-bold text-teal-600 hover:text-teal-700 py-1.5">مشاهده همه اعلان‌ها</button>
              </div>
            </div>
          )}
        </div>

        {/* ─── Profile ─── */}
        <div ref={profileRef} className="relative">
          <button onClick={() => { setProfileOpen(!profileOpen); setNotiOpen(false); }} className="flex items-center gap-2 bg-gradient-to-br from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 rounded-xl px-3 py-1.5 cursor-pointer transition-all">
            <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center text-white font-black text-xs">ن</div>
            <span className="text-white text-xs font-bold hidden sm:block">ادمین نوتیف</span>
            <ChevronDown size={14} className={`text-white/70 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
          </button>
          {profileOpen && (
            <div className="absolute left-0 top-full mt-2 w-56 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 overflow-hidden z-50 animate-fade-in-up">
              <div className="p-4 border-b border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-teal-100 dark:bg-teal-900/50 rounded-xl flex items-center justify-center text-teal-600 dark:text-teal-400 font-black">ن</div>
                  <div><p className="text-sm font-black text-gray-800 dark:text-white">ادمین نوتیف</p><p className="text-[10px] text-gray-400">مدیر کل سیستم</p></div>
                </div>
              </div>
              <div className="p-2">
                <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium"><User size={16} className="text-gray-400" /> پروفایل من</button>
                <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium"><Settings size={16} className="text-gray-400" /> تنظیمات حساب</button>
              </div>
              <div className="p-2 border-t border-gray-100 dark:border-gray-700">
                <button onClick={() => { localStorage.removeItem('admin_token'); window.location.href = '/admin/login'; }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors font-bold"><LogOut size={16} /> خروج از حساب</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
