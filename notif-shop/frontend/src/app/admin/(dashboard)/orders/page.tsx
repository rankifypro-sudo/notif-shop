"use client";

import { useState, useMemo, useEffect } from 'react';
import {
  Search, Eye, FileText, ArrowRight, Printer, MapPin,
  Phone, User, CreditCard, Truck, CalendarClock, MessageSquare,
  Package, ChevronLeft, ChevronRight
} from 'lucide-react';
import { formatPrice } from '@/dashboard/dashboardData';
import { api, mapApiOrder, type DemoOrder } from '@/lib/api';

const statusList = [
  { key: 'all', label: 'همه', emoji: '📋' },
  { key: 'pending', label: 'در انتظار', emoji: '⏳' },
  { key: 'processing', label: 'پردازش', emoji: '🔄' },
  { key: 'delivered', label: 'تکمیل', emoji: '✅' },
  { key: 'cancelled', label: 'لغو', emoji: '❌' },
];

const statusConfig: Record<string, { label: string; cls: string; dot: string; border: string }> = {
  delivered: { label: 'تکمیل شده', cls: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500', border: 'border-emerald-200' },
  processing: { label: 'در حال پردازش', cls: 'bg-blue-50 text-blue-700', dot: 'bg-blue-500', border: 'border-blue-200' },
  pending: { label: 'در انتظار پرداخت', cls: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500', border: 'border-amber-200' },
  cancelled: { label: 'لغو شده', cls: 'bg-red-50 text-red-700', dot: 'bg-red-500', border: 'border-red-200' },
};

const PER_PAGE = 5;

export default function OrdersPage() {
  const [search, setSearch] = useState('');
  const [activeStatus, setActiveStatus] = useState('all');
  const [page, setPage] = useState(1);
  // فقط سفارش‌های واقعی از API — در صورت خطا پیام نمایش داده می‌شود
  const [orders, setOrders] = useState<DemoOrder[]>([]);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<DemoOrder | null>(null);

  // ─── تیپاکس: ثبت سفارش در پنل ای‌تیپاکس از همین صفحه ───
  const [tipaxCities, setTipaxCities] = useState<Array<{ id: number; title: string; state: string }>>([]);
  const [tipaxCitiesTried, setTipaxCitiesTried] = useState(false);
  const [tipaxCityQuery, setTipaxCityQuery] = useState('');
  const [tipaxBusy, setTipaxBusy] = useState(false);
  const [tipaxMsg, setTipaxMsg] = useState<string | null>(null);

  const selectedId = selectedOrder?.id;
  const selectedMethod = selectedOrder?.shippingMethodRaw;
  useEffect(() => {
    if (!selectedOrder || selectedMethod !== 'tipax' || tipaxCitiesTried) return;
    api.tipaxCities()
      .then((res) => { setTipaxCities(res.cities ?? []); if (res.error) setTipaxMsg(res.error); })
      .catch((err) => setTipaxMsg(err instanceof Error ? err.message : 'بارگذاری شهرهای تیپاکس ناموفق بود'))
      .finally(() => setTipaxCitiesTried(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, selectedMethod]);

  // تطبیق دقیق متن ورودی با یکی از شهرهای برگشتی (برای گرفتن cityId)
  const tipaxCityMatch = tipaxCities.find(c => `${c.title}${c.state ? ` (${c.state})` : ''}` === tipaxCityQuery.trim());

  const registerInTipax = async () => {
    if (!selectedOrder?.numericId || !tipaxCityMatch) { setTipaxMsg('شهر مقصد را دقیق از لیست انتخاب کنید.'); return; }
    setTipaxBusy(true);
    setTipaxMsg(null);
    try {
      const res = await api.tipaxRegisterOrder(selectedOrder.numericId, Number(tipaxCityMatch.id));
      const patch = {
        tipaxTraceCode: res.tipax_trace_code || undefined,
        tipaxOrderId: res.tipax_order_id || undefined,
        tipaxSyncError: res.ok ? undefined : res.error,
      };
      setSelectedOrder(prev => (prev ? { ...prev, ...patch } : prev));
      setOrders(prev => prev.map(o => (o.id === selectedOrder.id ? { ...o, ...patch } : o)));
      setTipaxMsg(res.ok
        ? `✅ سفارش در تیپاکس ثبت شد${res.tipax_trace_code ? ` — کد رهگیری: ${res.tipax_trace_code}` : ''}`
        : (res.error ?? 'ثبت در تیپاکس ناموفق بود'));
    } catch (err) {
      setTipaxMsg(`❌ ${err instanceof Error ? err.message : 'ثبت در تیپاکس ناموفق بود'}`);
    } finally {
      setTipaxBusy(false);
    }
  };

  useEffect(() => {
    api.getOrders('?limit=100')
      .then(data => setOrders(data.map(mapApiOrder)))
      .catch(() => setOrdersError('دریافت سفارش‌ها از سرور ناموفق بود — لطفاً اتصال بک‌اند را بررسی کنید.'));
  }, []);

  const filtered = useMemo(() =>
    orders.filter(o =>
      (activeStatus === 'all' || o.status === activeStatus) &&
      (o.customer.includes(search) || o.id.includes(search) || o.phone.includes(search))
    ), [orders, activeStatus, search]
  );

  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const statusCounts = useMemo(() => {
    const c: Record<string, number> = { all: orders.length };
    orders.forEach(o => { c[o.status] = (c[o.status] || 0) + 1; });
    return c;
  }, [orders]);

  const openOrder = (order: DemoOrder) => { setTipaxCityQuery(''); setTipaxMsg(null); setSelectedOrder(order); };

  const changeOrderStatus = (orderId: string, newStatus: string) => {
    // به‌روزرسانی خوش‌بینانهٔ UI + ثبت روی سرور در صورت داشتن id عددی واقعی
    const target = orders.find(o => o.id === orderId);
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : null);
    }
    if (target?.numericId) {
      api.updateOrderStatus(target.numericId, newStatus).catch(() => { /* ثبت روی سرور ناموفق بود */ });
    }
  };

  // ─── Order Detail ───
  if (selectedOrder) {
    const o = selectedOrder;
    const config = statusConfig[o.status] ?? statusConfig.pending;
    return (
      <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setSelectedOrder(null)} className="w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center hover:bg-gray-50 shadow-sm"><ArrowRight size={18} className="text-gray-600" /></button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black text-gray-800">سفارش {o.id}</h1>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${config.cls} ${config.border}`}>{config.label}</span>
              </div>
              <p className="text-xs text-gray-500 mt-1 flex items-center gap-1"><CalendarClock size={12} /> {o.date}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="bg-white border border-gray-200 text-gray-700 font-bold text-sm px-4 py-2.5 rounded-xl shadow-sm hover:bg-gray-50 flex items-center gap-2"><Printer size={16} /> چاپ فاکتور</button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Items */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100 bg-gray-50/50"><h3 className="font-black text-gray-800 flex items-center gap-2"><Package size={18} className="text-teal-600" /> اقلام سفارش</h3></div>
              <div className="p-5 space-y-4">
                {o.items.map((item, idx) => (
                  <div key={idx} className="flex flex-col sm:flex-row sm:items-center gap-4 py-3 border-b border-gray-50 last:border-0">
                    <img src={item.image} alt={item.name} className="w-16 h-16 rounded-2xl object-cover border border-gray-100 shadow-sm" />
                    <div className="flex-1"><h4 className="font-bold text-gray-800 text-sm mb-1">{item.name}</h4><p className="text-xs text-gray-500">{formatPrice(item.price)} تومان</p></div>
                    <div className="flex items-center gap-6">
                      <div className="text-center"><p className="text-[10px] text-gray-400 font-bold mb-1">تعداد</p><p className="font-black text-gray-700 bg-gray-50 px-3 py-1 rounded-lg border border-gray-100">x{item.qty}</p></div>
                      <div className="text-left w-28"><p className="text-[10px] text-gray-400 font-bold mb-1">جمع</p><p className="font-black text-teal-700">{formatPrice(item.price * item.qty)} <span className="text-[10px]">ت</span></p></div>
                    </div>
                  </div>
                ))}
                <div className="pt-4 mt-2">
                  <div className="bg-gray-50/50 rounded-2xl p-5 border border-gray-100 w-full sm:w-80 mr-auto space-y-3">
                    <div className="flex justify-between text-sm"><span className="text-gray-500">جمع اقلام:</span><span className="font-bold text-gray-700">{formatPrice(o.amount)} ت</span></div>
                    <div className="flex justify-between text-sm"><span className="text-gray-500">ارسال:</span><span className="font-bold text-emerald-600">رایگان</span></div>
                    <div className="pt-3 border-t border-gray-200 flex justify-between"><span className="font-black text-gray-800">نهایی:</span><span className="font-black text-teal-700 text-lg">{formatPrice(o.amount)}</span></div>
                  </div>
                </div>
              </div>
            </div>
            {/* Notes */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-gray-100 bg-gray-50/50"><h3 className="font-black text-gray-800 flex items-center gap-2"><MessageSquare size={18} className="text-blue-500" /> یادداشت‌ها</h3></div>
              <div className="p-5">
                <div className="space-y-4 mb-5">
                  {o.notes.length === 0 && <p className="text-sm text-gray-400 text-center py-4">بدون یادداشت</p>}
                  {o.notes.map((note, i) => (
                    <div key={i} className={`p-3.5 rounded-2xl text-sm border ${note.type === 'system' ? 'bg-gray-50 border-gray-100' : 'bg-blue-50 border-blue-100'}`}>
                      <p className={`text-[10px] font-bold mb-1.5 ${note.type === 'system' ? 'text-gray-400' : 'text-blue-500'}`}>{note.type === 'system' ? 'سیستم' : 'مشتری'} • {note.date}</p>
                      <p className="text-gray-700 leading-relaxed">{note.text}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input type="text" placeholder="یادداشت جدید..." className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:border-teal-400 focus:outline-none" />
                  <button className="bg-gray-800 hover:bg-gray-900 text-white px-4 rounded-xl text-sm font-bold transition-colors">ثبت</button>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status change with tabs */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5">
              <h3 className="font-black text-gray-800 mb-4 border-b border-gray-100 pb-3">تغییر وضعیت</h3>
              <div className="grid grid-cols-2 gap-2">
                {(['pending','processing','delivered','cancelled'] as const).map(st => {
                  const c = statusConfig[st];
                  const isCurrent = o.status === st;
                  return (
                    <button key={st} onClick={() => changeOrderStatus(o.id, st)}
                      className={`flex items-center gap-2 px-3 py-3 rounded-xl text-xs font-black transition-all border-2 ${
                        isCurrent ? `${c.cls} ${c.border} ring-2 ring-offset-1 ring-current shadow-sm` : 'border-gray-100 text-gray-500 hover:border-gray-200 bg-gray-50/50'
                      }`}>
                      <span className={`w-2.5 h-2.5 rounded-full ${isCurrent ? c.dot : 'bg-gray-300'}`} />
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>
            {/* Customer */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 space-y-5">
              <h3 className="font-black text-gray-800 border-b border-gray-100 pb-3">اطلاعات مشتری</h3>
              <div className="flex items-center gap-3"><div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center text-teal-600"><User size={18} /></div><div><p className="text-[10px] text-gray-400 font-bold">نام</p><p className="text-sm font-bold text-gray-800">{o.customer}</p></div></div>
              <div className="flex items-center gap-3"><div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600"><Phone size={18} /></div><div><p className="text-[10px] text-gray-400 font-bold">موبایل</p><p className="text-sm font-bold text-gray-800" dir="ltr">{o.phone}</p></div></div>
              <div className="flex items-start gap-3"><div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600 shrink-0"><MapPin size={18} /></div><div><p className="text-[10px] text-gray-400 font-bold">آدرس</p><p className="text-sm font-semibold text-gray-700 leading-relaxed">{o.address}</p></div></div>
            </div>
            {/* Payment */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 space-y-4">
              <h3 className="font-black text-gray-800 border-b border-gray-100 pb-3">پرداخت و ارسال</h3>
              <div className="flex items-center gap-3"><div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center"><CreditCard size={16} className="text-gray-500" /></div><div><p className="text-[10px] text-gray-400 font-bold">پرداخت</p><p className="text-sm font-bold text-gray-700">{o.paymentMethod}</p></div></div>
              <div className="flex items-center gap-3"><div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center"><Truck size={16} className="text-gray-500" /></div><div><p className="text-[10px] text-gray-400 font-bold">ارسال</p><p className="text-sm font-bold text-gray-700">{o.shippingMethod}</p></div></div>
              {o.shippingMethodRaw === 'tipax' && (
                <div className="rounded-xl border border-teal-100 bg-teal-50/50 p-3 space-y-2">
                  <p className="text-[10px] font-black text-teal-800 flex items-center gap-1.5"><Truck size={12} /> تیپاکس (ای‌تیپاکس)</p>
                  {o.tipaxTraceCode ? (
                    <div className="text-xs font-bold text-emerald-700 leading-6">
                      <p>کد رهگیری: <span dir="ltr">{o.tipaxTraceCode}</span></p>
                      {o.tipaxOrderId && <p>شناسهٔ سفارش تیپاکس: <span dir="ltr">{o.tipaxOrderId}</span></p>}
                    </div>
                  ) : (
                    <>
                      <label htmlFor="tipax-city" className="block text-[10px] font-bold text-gray-500">شهر مقصد (از لیست انتخاب کنید)</label>
                      <input id="tipax-city" list="tipax-cities" value={tipaxCityQuery} onChange={e => setTipaxCityQuery(e.target.value)}
                        placeholder="جستجوی شهر..." className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs bg-white focus:outline-none focus:border-teal-400" />
                      <datalist id="tipax-cities">
                        {tipaxCities.map(c => <option key={c.id} value={`${c.title}${c.state ? ` (${c.state})` : ''}`} />)}
                      </datalist>
                      <button onClick={registerInTipax} disabled={tipaxBusy || !tipaxCityMatch}
                        className="w-full flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-xs font-bold px-3 py-2.5 rounded-lg transition-colors">
                        {tipaxBusy ? <Package size={13} className="animate-pulse" /> : <Truck size={13} />} ثبت سفارش در تیپاکس
                      </button>
                    </>
                  )}
                  {o.tipaxSyncError && !o.tipaxTraceCode && <p className="text-[10px] text-red-500 leading-5">آخرین خطا: {o.tipaxSyncError}</p>}
                  {tipaxMsg && <p className={`text-[10px] font-bold leading-5 ${tipaxMsg.startsWith('✅') ? 'text-emerald-700' : 'text-red-500'}`}>{tipaxMsg}</p>}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── List View ───
  return (
    <div className="p-5 sm:p-6 space-y-5">
      <div><h2 className="text-xl font-black text-gray-800">مدیریت سفارشات</h2><p className="text-sm text-gray-400 mt-0.5">{orders.length} سفارش</p></div>
      {ordersError && <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5">{ordersError}</p>}

      {/* Status Tabs */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {statusList.map(st => (
          <button key={st.key} onClick={() => { setActiveStatus(st.key); setPage(1); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-black whitespace-nowrap shrink-0 border-2 transition-all ${
              activeStatus === st.key ? 'bg-teal-600 text-white border-teal-600 shadow-lg shadow-teal-600/25' : 'bg-white text-gray-500 border-gray-100 hover:border-gray-200 shadow-sm'
            }`}>
            <span>{st.emoji}</span> {st.label}
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${activeStatus === st.key ? 'bg-white/20' : 'bg-gray-100'}`}>
              {statusCounts[st.key] || 0}
            </span>
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="relative max-w-md">
          <Search size={15} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="جستجوی نام، موبایل یا شماره سفارش..." className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 pr-9 pl-4 text-sm outline-none focus:border-teal-400" />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="bg-gray-50/80 border-b border-gray-100">
              <th className="text-right text-xs text-gray-400 font-bold px-5 py-4">سفارش</th>
              <th className="text-right text-xs text-gray-400 font-bold px-3 py-4">مشتری</th>
              <th className="text-right text-xs text-gray-400 font-bold px-3 py-4 hidden md:table-cell">وضعیت</th>
              <th className="text-right text-xs text-gray-400 font-bold px-3 py-4">مبلغ</th>
              <th className="text-center text-xs text-gray-400 font-bold px-5 py-4">عملیات</th>
            </tr></thead>
            <tbody>
              {paginated.map(order => {
                const c = statusConfig[order.status] ?? statusConfig.pending;
                return (
                  <tr key={order.id} className="border-t border-gray-50 hover:bg-gray-50/60 transition-colors group">
                    <td className="px-5 py-4"><p className="text-sm font-black text-gray-800" dir="ltr">{order.id}</p><p className="text-[11px] text-gray-400 mt-1">{order.date}</p></td>
                    <td className="px-3 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-gray-100 to-gray-200 border border-gray-200 rounded-xl flex items-center justify-center text-gray-600 text-sm font-black shrink-0">{order.avatar}</div>
                        <div><p className="text-sm font-bold text-gray-700">{order.customer}</p><p className="text-[11px] text-gray-500" dir="ltr">{order.phone}</p></div>
                      </div>
                    </td>
                    <td className="px-3 py-4 hidden md:table-cell"><span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-full border ${c.cls} ${c.border}`}><span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />{c.label}</span></td>
                    <td className="px-3 py-4"><p className="text-sm font-black text-teal-700">{formatPrice(order.amount)}</p></td>
                    <td className="px-5 py-4">
                      <div className="flex justify-center">
                        <button onClick={() => openOrder(order)} className="flex items-center gap-1.5 bg-white border border-gray-200 hover:border-teal-300 hover:text-teal-600 hover:bg-teal-50 px-3 py-2 rounded-xl text-xs font-bold text-gray-600 transition-all shadow-sm"><Eye size={14} /> مشاهده</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <div className="flex flex-col items-center py-16 text-gray-400"><FileText size={48} className="mb-3 opacity-20" /><p className="font-bold">سفارشی یافت نشد</p></div>}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white rounded-2xl px-5 py-3 border border-gray-100 shadow-sm">
          <p className="text-xs text-gray-400 font-bold">صفحه {page} از {totalPages} — {filtered.length} سفارش</p>
          <div className="flex items-center gap-1">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="w-9 h-9 rounded-xl border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"><ChevronRight size={16} /></button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setPage(p)} className={`w-9 h-9 rounded-xl text-xs font-black transition-all ${page === p ? 'bg-teal-600 text-white shadow-lg shadow-teal-600/25' : 'border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>{p}</button>
            ))}
            <button disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="w-9 h-9 rounded-xl border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all"><ChevronLeft size={16} /></button>
          </div>
        </div>
      )}
    </div>
  );
}
