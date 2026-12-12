"use client";

import Link from 'next/link';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { useEffect, useState } from 'react';
import { Package, ArrowLeft } from 'lucide-react';
import { formatPrice } from '@/dashboard/dashboardData';
import { api, mapApiOrder, type DemoOrder } from '@/lib/api';

const faNum = (n: number) => new Intl.NumberFormat('fa-IR').format(n);

const statusConfig: Record<string, { label: string; cls: string }> = {
  delivered: { label: 'تحویل شد', cls: 'bg-emerald-100 text-emerald-700' },
  processing: { label: 'در حال پردازش', cls: 'bg-blue-100 text-blue-700' },
  pending: { label: 'در انتظار', cls: 'bg-yellow-100 text-yellow-700' },
  cancelled: { label: 'لغو شده', cls: 'bg-red-100 text-red-700' },
};

const colorMap: Record<string, string> = {
  teal: 'from-teal-500 to-teal-600',
  blue: 'from-blue-500 to-blue-600',
  purple: 'from-purple-500 to-purple-600',
  orange: 'from-orange-400 to-orange-500',
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-teal-900 text-white rounded-2xl px-4 py-3 shadow-xl text-sm">
        <p className="font-black mb-1">{label}</p>
        <p className="text-yellow-300 font-bold">{formatPrice(payload[0].value)} تومان</p>
        {payload[1] && <p className="text-teal-300">{payload[1].value} سفارش</p>}
      </div>
    );
  }
  return null;
};

export default function Overview() {
  // تمام اعداد از بک‌اند خوانده می‌شوند — هیچ داده‌ی نمونه‌ای پیش‌فرض نمایش داده نمی‌شود
  const [statCards, setStatCards] = useState([
    { label: 'فروش امروز', value: '—', unit: 'تومان', icon: '💰', color: 'teal' },
    { label: 'سفارشات جدید', value: '—', unit: 'سفارش', icon: '📦', color: 'blue' },
    { label: 'بازدیدکنندگان (امروز)', value: '—', unit: 'نفر', icon: '👁️', color: 'purple' },
    { label: 'مشتریان', value: '—', unit: 'نفر', icon: '👤', color: 'orange' },
  ]);
  const [salesChart, setSalesChart] = useState<Array<{ month: string; sales: number; orders: number }>>([]);
  const [catChart, setCatChart] = useState<Array<{ name: string; value: number; color: string; amount: number }>>([]);
  const [ordersRows, setOrdersRows] = useState<DemoOrder[]>([]);
  const [topRows, setTopRows] = useState<Array<{ name: string; sales: number; revenue: number; img: string | null }>>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  const CATEGORY_COLORS = ['#008B72', '#33af9f', '#FBBF24', '#f97316', '#8b5cf6', '#94a3b8', '#0ea5e9', '#e879f9'];

  useEffect(() => {
    api.getDashboardStats()
      .then((s) => setStatCards([
        { label: 'فروش امروز', value: faNum(s.total_sales_today), unit: 'تومان', icon: '💰', color: 'teal' },
        { label: 'سفارشات جدید', value: faNum(s.new_orders_today), unit: 'سفارش', icon: '📦', color: 'blue' },
        { label: 'بازدیدکنندگان (امروز)', value: faNum(s.total_visitors), unit: 'نفر', icon: '👁️', color: 'purple' },
        { label: 'مشتریان', value: faNum(s.new_customers), unit: 'نفر', icon: '👤', color: 'orange' },
      ]))
      .catch((err) => {
        console.warn('اتصال به API برقرار نشد.', err);
        setLoadError('دریافت آمار از سرور ناموفق بود — لطفاً اتصال بک‌اند را بررسی کنید.');
      });

    api.getSalesChart()
      .then(data => setSalesChart(data.map(d => ({ month: d.month, sales: d.sales, orders: d.orders }))))
      .catch(() => {});

    api.getCategorySales()
      .then(data => {
        const filtered = data.filter(d => d.amount > 0);
        setCatChart(filtered.map((d, i) => ({ name: d.name, value: d.value, color: CATEGORY_COLORS[i % CATEGORY_COLORS.length], amount: d.amount })));
      })
      .catch(() => {});

    api.getOrders('?limit=5')
      .then(data => setOrdersRows(data.map(mapApiOrder)))
      .catch(() => {});

    api.getTopProducts()
      .then(data => setTopRows(data.map(d => ({
        name: d.name, sales: d.sales, revenue: d.revenue, img: d.image ?? null,
      }))))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="p-5 sm:p-6 space-y-6">
      {loadError && (
        <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5">{loadError}</p>
      )}
      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 group hover:shadow-md transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-11 h-11 bg-gradient-to-br ${colorMap[stat.color]} rounded-xl flex items-center justify-center text-xl shadow-lg`}>
                {stat.icon}
              </div>

            </div>
            <p className="text-xs text-gray-400 mb-1">{stat.label}</p>
            <p className="text-xl font-black text-gray-800 leading-none">{stat.value}</p>
            <p className="text-xs text-gray-400 mt-1">{stat.unit}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Sales area chart */}
        <div className="xl:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-black text-gray-800">نمودار فروش ماهانه</h3>
              <p className="text-xs text-gray-400 mt-0.5">۱۲ ماه گذشته</p>
            </div>
            <span className="text-xs bg-teal-50 text-teal-700 font-bold px-3 py-1.5 rounded-xl border border-teal-100">
              ۱۲ ماه گذشته
            </span>
          </div>
          {salesChart.length === 0 ? (
            <div className="h-[260px] flex items-center justify-center text-center text-xs text-gray-400 leading-7 px-6">
              هنوز داده‌ی فروشی ثبت نشده —<br />با ثبت اولین سفارش‌ها، نمودار واقعی اینجا نمایش داده می‌شود.
            </div>
          ) : (
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={salesChart}>
              <defs>
                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#008B72" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#008B72" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="ordersGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FBBF24" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#FBBF24" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9ca3af', fontFamily: 'Vazirmatn' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="sales" stroke="#008B72" strokeWidth={2.5} fill="url(#salesGrad)" dot={false} activeDot={{ r: 5, fill: '#008B72' }} />
            </AreaChart>
          </ResponsiveContainer>
          )}
        </div>

        {/* Category Pie */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="mb-4">
            <h3 className="font-black text-gray-800">فروش بر اساس دسته‌بندی</h3>
            <p className="text-xs text-gray-400 mt-0.5">این ماه</p>
          </div>
          {catChart.length === 0 ? (
            <div className="h-[180px] flex items-center justify-center text-center text-xs text-gray-400 leading-7 px-4">
              هنوز سفارشی ثبت نشده —<br />سهم واقعی دسته‌ها پس از اولین سفارش‌ها نمایش داده می‌شود.
            </div>
          ) : (
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={catChart} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {catChart.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v: any) => `${v}٪`} />
            </PieChart>
          </ResponsiveContainer>
          )}
          <div className="space-y-2 mt-2">
            {catChart.map((cat, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="text-gray-600 font-medium">{cat.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-400">{formatPrice(cat.amount)}</span>
                  <span className="font-bold text-gray-700">{cat.value}٪</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-5">
        {/* Recent Orders */}
        <div className="xl:col-span-3 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <h3 className="font-black text-gray-800">سفارشات اخیر</h3>
            <Link href="/admin/orders" className="text-xs text-teal-600 hover:text-yellow-500 font-bold flex items-center gap-1 transition-colors">
              مشاهده همه <ArrowLeft size={13} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50/80">
                  <th className="text-right text-xs text-gray-400 font-semibold px-5 py-3">سفارش</th>
                  <th className="text-right text-xs text-gray-400 font-semibold px-3 py-3">مشتری</th>
                  <th className="text-right text-xs text-gray-400 font-semibold px-3 py-3 hidden sm:table-cell">مبلغ</th>
                  <th className="text-right text-xs text-gray-400 font-semibold px-3 py-3">وضعیت</th>
                </tr>
              </thead>
              <tbody>
                {ordersRows.length === 0 && (
                  <tr><td colSpan={4} className="px-5 py-10 text-center text-xs text-gray-400">هنوز سفارشی ثبت نشده است.</td></tr>
                )}
                {ordersRows.map((order) => (
                  <tr key={order.id} className="border-t border-gray-50 hover:bg-gray-50/50 transition-colors">
                    <td className="px-5 py-3">
                      <p className="text-sm font-bold text-gray-700" dir="ltr">{order.id}</p>
                      <p className="text-xs text-gray-400 truncate max-w-[120px]">{order.product}</p>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-gradient-to-br from-teal-500 to-teal-600 rounded-lg flex items-center justify-center text-white text-xs font-black shrink-0">
                          {order.avatar}
                        </div>
                        <span className="text-sm text-gray-700 font-medium hidden sm:block">{order.customer}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 hidden sm:table-cell">
                      <span className="text-sm font-bold text-teal-700">{formatPrice(order.amount)}</span>
                    </td>
                    <td className="px-3 py-3">
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${(statusConfig[order.status] ?? statusConfig.pending).cls}`}>
                        {(statusConfig[order.status] ?? statusConfig.pending).label}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top Products */}
        <div className="xl:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <h3 className="font-black text-gray-800">پرفروش‌ترین‌ها</h3>
            <Package size={18} className="text-gray-300" />
          </div>
          <div className="p-3 space-y-2">
            {topRows.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-8 leading-7">هنوز سفارشی ثبت نشده —<br />بعد از اولین سفارش‌ها اینجا واقعی می‌شود.</p>
            )}
            {topRows.map((p, i) => (
              <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors group">
                <span className="text-sm font-black text-gray-300 w-5 shrink-0 tabular-nums">{i + 1}</span>
                {p.img
                  ? <img src={p.img} alt={p.name} className="w-10 h-10 rounded-xl object-cover shrink-0" />
                  : <span className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center shrink-0"><Package size={16} className="text-gray-300" /></span>}
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-gray-700 truncate">{p.name}</p>
                  <p className="text-[11px] text-gray-400 tabular-nums">{faNum(p.sales)} فروش · {formatPrice(p.revenue)} تومان</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
