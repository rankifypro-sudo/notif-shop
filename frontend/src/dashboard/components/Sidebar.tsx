"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Package, ShoppingCart, FileText,
  Image, Users, Settings, Bell, ChevronLeft, ChevronDown,
  TrendingUp, Tag, LogOut, Menu, X, FolderTree,
  PenSquare, Megaphone, PlusCircle, BaggageClaim, TicketPercent, Search,
} from 'lucide-react';

interface NavItem { label: string; icon: any; to: string; }
interface NavGroup { label: string; icon: any; key: string; children: NavItem[]; }
type NavEntry = NavItem | NavGroup;

const isGroup = (e: NavEntry): e is NavGroup => 'children' in e;

const navEntries: NavEntry[] = [
  { label: 'داشبورد', icon: LayoutDashboard, to: '/admin' },
  // ─── محصولات (آکاردئون) ───
  {
    label: 'محصولات', icon: Package, key: 'products',
    children: [
      { label: 'همه محصولات', icon: Package, to: '/admin/products' },
      { label: 'افزودن محصول', icon: PlusCircle, to: '/admin/products/new' },
      { label: 'دسته‌بندی‌ها', icon: FolderTree, to: '/admin/categories' },
      { label: 'برچسب‌ها', icon: Tag, to: '/admin/tags' },
    ],
  },
  // ─── وبلاگ (آکاردئون) ───
  {
    label: 'نوشته‌ها', icon: FileText, key: 'blog',
    children: [
      { label: 'همه نوشته‌ها', icon: FileText, to: '/admin/blog' },
      { label: 'افزودن نوشته', icon: PenSquare, to: '/admin/blog/new' },
      { label: 'دسته‌بندی نوشته', icon: FolderTree, to: '/admin/blog/categories' },
      { label: 'برچسب نوشته', icon: Tag, to: '/admin/blog/tags' },
    ],
  },
  { label: 'سفارشات', icon: ShoppingCart, to: '/admin/orders' },
  { label: 'بنرها', icon: Image, to: '/admin/banners' },
  { label: 'پروموشن', icon: Megaphone, to: '/admin/promos' },
  { label: 'کد تخفیف', icon: TicketPercent, to: '/admin/discount-codes' },
  { label: 'تحلیل فروش', icon: TrendingUp, to: '/admin/analytics' },
  { label: 'سئو تکنیکال', icon: Search, to: '/admin/seo' },
  { label: 'CRM مشتریان', icon: Users, to: '/admin/crm' },
  { label: 'فروشندهٔ بی‌نظیر', icon: BaggageClaim, to: '/admin/notifbot' },
  { label: 'کاربران', icon: Users, to: '/admin/users' },
  { label: 'تنظیمات', icon: Settings, to: '/admin/settings' },
];

const NavContent = ({ collapsed, renderItem, renderGroup }: { collapsed: boolean; renderItem: (item: NavItem) => any; renderGroup: (group: NavGroup) => any }) => (
  <div className="flex flex-col h-full">
    <div className={`flex items-center gap-3 p-5 border-b border-teal-700/50 ${collapsed ? 'justify-center' : ''}`}>
      <div className="w-9 h-9 bg-yellow-400 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-yellow-400/30">
        <Bell size={18} className="text-teal-900" />
      </div>
      {!collapsed && (
        <div>
          <span className="text-lg font-black text-white">نوتیف</span>
          <p className="text-[9px] text-teal-300/60 tracking-widest" style={{ fontFamily: 'Arial' }}>ADMIN PANEL</p>
        </div>
      )}
    </div>
    <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto scrollbar-hide">
      {navEntries.map(entry => isGroup(entry) ? renderGroup(entry) : renderItem(entry))}
    </nav>
    <div className="p-3 border-t border-teal-700/40">
      <Link href="/" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-teal-300/60 hover:text-white hover:bg-white/8 transition-all">
        <ChevronLeft size={18} />
        {!collapsed && <span className="text-sm font-semibold">بازگشت به سایت</span>}
      </Link>
      <button onClick={() => { localStorage.removeItem('admin_token'); window.location.href = '/admin/login'; }}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400/70 hover:text-red-300 hover:bg-red-500/10 transition-all mt-1 cursor-pointer">
        <LogOut size={18} />
        {!collapsed && <span className="text-sm font-semibold">خروج</span>}
      </button>
    </div>
  </div>
);

export default function Sidebar() {
  const pathname = usePathname() ?? '/';
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  // Auto-open group if child is active
  useEffect(() => {
    navEntries.forEach(entry => {
      if (isGroup(entry)) {
        const childActive = entry.children.some(c => pathname.startsWith(c.to));
        if (childActive) setOpenGroups(prev => ({ ...prev, [entry.key]: true }));
      }
    });
  }, [pathname]);

  const toggleGroup = (key: string) => setOpenGroups(prev => ({ ...prev, [key]: !prev[key] }));

  const baseClass = 'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group relative';

  const renderItem = (item: NavItem, indent = false) => {
    const Icon = item.icon;
    const isActive = pathname === item.to;
    return (
      <Link key={item.to} href={item.to} onClick={() => setMobileOpen(false)}
        className={`${baseClass} ${indent ? 'text-sm' : ''} ${
          isActive ? 'bg-yellow-400/15 text-yellow-300 border border-yellow-400/20' : 'text-teal-200/70 hover:bg-white/8 hover:text-white'
        }`}>
        {isActive && <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-yellow-400 rounded-l-full" />}
        <Icon size={indent ? 15 : 18} className={isActive ? 'text-yellow-400' : ''} />
        {!collapsed && <span className="font-semibold">{item.label}</span>}
      </Link>
    );
  };

  const renderGroup = (group: NavGroup) => {
    const Icon = group.icon;
    const isOpen = openGroups[group.key] || false;
    const hasActiveChild = group.children.some(c => pathname.startsWith(c.to));
    return (
      <div key={group.key} className="pt-1">
        <button type="button" onClick={() => toggleGroup(group.key)}
          className={`${baseClass} w-full ${
            hasActiveChild || isOpen ? 'bg-white/8 text-white border border-white/10' : 'text-teal-200/70 hover:bg-white/8 hover:text-white'
          }`}>
          {hasActiveChild && <span className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-yellow-400 rounded-l-full" />}
          <Icon size={18} className={hasActiveChild ? 'text-yellow-400' : ''} />
          {!collapsed && (
            <>
              <span className="text-sm font-semibold flex-1 text-right">{group.label}</span>
              <ChevronDown size={16} className={`transition-transform duration-300 ${isOpen ? 'rotate-180 text-yellow-400' : ''}`} />
            </>
          )}
        </button>
        {!collapsed && (
          <div className={`grid transition-all duration-300 ease-out ${isOpen ? 'grid-rows-[1fr] opacity-100 mt-1' : 'grid-rows-[0fr] opacity-0'}`}>
            <div className="overflow-hidden">
              <div className="mr-4 pr-3 border-r border-teal-700/40 space-y-0.5">
                {group.children.map(child => renderItem(child, true))}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };



  return (
    <>
      <button onClick={() => setMobileOpen(true)} className="lg:hidden fixed top-4 right-4 z-50 w-10 h-10 bg-teal-700 rounded-xl flex items-center justify-center text-white shadow-lg"><Menu size={20} /></button>
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative w-72 bg-gradient-to-b from-teal-900 to-teal-950 h-full shadow-2xl">
            <button onClick={() => setMobileOpen(false)} className="absolute top-4 left-4 w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center text-white"><X size={16} /></button>
            <NavContent collapsed={collapsed} renderItem={renderItem} renderGroup={renderGroup} />
          </div>
        </div>
      )}
      <aside className={`hidden lg:flex flex-col h-screen sticky top-0 bg-gradient-to-b from-teal-900 via-teal-900 to-teal-950 border-l border-teal-800/50 transition-all duration-300 shrink-0 ${collapsed ? 'w-[72px]' : 'w-64'}`}>
        <button onClick={() => setCollapsed(!collapsed)} className="absolute -left-3 top-20 w-6 h-6 bg-teal-700 border border-teal-600 rounded-full flex items-center justify-center text-white z-10 hover:bg-teal-600 transition-colors">
          <ChevronLeft size={12} className={`transition-transform ${collapsed ? 'rotate-180' : ''}`} />
        </button>
        <NavContent collapsed={collapsed} renderItem={renderItem} renderGroup={renderGroup} />
      </aside>
    </>
  );
}
