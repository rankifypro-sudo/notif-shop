"use client";

import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, Eye, Calendar } from 'lucide-react';
import { api } from '@/lib/api';
import { useState, useEffect } from 'react';

const monthlySales = [
  { m: 'فروردین', sale: 68, order: 211 }, { m: 'اردیبهشت', sale: 89, order: 274 },
  { m: 'خرداد', sale: 102, order: 318 }, { m: 'تیر', sale: 115, order: 361 },
  { m: 'مرداد', sale: 98, order: 302 }, { m: 'شهریور', sale: 127, order: 395 },
];

const dailySales = [
  { d: 'شنبه', sale: 18.5 }, { d: 'یک', sale: 22.1 }, { d: 'دو', sale: 19.8 },
  { d: 'سه', sale: 25.3 }, { d: 'چهار', sale: 28.7 }, { d: 'پنج', sale: 15.2 }, { d: 'جمعه', sale: 8.4 },
];

const catData = [
  { name: 'موبایل', value: 38, color: '#008B72' }, { name: 'قاب و گلس', value: 22, color: '#33af9f' },
  { name: 'هندزفری', value: 18, color: '#FBBF24' }, { name: 'پاوربانک', value: 10, color: '#f97316' },
  { name: 'شارژر', value: 7, color: '#8b5cf6' }, { name: 'سایر', value: 5, color: '#94a3b8' },
];

const topCities = [
  { city: 'رشت', orders: 245, percent: 42 }, { city: 'تهران', orders: 128, percent: 22 },
  { city: 'اصفهان', orders: 67, percent: 11 }, { city: 'شیراز', orders: 54, percent: 9 },
  { city: 'مشهد', orders: 41, percent: 7 }, { city: 'سایر', orders: 52, percent: 9 },
];

const conversionData = [
  { m: 'فروردین', visitors: 4800, buyers: 211 }, { m: 'اردیبهشت', visitors: 6100, buyers: 274 },
  { m: 'خرداد', visitors: 7000, buyers: 318 }, { m: 'تیر', visitors: 7800, buyers: 361 },
  { m: 'مرداد', visitors: 6600, buyers: 302 }, { m: 'شهریور', visitors: 8400, buyers: 395 },
];

const stats = [
  { label: 'فروش کل', value: '۱٬۲۷۰', unit: 'میلیون', change: 18.5, icon: DollarSign, color: 'from-teal-500 to-teal-600' },
  { label: 'سفارشات', value: '۳٬۲۸۰', unit: 'سفارش', change: 12.3, icon: ShoppingCart, color: 'from-blue-500 to-blue-600' },
  { label: 'مشتریان', value: '۱٬۸۴۵', unit: 'نفر', change: 8.7, icon: Users, color: 'from-purple-500 to-purple-600' },
  { label: 'بازدید', value: '۸۴٬۲۰۰', unit: 'بازدید', change: -2.1, icon: Eye, color: 'from-orange-400 to-orange-500' },
];

const Tip = ({ active, payload, label }: any) => {
  if (active && payload?.length) return (
    <div className="bg-teal-900 text-white rounded-2xl px-4 py-3 shadow-xl text-sm">
      <p className="font-black mb-1">{label}</p>
      {payload.map((p: any, i: number) => <p key={i} style={{ color: p.color || '#66c3b7' }} className="font-bold">{p.name}: {p.value}</p>)}
    </div>
  );
  return null;
};

const CATEGORY_COLORS = ['#008B72', '#33af9f', '#FBBF24', '#f97316', '#8b5cf6', '#94a3b8', '#0ea5e9', '#e879f9'];
const faNum = (n: number) => new Intl.NumberFormat('fa-IR').format(Math.round(n));

export default function AnalyticsPage() {
  const [period, setPeriod] = useState('6m');
  const [monthly, setMonthly] = useState(monthlySales);
  const [cats, setCats] = useState(catData);
  const [statCards, setStatCards] = useState(stats);

  useEffect(() => {
    api.getSalesChart()
      .then(data => setMonthly(data.map(d => ({ m: d.month, sale: Math.round(d.sales / 1_000_000 * 10) / 10, order: d.orders }))))
      .catch(() => {});
    api.getCategorySales()
      .then(data => {
        const filtered = data.filter(d => d.value > 0 || d.amount > 0);
        if (filtered.length) {
          setCats(filtered.map((d, i) => ({ name: d.name, value: d.value, color: CATEGORY_COLORS[i % CATEGORY_COLORS.length] })));
        }
      })
      .catch(() => {});
    api.getDashboardStats()
      .then(d => setStatCards([
        { label: 'فروش کل', value: faNum(d.total_sales_today / 1_000_000), unit: 'میلیون', change: 0, icon: DollarSign, color: 'from-teal-500 to-teal-600' },
        { label: 'سفارشات', value: faNum(d.total_orders), unit: 'سفارش', change: 0, icon: ShoppingCart, color: 'from-blue-500 to-blue-600' },
        { label: 'مشتریان', value: faNum(d.new_customers), unit: 'نفر', change: 0, icon: Users, color: 'from-purple-500 to-purple-600' },
        { label: 'بازدید', value: faNum(d.total_visitors), unit: 'بازدید', change: 0, icon: Eye, color: 'from-orange-400 to-orange-500' },
      ]))
      .catch(() => {});
  }, []);
  return (
    <div className="p-5 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div><h2 className="text-xl font-black text-gray-800">تحلیل و گزارشات</h2><p className="text-sm text-gray-400 mt-0.5">آمار جامع فروشگاه نوتیف</p></div>
        <div className="flex items-center gap-2 bg-white rounded-xl border border-gray-100 p-1 shadow-sm">
          {[['7d','۷ روز'],['1m','۱ ماه'],['3m','۳ ماه'],['6m','۶ ماه'],['1y','۱ سال']].map(([k,l]) => (
            <button key={k} onClick={() => setPeriod(k)} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${period === k ? 'bg-teal-600 text-white shadow' : 'text-gray-500 hover:bg-gray-50'}`}>{l}</button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s, i) => { const Icon = s.icon; return (
          <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-11 h-11 bg-gradient-to-br ${s.color} rounded-xl flex items-center justify-center text-white shadow-lg`}><Icon size={20} /></div>
              {s.change !== 0 && (
                <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${s.change > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
                  {s.change > 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}{Math.abs(s.change)}٪
                </div>
              )}
            </div>
            <p className="text-xs text-gray-400">{s.label}</p>
            <p className="text-xl font-black text-gray-800">{s.value} <span className="text-xs font-normal text-gray-400">{s.unit}</span></p>
          </div>
        ); })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-black text-gray-800 mb-4">📈 روند فروش ماهانه (میلیون تومان)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={period === '1y' ? monthly : monthly.slice(-6)}>
              <defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#008B72" stopOpacity={0.3}/><stop offset="95%" stopColor="#008B72" stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
              <XAxis dataKey="m" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false}/>
              <Tooltip content={<Tip />}/>
              <Area type="monotone" dataKey="sale" stroke="#008B72" strokeWidth={2.5} fill="url(#sg)" name="فروش" dot={false}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-black text-gray-800 mb-4">🥧 سهم دسته‌بندی‌ها</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart><Pie data={cats} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
              {cats.map((e, i) => <Cell key={i} fill={e.color}/>)}
            </Pie><Tooltip formatter={(v: any) => `${v}٪`}/></PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">{cats.map((c, i) => (
            <div key={i} className="flex items-center justify-between text-xs"><div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ background: c.color }}/><span className="text-gray-600">{c.name}</span></div><span className="font-bold text-gray-700">{c.value}٪</span></div>
          ))}</div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-black text-gray-800 mb-4">📊 فروش روزانه هفته جاری (میلیون)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dailySales}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
              <XAxis dataKey="d" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false}/>
              <Tooltip content={<Tip />}/>
              <Bar dataKey="sale" fill="#008B72" radius={[6,6,0,0]} name="فروش"/>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="font-black text-gray-800 mb-4">🔄 نرخ تبدیل (بازدید → خرید)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={conversionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
              <XAxis dataKey="m" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false}/>
              <Tooltip content={<Tip />}/>
              <Line type="monotone" dataKey="visitors" stroke="#94a3b8" strokeWidth={2} name="بازدید" dot={false}/>
              <Line type="monotone" dataKey="buyers" stroke="#008B72" strokeWidth={2.5} name="خریدار" dot={false}/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Cities */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
        <h3 className="font-black text-gray-800 mb-4">🗺️ توزیع جغرافیایی سفارشات</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {topCities.map((c, i) => (
            <div key={i} className="bg-gray-50 rounded-2xl p-4 text-center">
              <p className="text-2xl font-black text-gray-800">{c.percent}٪</p>
              <p className="text-sm font-bold text-gray-600 mt-1">{c.city}</p>
              <p className="text-xs text-gray-400">{c.orders} سفارش</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
