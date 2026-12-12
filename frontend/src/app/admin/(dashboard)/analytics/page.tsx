"use client";

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import {
  TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, Calendar,
  ArrowUpLeft, ArrowDownLeft, Wallet, Eye, Timer, Package, ListOrdered, Loader2,
} from 'lucide-react';
import { useEffect, useState } from 'react';

import {
  api, type AnalyticsOverview, type SalesCompare, type SalesSeries, type ApiCategorySales, type ApiTopProduct,
} from '@/lib/api';
import { toFaDigits } from '@/lib/jalali';

const faNum = (n: number) => new Intl.NumberFormat('fa-IR').format(Math.round(n));
const faMoneyM = (n: number) => `${(n / 1_000_000).toLocaleString('fa-IR', { maximumFractionDigits: 1 })} میلیون`;
const fmtDwell = (ms: number) => {
  const s = Math.round((ms || 0) / 1000);
  if (s < 60) return `${toFaDigits(s)} ثانیه`;
  return `${toFaDigits(Math.floor(s / 60))} دقیقه و ${toFaDigits(s % 60)} ثانیه`;
};
const CATEGORY_COLORS = ['#008B72', '#33af9f', '#FBBF24', '#f97316', '#8b5cf6', '#94a3b8', '#0ea5e9', '#e879f9'];

type Granularity = 'day' | 'week' | 'month' | 'year';
const GRAN_TABS: Array<{ id: Granularity; label: string }> = [
  { id: 'day', label: 'روزانه (۱۴ روز)' },
  { id: 'week', label: 'هفتگی (۱۲ هفته)' },
  { id: 'month', label: 'ماهانه (۱۲ ماه)' },
  { id: 'year', label: 'سالانه (۵ سال)' },
];

const Tip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  const p = payload[0]?.payload ?? {};
  return (
    <div className="bg-teal-900 text-white rounded-2xl px-4 py-3 shadow-xl text-[11px] leading-6">
      <p className="font-black text-xs mb-1">{label}</p>
      <p className="text-yellow-300">فروش: <b>{faMoneyM(p.sales ?? 0)}</b> تومان</p>
      <p className="text-teal-200">سفارش: <b>{faNum(p.orders ?? 0)}</b> — میانگین: <b>{faMoneyM(p.aov ?? 0)}</b></p>
      <p className="text-emerald-300">سود تقریبی: <b>{faMoneyM(p.profit ?? 0)}</b></p>
      <p className="text-sky-300">بازدیدکننده: <b>{faNum(p.visitors ?? 0)}</b></p>
    </div>
  );
};

/** چیپ رشد (▲/▼) — سبز برای مثبت، قرمز برای منفی، خاکستری برای نبود داده */
function GrowthChip({ value, suffix = '' }: { value: number | null | undefined; suffix?: string }) {
  if (value === null || value === undefined) return <span className="text-[9px] font-bold text-gray-400">— بدون داده{suffix}</span>;
  const up = value >= 0;
  const Icon = up ? ArrowUpLeft : ArrowDownLeft;
  return (
    <span className={`inline-flex items-center gap-0.5 text-[10px] font-black rounded-full px-2 py-0.5 ${up ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
      <Icon size={11} strokeWidth={3} />
      {toFaDigits(Math.abs(value))}٪{suffix}
    </span>
  );
}

export default function AnalyticsPage() {
  const [granularity, setGranularity] = useState<Granularity>('month');
  const [series, setSeries] = useState<SalesSeries | null>(null);
  const [compare, setCompare] = useState<SalesCompare | null>(null);
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [cats, setCats] = useState<Array<{ name: string; value: number; color: string }>>([]);
  const [topProducts, setTopProducts] = useState<ApiTopProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // بارگذاری آمار کلی/مقایسه/بازدید/دسته‌ها/پرفروش‌ها — یک‌بار
  useEffect(() => {
    Promise.all([
      api.getSalesCompare().catch(() => null),
      api.getAnalyticsOverview(30).catch(() => null),
      api.getCategorySales().catch(() => [] as ApiCategorySales[]),
      api.getTopProducts().catch(() => [] as ApiTopProduct[]),
    ]).then(([cmp, ov, catRows, topRows]) => {
      setCompare(cmp);
      setOverview(ov);
      const filtered = (catRows ?? []).filter((d) => d.amount > 0);
      setCats(filtered.map((d, i) => ({ name: d.name, value: d.value, color: CATEGORY_COLORS[i % CATEGORY_COLORS.length] })));
      setTopProducts(topRows ?? []);
      setLoading(false);
    });
  }, []);

  // سری فروش — با تغییر دانه‌بندی
  useEffect(() => {
    let cancelled = false;
    api.getSalesSeries(granularity)
      .then((data) => { if (!cancelled) { setSeries(data); setError(null); } })
      .catch(() => { if (!cancelled) setError('دریافت سری فروش ناموفق بود.'); });
    return () => { cancelled = true; };
  }, [granularity]);

  const buckets = series?.buckets ?? [];
  const cur = compare?.current_month;
  const totalSales = buckets.reduce((a, b) => a + b.sales, 0);
  const totalProfit = buckets.reduce((a, b) => a + b.profit, 0);
  const totalOrders = buckets.reduce((a, b) => a + b.orders, 0);
  const granSuffix = granularity === 'day' ? 'روز' : granularity === 'week' ? 'هفته' : granularity === 'month' ? 'ماه' : 'سال';

  return (
    <div className="p-5 sm:p-6 space-y-6 max-w-7xl">
      {/* ─── سربرگ + انتخاب دانه‌بندی ─── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-gray-800 flex items-center gap-2"><TrendingUp size={20} className="text-teal-600" /> تحلیل و گزارشات</h2>
          <p className="text-xs text-gray-400 mt-0.5">تمام اعداد از «سفارش‌های واقعی» و «بازدیدهای ثبت‌شدهٔ سایت» محاسبه می‌شود — بدون دادهٔ نمونه</p>
        </div>
        <div className="flex flex-wrap gap-1.5 bg-gray-100/80 rounded-2xl p-1.5" role="tablist" aria-label="دانه‌بندی نمودار">
          {GRAN_TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={granularity === t.id} onClick={() => setGranularity(t.id)}
              className={`px-3.5 py-2 rounded-xl text-[11px] font-black transition-all ${granularity === t.id ? 'bg-white text-teal-800 shadow-sm ring-1 ring-teal-200' : 'text-gray-500 hover:text-teal-700'}`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5">{error}</p>}

      {/* ─── کارت‌های KPI: این ماه + رشد نسبت به ماه قبل/سال قبل ─── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white p-4 shadow-sm">
          <div className="flex items-center justify-between"><DollarSign size={18} className="text-white/80" /><Calendar size={14} className="text-white/60" /></div>
          <p className="text-xl sm:text-2xl font-black mt-2 tabular-nums leading-7">{faMoneyM(cur?.sales ?? 0)}<span className="text-[10px] font-bold text-white/70"> ت</span></p>
          <p className="text-[10px] font-bold text-white/85 mt-0.5">فروش {cur?.label ?? 'این ماه'}</p>
          <div className="flex flex-wrap gap-1.5 mt-2"><GrowthChip value={compare?.mom?.sales_growth} suffix=" ماه قبل" /><GrowthChip value={compare?.yoy?.sales_growth} suffix=" سال قبل" /></div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-green-700 text-white p-4 shadow-sm">
          <div className="flex items-center justify-between"><Wallet size={18} className="text-white/80" /></div>
          <p className="text-xl sm:text-2xl font-black mt-2 tabular-nums leading-7">{faMoneyM(cur?.profit ?? 0)}<span className="text-[10px] font-bold text-white/70"> ت</span></p>
          <p className="text-[10px] font-bold text-white/85 mt-0.5">سود تقریبی {cur?.label ?? 'این ماه'}</p>
          <div className="flex flex-wrap gap-1.5 mt-2"><GrowthChip value={compare?.mom?.profit_growth} suffix=" ماه قبل" /><GrowthChip value={compare?.yoy?.profit_growth} suffix=" سال قبل" /></div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white p-4 shadow-sm">
          <div className="flex items-center justify-between"><ShoppingCart size={18} className="text-white/80" /></div>
          <p className="text-xl sm:text-2xl font-black mt-2 tabular-nums leading-7">{faNum(cur?.orders ?? 0)}<span className="text-[10px] font-bold text-white/70"> سفارش</span></p>
          <p className="text-[10px] font-bold text-white/85 mt-0.5">سفارش‌های {cur?.label ?? 'این ماه'} — سبد: {faMoneyM(cur?.aov ?? 0)}</p>
          <div className="flex flex-wrap gap-1.5 mt-2"><GrowthChip value={compare?.mom?.orders_growth} suffix=" ماه قبل" /><GrowthChip value={compare?.yoy?.orders_growth} suffix=" سال قبل" /></div>
        </div>
        <div className="rounded-2xl bg-gradient-to-br from-purple-500 to-violet-700 text-white p-4 shadow-sm">
          <div className="flex items-center justify-between"><Users size={18} className="text-white/80" /><Eye size={14} className="text-white/60" /></div>
          <p className="text-xl sm:text-2xl font-black mt-2 tabular-nums leading-7">{faNum(overview?.visitors ?? 0)}<span className="text-[10px] font-bold text-white/70"> نفر</span></p>
          <p className="text-[10px] font-bold text-white/85 mt-0.5">بازدیدکنندهٔ ۳۰ روز اخیر — امروز: {faNum(overview?.today_visitors ?? 0)} نفر</p>
          <p className="flex items-center gap-1 text-[10px] font-bold text-white/80 mt-2"><Timer size={11} /> میانگین ماندگاری: {fmtDwell(overview?.avg_dwell_ms ?? 0)}</p>
        </div>
      </div>

      {/* ─── نمودار فروش/سود/سفارش بر اساس دانه‌بندی ─── */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
          <div>
            <h3 className="font-black text-gray-800">روند فروش، سود و سفارش — {GRAN_TABS.find((t) => t.id === granularity)?.label}</h3>
            <p className="text-[10px] text-gray-400 mt-0.5">جمع این بازه: فروش {faMoneyM(totalSales)} تومان · سود {faMoneyM(totalProfit)} تومان · {faNum(totalOrders)} سفارش</p>
          </div>
        </div>
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="animate-spin text-teal-500" size={28} /></div>
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={buckets.map((b) => ({ ...b, salesM: Math.round(b.sales / 1_000_000 * 10) / 10, profitM: Math.round(b.profit / 1_000_000 * 10) / 10 }))} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0f9488" stopOpacity={0.85} />
                    <stop offset="95%" stopColor="#0f9488" stopOpacity={0.08} />
                  </linearGradient>
                  <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0.06} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#64748b' }} interval="preserveStartEnd" minTickGap={24} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} width={34} unit="م" />
                <Tooltip content={<Tip />} />
                <Area type="monotone" dataKey="salesM" name="فروش (میلیون)" stroke="#0f766e" strokeWidth={2.5} fill="url(#salesGrad)" />
                <Area type="monotone" dataKey="profitM" name="سود (میلیون)" stroke="#16a34a" strokeWidth={2} fill="url(#profitGrad)" strokeDasharray="6 3" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
        <p className="text-[9px] text-gray-400 mt-2">سود = فروش − هزینهٔ خرید کالا (بر اساس «قیمت خرید» ثبت‌شده روی محصول). ارسال در سود لحاظ نمی‌شود.</p>
      </div>

      {/* ─── جدول مقایسه + صفحات با بیشترین ماندگاری ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* مقایسه با ماه قبل / سال قبل */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
            <h3 className="font-black text-gray-800 text-sm">این {granSuffix === 'سال' ? 'سال' : 'ماه'} در برابر گذشته</h3>
            <span className="text-[10px] font-bold text-gray-400">{compare?.current_month?.label}</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[11px]">
              <thead>
                <tr className="text-gray-400 border-b border-gray-100">
                  <th className="text-right font-bold px-5 py-3">شاخص</th>
                  <th className="text-right font-bold px-3 py-3">این {granSuffix === 'سال' ? 'سال' : 'ماه'}</th>
                  <th className="text-right font-bold px-3 py-3">ماه قبل</th>
                  <th className="text-right font-bold px-3 py-3">سال قبل</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { label: 'فروش', cur: faMoneyM(cur?.sales ?? 0), prev: faMoneyM(compare?.prev_month?.sales ?? 0), yr: faMoneyM(compare?.same_month_last_year?.sales ?? 0) },
                  { label: 'سود تقریبی', cur: faMoneyM(cur?.profit ?? 0), prev: faMoneyM(compare?.prev_month?.profit ?? 0), yr: faMoneyM(compare?.same_month_last_year?.profit ?? 0) },
                  { label: 'سفارش‌ها', cur: faNum(cur?.orders ?? 0), prev: faNum(compare?.prev_month?.orders ?? 0), yr: faNum(compare?.same_month_last_year?.orders ?? 0) },
                  { label: 'میانگین سبد', cur: faMoneyM(cur?.aov ?? 0), prev: faMoneyM(compare?.prev_month?.aov ?? 0), yr: faMoneyM(compare?.same_month_last_year?.aov ?? 0) },
                ].map((row) => (
                  <tr key={row.label} className="border-t border-gray-50">
                    <td className="px-5 py-3 font-bold text-gray-600">{row.label}</td>
                    <td className="px-3 py-3 font-black text-gray-800 tabular-nums">{row.cur}</td>
                    <td className="px-3 py-3 tabular-nums text-gray-600">{row.prev}</td>
                    <td className="px-3 py-3 tabular-nums text-gray-600">{row.yr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="px-5 py-3 flex flex-wrap gap-2 border-t border-gray-50 text-[10px]">
              <span className="text-gray-400 font-bold">رشد نسبت به ماه قبل:</span>
              <GrowthChip value={compare?.mom?.sales_growth} suffix=" فروش" />
              <GrowthChip value={compare?.mom?.orders_growth} suffix=" سفارش" />
              <span className="text-gray-400 font-bold mr-3">نسبت به سال قبل:</span>
              <GrowthChip value={compare?.yoy?.sales_growth} suffix=" فروش" />
              <GrowthChip value={compare?.yoy?.orders_growth} suffix=" سفارش" />
            </div>
          </div>
        </div>

        {/* صفحات با بیشترین ماندگاری */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
            <h3 className="font-black text-gray-800 text-sm flex items-center gap-2"><Timer size={15} className="text-teal-600" /> صفحات با بیشترین «زمان ماندگاری»</h3>
            <span className="text-[10px] font-bold text-gray-400">۳۰ روز اخیر</span>
          </div>
          <div className="overflow-x-auto">
            {overview && overview.top_pages.length > 0 ? (
              <table className="w-full text-[11px]">
                <thead>
                  <tr className="text-gray-400 border-b border-gray-100">
                    <th className="text-right font-bold px-5 py-3">صفحه</th>
                    <th className="text-right font-bold px-3 py-3">بازدید</th>
                    <th className="text-right font-bold px-3 py-3">بازدیدکننده</th>
                    <th className="text-right font-bold px-3 py-3">میانگین زمان</th>
                  </tr>
                </thead>
                <tbody>
                  {overview.top_pages.slice(0, 8).map((p) => (
                    <tr key={p.path} className="border-t border-gray-50 hover:bg-gray-50/50">
                      <td className="px-5 py-2.5 font-mono text-[10px] text-teal-800 max-w-[220px] truncate" dir="ltr" title={p.path}>{p.path}</td>
                      <td className="px-3 py-2.5 font-bold text-gray-700 tabular-nums">{faNum(p.views)}</td>
                      <td className="px-3 py-2.5 text-gray-600 tabular-nums">{faNum(p.visitors)}</td>
                      <td className="px-3 py-2.5 font-bold text-gray-700 tabular-nums">{fmtDwell(p.avg_dwell_ms)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-center text-xs text-gray-400 py-10 px-6 leading-7">
                {loading ? 'در حال بارگذاری…' : <>هنوز بازدیدی ثبت نشده است.<br />با هر بازدیدِ استورفرانت، آمار اینجا پر می‌شود (بازدیدها از همین لحظه شمارش می‌شوند).</>}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ─── سهم دسته‌ها + پرفروش‌ها ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5">
          <h3 className="font-black text-gray-800 text-sm mb-3">سهم فروش دسته‌ها</h3>
          {cats.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-10">هنوز سفارشی ثبت نشده — با اولین سفارش‌ها این نمودار واقعی می‌شود.</p>
          ) : (
            <div className="flex items-center gap-6 flex-col sm:flex-row">
              <div className="h-44 w-44 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={cats} dataKey="value" nameKey="name" innerRadius={38} outerRadius={70} paddingAngle={3}>
                      {cats.map((c) => <Cell key={c.name} fill={c.color} />)}
                    </Pie>
                    <Tooltip formatter={(v: any, name: any) => [`${toFaDigits(v)}٪`, name]} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="flex-1 w-full space-y-1.5">
                {cats.map((c) => (
                  <li key={c.name} className="flex items-center gap-2 text-[11px]">
                    <span className="w-3 h-3 rounded-sm shrink-0" style={{ background: c.color }} />
                    <span className="text-gray-600 flex-1 truncate">{c.name}</span>
                    <span className="font-black text-gray-800 tabular-nums">{toFaDigits(c.value)}٪</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center gap-2">
            <ListOrdered size={15} className="text-teal-600" />
            <h3 className="font-black text-gray-800 text-sm">پرفروش‌ترین محصولات</h3>
          </div>
          {topProducts.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-10 px-6">هنوز سفارشی ثبت نشده — بعد از اولین سفارش‌ها اینجا واقعی می‌شود.</p>
          ) : (
            <ul className="divide-y divide-gray-50">
              {topProducts.map((p, i) => (
                <li key={i} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50/60">
                  <span className="w-6 h-6 rounded-lg bg-teal-50 text-teal-700 text-[11px] font-black flex items-center justify-center tabular-nums shrink-0">{toFaDigits(i + 1)}</span>
                  {p.image
                    ? <img src={p.image} alt={p.name} className="w-11 h-11 rounded-xl object-cover border border-gray-100 shrink-0" loading="lazy" />
                    : <span className="w-11 h-11 rounded-xl bg-gray-100 flex items-center justify-center shrink-0"><Package size={17} className="text-gray-300" /></span>}
                  <span className="flex-1 min-w-0">
                    <span className="block text-[11px] font-bold text-gray-800 line-clamp-1">{p.name}</span>
                    <span className="block text-[9px] text-gray-400 mt-0.5 tabular-nums">{faNum(p.sales)} عدد فروخته شده</span>
                  </span>
                  <span className="text-[11px] font-black text-teal-700 tabular-nums shrink-0">{faMoneyM(p.revenue)}<span className="text-[8px] text-teal-500/70"> ت</span></span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
