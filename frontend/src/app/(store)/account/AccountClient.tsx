"use client";



import { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Heart, LogOut, ShieldCheck, Loader2, KeyRound, UserRound, Phone, BadgeCheck, Save, LayoutDashboard,
  Package, Ban, RefreshCw, Truck, CircleCheck, Timer, CircleSlash,
} from 'lucide-react';
import { api, customerToken, setCustomerToken, clearCustomerToken, type CustomerUser, type ApiMyOrder } from '@/lib/api';
import { formatPrice } from '@/data';
import Breadcrumb from '@/components/Breadcrumb';
import { invalidateFavorites } from '@/lib/favorites';

const FA_NUM = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
const faDigits = (s: string) => s.replace(/\d/g, (d) => FA_NUM[Number(d)]);

const STATUS_META: Record<string, { label: string; cls: string; Icon: typeof Timer }> = {
  pending: { label: 'در انتظار پردازش', cls: 'bg-amber-50 text-amber-700 border-amber-200', Icon: Timer },
  processing: { label: 'در حال پردازش', cls: 'bg-sky-50 text-sky-700 border-sky-200', Icon: Truck },
  delivered: { label: 'تحویل داده شد', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', Icon: CircleCheck },
  cancelled: { label: 'لغو شده', cls: 'bg-red-50 text-red-500 border-red-200', Icon: CircleSlash },
};

// آیا این مرورگر نشست پنل مدیریت دارد یا کاربر جاری ادمین است؟ (کاربر عادی: هرگز)
function canSeeAdminPanel(me: CustomerUser | null): boolean {
  if (typeof window !== 'undefined' && window.localStorage.getItem('admin_token')) return true;
  if (!me) return false;
  return me.is_admin || ['super_admin', 'admin'].includes(me.role);
}

function AccountContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams?.get('next');

  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<CustomerUser | null>(null);
  const [tab, setTab] = useState<'login' | 'register'>('login');

  // فرم‌ها
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [stage, setStage] = useState<'phone' | 'code'>('phone');
  const [devCode, setDevCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // ویرایش پروفایل
  const [editFirst, setEditFirst] = useState('');
  const [editLast, setEditLast] = useState('');
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');

  // سفارش‌های من
  const [orders, setOrders] = useState<ApiMyOrder[] | null>(null);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [ordersBusy, setOrdersBusy] = useState(false);
  const [confirmCancelId, setConfirmCancelId] = useState<number | null>(null);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const loadMe = useCallback(async () => {
    try {
      const me = await api.getMe();
      setUser(me);
      setEditFirst(me.first_name ?? me.full_name.split(' ')[0] ?? '');
      setEditLast(me.last_name ?? me.full_name.split(' ').slice(1).join(' '));
    } catch {
      clearCustomerToken();
      setUser(null);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    setOrdersBusy(true);
    setOrdersError(null);
    try {
      setOrders(await api.getMyOrders());
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : 'دریافت سفارش‌ها ناموفق بود');
    } finally {
      setOrdersBusy(false);
    }
  }, []);

  useEffect(() => {
    setHydrated(true);
    if (customerToken()) loadMe();
  }, [loadMe]);

  useEffect(() => {
    if (user) loadOrders();
  }, [user, loadOrders]);

  const cancelOrder = async (orderId: number) => {
    setCancellingId(orderId);
    setOrdersError(null);
    try {
      const updated = await api.cancelMyOrder(orderId);
      setOrders((prev) => (prev ? prev.map((o) => (o.id === orderId ? { ...o, status: updated.status } : o)) : prev));
      setConfirmCancelId(null);
    } catch (err) {
      setOrdersError(err instanceof Error ? err.message : 'لغو سفارش ناموفق بود');
    } finally {
      setCancellingId(null);
    }
  };

  const resetForms = () => {
    setStage('phone'); setCode(''); setDevCode(null); setError(null); setNotice(null);
  };

  const requestCode = async () => {
    setError(null); setNotice(null);
    if (!phone.trim()) { setError('شماره موبایل را وارد کنید'); return; }
    setBusy(true);
    try {
      const res = await api.requestOtp(phone.trim(), tab);
      setStage('code');
      setDevCode(res.dev_code ?? null);
      setNotice(`کد تایید به شمارهٔ ${faDigits(phone.trim())} ارسال شد`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ارسال کد ناموفق بود');
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    setError(null);
    if (!code.trim()) { setError('کد تایید را وارد کنید'); return; }
    if (tab === 'register' && (!firstName.trim() || !lastName.trim())) {
      setError('نام و نام خانوادگی الزامی است'); return;
    }
    setBusy(true);
    try {
      const res = tab === 'register'
        ? await api.registerCustomer({ phone: phone.trim(), code: code.trim(), first_name: firstName.trim(), last_name: lastName.trim() })
        : await api.loginWithOtp(phone.trim(), code.trim());
      setCustomerToken(res.access_token);
      invalidateFavorites();   // کش علاقه‌مندی‌های حساب قبلی پاک شود
      await loadMe();
      resetForms();
      if (next === 'favorites') router.push('/favorites');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ورود ناموفق بود');
    } finally {
      setBusy(false);
    }
  };

  const saveProfile = async () => {
    setSaveState('saving');
    try {
      const me = await api.updateMe({ first_name: editFirst.trim(), last_name: editLast.trim() });
      setUser(me);
      setSaveState('saved');
      window.setTimeout(() => setSaveState('idle'), 1800);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ذخیره ناموفق بود');
      setSaveState('idle');
    }
  };

  const logout = async () => {
    try { await api.logoutCustomer(); } catch { /* خروج محلی مهم است */ }
    clearCustomerToken();
    invalidateFavorites();   // کش علاقه‌مندی‌ها برای حساب بعدی پاک می‌شود
    setUser(null);
  };

  return (
    <>
      <Breadcrumb items={[{ label: user ? 'حساب کاربری' : 'ورود / ثبت‌نام' }]} />

      <div className="max-w-4xl mx-auto px-4 py-8">
        {!hydrated ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-teal-600" size={32} /></div>
        ) : user ? (
          // ─────────── پروفایل کاربر واردشده ───────────
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-white text-3xl font-black shadow-lg shadow-teal-500/30 shrink-0">
                {(user.first_name?.[0] ?? user.full_name?.[0] ?? 'ن').toUpperCase()}
              </div>
              <div className="text-center sm:text-right">
                <div className="flex items-center gap-2 justify-center sm:justify-start">
                  <h1 className="text-2xl font-black text-gray-900">{user.full_name}</h1>
                  {user.phone_verified && (
                    <span title="شمارهٔ تاییدشده" className="flex items-center gap-1 text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 rounded-lg px-2 py-1">
                      <BadgeCheck size={12} /> تاییدشده
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500 mt-2 flex items-center gap-2 justify-center sm:justify-start" dir="rtl">
                  <Phone size={14} className="text-teal-600" />
                  <span dir="ltr">{user.phone ? faDigits(user.phone) : '—'}</span>
                </p>
                <p className="text-[10px] text-gray-400 mt-1">{canSeeAdminPanel(user) ? 'حساب با دسترسی مدیریت' : 'حساب مشتری نوتیف'}</p>
              </div>
            </div>

            {/* ویرایش پروفایل */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8">
              <h2 className="font-black text-gray-800 mb-4 flex items-center gap-2"><UserRound size={18} className="text-teal-600" /> ویرایش پروفایل</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="text-xs font-bold text-gray-500">
                  نام
                  <input value={editFirst} onChange={(e) => setEditFirst(e.target.value)} className="mt-1.5 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-gray-50" />
                </label>
                <label className="text-xs font-bold text-gray-500">
                  نام خانوادگی
                  <input value={editLast} onChange={(e) => setEditLast(e.target.value)} className="mt-1.5 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-gray-50" />
                </label>
              </div>
              <button onClick={saveProfile} className="mt-4 inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold px-6 py-2.5 rounded-xl transition-colors">
                {saveState === 'saving' ? <Loader2 size={16} className="animate-spin" /> : saveState === 'saved' ? <BadgeCheck size={16} /> : <Save size={16} />}
                {saveState === 'saved' ? 'ذخیره شد ✓' : 'ذخیرهٔ تغییرات'}
              </button>
              <p className="text-[10px] text-gray-400 mt-3">تغییر شمارهٔ موبایل فقط با کد تایید جدید امکان‌پذیر است.</p>
            </div>

            {/* سفارش‌های من */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8">
              <div className="flex items-center justify-between gap-3 mb-4">
                <h2 className="font-black text-gray-800 flex items-center gap-2"><Package size={18} className="text-teal-600" /> سفارش‌های من</h2>
                <button onClick={loadOrders} disabled={ordersBusy} aria-label="به‌روزرسانی سفارش‌ها" className="p-2 rounded-xl text-gray-400 hover:text-teal-700 hover:bg-teal-50 transition-colors disabled:opacity-50">
                  <RefreshCw size={16} className={ordersBusy ? 'animate-spin' : ''} />
                </button>
              </div>
              {ordersError && <p className="mb-3 text-[11px] font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-2">{ordersError}</p>}
              {orders === null ? (
                <div className="flex justify-center py-6"><Loader2 className="animate-spin text-teal-600" size={24} /></div>
              ) : orders.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-sm text-gray-400">هنوز سفارشی ثبت نکرده‌اید.</p>
                  <Link href="/products" className="inline-flex items-center gap-2 mt-3 text-xs font-black text-teal-700 hover:text-teal-800 bg-teal-50 rounded-xl px-4 py-2.5 transition-colors">رفتن به فروشگاه</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => {
                    const meta = STATUS_META[order.status] ?? STATUS_META.pending;
                    const StatusIcon = meta.Icon;
                    const cancellable = order.status === 'pending';
                    const confirming = confirmCancelId === order.id;
                    return (
                      <div key={order.id} className="border border-gray-100 hover:border-teal-100 rounded-2xl p-4 transition-colors">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-black text-gray-800" dir="ltr">{order.order_number}</p>
                            <p className="text-[10px] text-gray-400 mt-0.5">
                              {order.created_at ? new Date(order.created_at).toLocaleDateString('fa-IR') : ''}
                              {' · '}{formatPrice(order.total_amount)} تومان
                              {order.discount_code ? ` · با کد ${order.discount_code}` : ''}
                            </p>
                          </div>
                          <span className={`inline-flex items-center gap-1.5 text-[10px] font-black border rounded-lg px-2.5 py-1.5 ${meta.cls}`}>
                            <StatusIcon size={12} />
                            {meta.label}
                          </span>
                        </div>
                        {order.items?.length > 0 && (
                          <p className="mt-2 text-[10px] text-gray-500 line-clamp-1">{order.items.map((i) => `${i.product_name ?? 'محصول'} ×${i.quantity.toLocaleString('fa-IR')}`).join('، ')}</p>
                        )}
                        {cancellable && (
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            {!confirming ? (
                              <button onClick={() => setConfirmCancelId(order.id)} className="inline-flex items-center gap-1.5 text-[10px] font-black text-red-500 hover:text-red-600 border border-red-100 hover:border-red-200 hover:bg-red-50 rounded-lg px-3 py-2 transition-colors">
                                <Ban size={13} /> لغو سفارش
                              </button>
                            ) : (
                              <>
                                <span className="text-[10px] font-bold text-red-600">از لغو این سفارش مطمئن هستید؟</span>
                                <button onClick={() => cancelOrder(order.id)} disabled={cancellingId === order.id} className="inline-flex items-center gap-1.5 text-[10px] font-black text-white bg-red-500 hover:bg-red-600 rounded-lg px-3 py-2 transition-colors disabled:opacity-60">
                                  {cancellingId === order.id ? <Loader2 size={12} className="animate-spin" /> : <Ban size={12} />}
                                  بله، لغو کن
                                </button>
                                <button onClick={() => setConfirmCancelId(null)} className="text-[10px] font-black text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg px-3 py-2 transition-colors">انصراف</button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
              <p className="text-[9px] text-gray-400 mt-3">لغو سفارش فقط تا قبل از شروع پردازش امکان‌پذیر است؛ پس از آن از طریق پشتیبانی (چت سایت یا بله) اقدام کنید.</p>
            </div>

            {/* دسترسی‌ها */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link href="/favorites" className="flex items-center gap-4 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 hover:border-teal-300 hover:shadow-md transition-all group">
                <span className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center"><Heart size={22} className="text-red-400 group-hover:scale-110 transition-transform" /></span>
                <span>
                  <span className="block font-black text-gray-800">علاقه‌مندی‌ها</span>
                  <span className="text-xs text-gray-400">محصولات ذخیره‌شدهٔ شما</span>
                </span>
              </Link>
              <Link href="/cart" className="flex items-center gap-4 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 hover:border-teal-300 hover:shadow-md transition-all group">
                <span className="w-12 h-12 rounded-2xl bg-teal-50 flex items-center justify-center"><ShieldCheck size={22} className="text-teal-600 group-hover:scale-110 transition-transform" /></span>
                <span>
                  <span className="block font-black text-gray-800">سبد خرید</span>
                  <span className="text-xs text-gray-400">اقلام و ثبت سفارش</span>
                </span>
              </Link>
            </div>

            {/* دسترسی پنل مدیریت — فقط برای ادمین/سوپرادمین (کاربر عادی هرگز نمی‌بیند) */}
            {canSeeAdminPanel(user) && (
              <Link href="/admin" className="flex items-center justify-between gap-4 bg-gradient-to-l from-teal-900 to-teal-800 rounded-3xl p-6 text-white hover:from-teal-800 hover:to-teal-700 transition-all shadow-lg shadow-teal-900/20">
                <span className="flex items-center gap-4">
                  <span className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center"><LayoutDashboard size={22} className="text-yellow-300" /></span>
                  <span>
                    <span className="block font-black">پنل مدیریت نوتیف</span>
                    <span className="text-xs text-teal-100/80">این دسترسی فقط برای ادمین‌ها نمایش داده می‌شود</span>
                  </span>
                </span>
                <span className="text-yellow-300 text-sm font-bold">ورود ←</span>
              </Link>
            )}

            <button onClick={logout} className="inline-flex items-center gap-2 text-sm font-bold text-red-500 hover:text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 rounded-xl px-6 py-3 transition-colors">
              <LogOut size={16} />
              خروج از حساب
            </button>
          </div>
        ) : (
          // ─────────── ورود / ثبت‌نام مهمان ───────────
          <div className="max-w-md mx-auto">
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8">
              <div className="text-center mb-6">
                <span className="inline-flex w-16 h-16 rounded-2xl bg-teal-50 items-center justify-center mb-3"><KeyRound size={28} className="text-teal-600" /></span>
                <h1 className="text-2xl font-black text-gray-900">حساب کاربری نوتیف</h1>
                <p className="text-xs text-gray-400 mt-2">با کد تایید پیامکی وارد شوید یا ثبت‌نام کنید</p>
              </div>

              {/* تب‌ها */}
              <div className="grid grid-cols-2 bg-gray-100 rounded-2xl p-1 mb-6">
                {([['login', 'ورود'], ['register', 'ثبت‌نام']] as const).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => { setTab(key); resetForms(); }}
                    className={`py-2.5 rounded-xl text-sm font-black transition-all ${tab === key ? 'bg-white text-teal-700 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {stage === 'phone' ? (
                <>
                  {tab === 'register' && (
                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="نام" className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-gray-50" />
                      <input value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="نام خانوادگی" className="border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 bg-gray-50" />
                    </div>
                  )}
                  <label className="text-xs font-bold text-gray-500">
                    شمارهٔ موبایل
                    <input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      inputMode="numeric"
                      dir="ltr"
                      placeholder="09__ ___ ____"
                      className="mt-1.5 w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-left focus:outline-none focus:ring-2 focus:ring-teal-500 bg-gray-50 tracking-wider"
                    />
                  </label>
                  <button onClick={requestCode} disabled={busy} className="mt-4 w-full h-12 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-black text-sm rounded-xl transition-colors flex items-center justify-center gap-2">
                    {busy && <Loader2 size={16} className="animate-spin" />}
                    دریافت کد تایید
                  </button>
                </>
              ) : (
                <>
                  <label className="text-xs font-bold text-gray-500">
                    کد تایید ارسال‌شده به <span dir="ltr">{faDigits(phone)}</span>
                    <input
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 5))}
                      inputMode="numeric"
                      dir="ltr"
                      autoFocus
                      placeholder="•••••"
                      className="mt-1.5 w-full border border-gray-200 rounded-xl px-4 py-3 text-lg text-center tracking-[0.6em] font-black focus:outline-none focus:ring-2 focus:ring-teal-500 bg-gray-50"
                    />
                  </label>
                  {devCode && (
                    <p className="mt-2 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-center">
                      حالت توسعه (بدون درگاه پیامک): کد تایید = <span className="font-black" dir="ltr">{devCode}</span>
                    </p>
                  )}
                  <button onClick={submit} disabled={busy} className="mt-4 w-full h-12 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white font-black text-sm rounded-xl transition-colors flex items-center justify-center gap-2">
                    {busy && <Loader2 size={16} className="animate-spin" />}
                    {tab === 'register' ? 'تایید و ثبت‌نام' : 'تایید و ورود'}
                  </button>
                  <button onClick={() => { setStage('phone'); setCode(''); setDevCode(null); }} className="mt-2 w-full text-xs text-teal-700 hover:text-teal-800 font-bold py-2">
                    ویرایش شمارهٔ موبایل / ارسال دوبارهٔ کد
                  </button>
                </>
              )}

              {error && <p className="mt-4 text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5">{error}</p>}
              {notice && !error && <p className="mt-4 text-[11px] text-gray-400 text-center">{notice}</p>}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-24 text-center text-gray-400">در حال بارگذاری…</div>}>
      <AccountContent />
    </Suspense>
  );
}
