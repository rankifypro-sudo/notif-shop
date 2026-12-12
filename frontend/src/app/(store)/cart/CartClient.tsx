"use client";



import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ShoppingCart, Trash2, Plus, Minus, Loader2, BadgeCheck, ArrowRight, PackageOpen,
  Truck, ShieldCheck, Headset, TicketPercent, X, Sparkles, Gift, ChevronLeft, Tag, ShoppingBag,
  Bike, Landmark, HandCoins, CreditCard, Banknote, Hash, Copy, Check,
} from 'lucide-react';
import { readCart, setCartQty, removeFromCart, clearCart, cartTotal, cartCount, subscribeCart, type CartItem } from '@/lib/cart';
import { api, mapApiProduct, type ValidateDiscountResponse, type SiteSettingsPublic } from '@/lib/api';
import { formatPrice, type Product } from '@/data';
import Breadcrumb from '@/components/Breadcrumb';
import ProductCarousel from '@/components/ProductCarousel';

export default function CartPage() {
  const [hydrated, setHydrated] = useState(false);
  const [items, setItems] = useState<CartItem[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [shippingMethod, setShippingMethod] = useState<'courier' | 'post' | 'tipax'>('post');
  const [paymentMethod, setPaymentMethod] = useState<'online' | 'torobpay' | 'card' | 'cod'>('cod');
  const [copiedCard, setCopiedCard] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [finalPaid, setFinalPaid] = useState<number | null>(null);
  const [finalInfo, setFinalInfo] = useState<{ shipping: string; payment: string; paymentId: string } | null>(null);

  // تنظیمات فروشگاه (ارسال/پرداخت) — از پنل مدیریت ← تنظیمات سایت ← «ارسال» و «پرداخت»
  const [shop, setShop] = useState<SiteSettingsPublic | null>(null);
  useEffect(() => {
    let cancelled = false;
    api.getPublicSettings()
      .then((s) => { if (!cancelled) setShop(s); })
      .catch(() => { /* مقادیر پیش‌فرض */ });
    return () => { cancelled = true; };
  }, []);

  // کد تخفیف
  const [discountInput, setDiscountInput] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<ValidateDiscountResponse | null>(null);
  const [discountError, setDiscountError] = useState<string | null>(null);
  const [discountBusy, setDiscountBusy] = useState(false);

  // محصولات مشابه / مرتبط
  const [similarProducts, setSimilarProducts] = useState<Product[]>([]);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

  useEffect(() => {
    const update = () => setItems(readCart());
    setHydrated(true);
    update();
    return subscribeCart(update);
  }, []);


  const total = cartTotal(items);
  const discountAmount = appliedDiscount?.discount_amount ?? 0;
  const payableBeforeShipping = Math.max(0, total - discountAmount);

  // پیکربندی ارسال/پرداخت از تنظیمات فروشگاه
  const freeShipMin = Math.max(0, Number(shop?.free_shipping_min ?? 2_000_000) || 0);
  const defaultShipCost = Math.max(0, Number(shop?.default_shipping_cost ?? 50_000) || 0);
  const courierEnabled = shop?.local_delivery_enabled !== false;
  const postEnabled = shop?.national_shipping_enabled !== false;
  const tipaxEnabled = shop?.tipax_enabled === true;
  const onlineEnabled = shop?.online_payment_enabled !== false && shop?.sep_configured === true;
  const torobpayEnabled = shop?.torobpay_enabled === true;
  const cardEnabled = shop?.card_payment_enabled !== false;
  const codEnabled = shop?.cod_payment_enabled !== false;

  const freeShipping = payableBeforeShipping >= freeShipMin;
  const shippingCost = freeShipping ? 0 : defaultShipCost;
  const effectiveTotal = payableBeforeShipping + shippingCost;
  const totalQty = cartCount(items);

  const SHIPPING_FA: Record<string, string> = { courier: 'پیک در رشت', post: 'پست سراسری', tipax: 'تیپاکس' };
  const PAYMENT_FA: Record<string, string> = { online: 'درگاه پرداخت بانکی', torobpay: 'ترب پی (اقساطی)', card: 'کارت به کارت', cod: 'پرداخت در محل' };

  // اگر با بارگذاری تنظیمات، گزینهٔ انتخابی فعال نباشد → به اولین گزینهٔ فعال سوییچ کن
  useEffect(() => {
    if (!shop) return;
    if (shippingMethod === 'courier' && !courierEnabled && (postEnabled || tipaxEnabled)) setShippingMethod(postEnabled ? 'post' : 'tipax');
    if (shippingMethod === 'post' && !postEnabled && (courierEnabled || tipaxEnabled)) setShippingMethod(courierEnabled ? 'courier' : 'tipax');
    if (shippingMethod === 'tipax' && !tipaxEnabled && (postEnabled || courierEnabled)) setShippingMethod(postEnabled ? 'post' : 'courier');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shop]);
  useEffect(() => {
    if (!shop) return;
    const enabled = ([
      ['online', onlineEnabled],
      ['torobpay', torobpayEnabled],
      ['card', cardEnabled],
      ['cod', codEnabled],
    ] as Array<['online' | 'torobpay' | 'card' | 'cod', boolean]>)
      .filter(([, on]) => on)
      .map(([id]) => id);
    if (enabled.length > 0 && !enabled.includes(paymentMethod)) setPaymentMethod(enabled[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shop]);
  const itemsFingerprint = items.map((i) => `${i.id}:${i.quantity}`).join(',');

  // کد تخفیفی که در صفحهٔ محصول ثبت شده → اعمال خودکار پس از بارگذاری سبد
  const autoDiscountDone = useRef(false);
  useEffect(() => {
    if (!hydrated || autoDiscountDone.current) return;
    let code: string | null = null;
    try { code = localStorage.getItem('notif_discount_code'); } catch { /* ignore */ }
    if (!code || total <= 0) return;
    autoDiscountDone.current = true;
    api.validateDiscount(code, total, phone)
      .then((res) => setAppliedDiscount(res))
      .catch(() => { try { localStorage.removeItem('notif_discount_code'); } catch { /* ignore */ } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, total]);

  const primaryItem = useMemo(
    () => items.find((i) => i.categorySlug) ?? items[0],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [itemsFingerprint],
  );

  // محصولات مشابه: همان دستهٔ اولین قلم سبد
  useEffect(() => {
    let cancelled = false;
    const slug = primaryItem?.categorySlug;
    if (!slug) { setSimilarProducts([]); return; }
    api.getProducts(`?category=${encodeURIComponent(slug)}&limit=10`)
      .then((res) => {
        if (cancelled) return;
        const cartIds = new Set(items.map((i) => i.id));
        setSimilarProducts(res.items.map(mapApiProduct).filter((p) => !cartIds.has(p.id)).slice(0, 8));
      })
      .catch(() => { if (!cancelled) setSimilarProducts([]); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [primaryItem?.categorySlug, itemsFingerprint]);

  // محصولات مرتبط: همان برند (در نبودِ برند → محصولات ویژه)
  useEffect(() => {
    let cancelled = false;
    const brand = items.find((i) => i.brand)?.brand;
    const query = brand
      ? `?brand=${encodeURIComponent(brand)}&limit=10`
      : '?featured=true&limit=10';
    api.getProducts(query)
      .then((res) => {
        if (cancelled) return;
        const cartIds = new Set(items.map((i) => i.id));
        const similarIds = new Set(similarProducts.map((p) => p.id));
        setRelatedProducts(res.items.map(mapApiProduct).filter((p) => !cartIds.has(p.id) && !similarIds.has(p.id)).slice(0, 8));
      })
      .catch(() => { if (!cancelled) setRelatedProducts([]); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsFingerprint, similarProducts]);

  // با تغییر جمع سبد یا موبایل، کد تخفیف اعمال‌شده را دوباره اعتبارسنجی کن
  useEffect(() => {
    if (!appliedDiscount) return;
    let cancelled = false;
    api.validateDiscount(appliedDiscount.code, total, phone)
      .then((res) => { if (!cancelled) setAppliedDiscount(res); })
      .catch((err) => {
        if (cancelled) return;
        setAppliedDiscount(null);
        setDiscountError(err instanceof Error ? err.message : 'کد تخفیف دیگر قابل‌استفاده نیست');
      });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, phone]);

  const applyDiscount = async () => {
    const code = discountInput.trim().toUpperCase();
    if (!code) { setDiscountError('کد تخفیف را وارد کنید'); return; }
    setDiscountBusy(true);
    setDiscountError(null);
    try {
      const res = await api.validateDiscount(code, total, phone);
      setAppliedDiscount(res);
      setDiscountInput('');
    } catch (err) {
      setAppliedDiscount(null);
      setDiscountError(err instanceof Error ? err.message : 'کد تخفیف نامعتبر است');
    } finally {
      setDiscountBusy(false);
    }
  };

  const removeDiscount = () => {
    try { localStorage.removeItem('notif_discount_code'); } catch { /* ignore */ }
    setAppliedDiscount(null);
    setDiscountError(null);
  };

  const copyCardNumber = async () => {
    const raw = String(shop?.card_number ?? '').replace(/\s/g, '');
    if (!raw) return;
    try {
      await navigator.clipboard.writeText(raw);
      setCopiedCard(true);
      window.setTimeout(() => setCopiedCard(false), 1800);
    } catch { /* کلیپ‌برد در دسترس نیست */ }
  };

  const submitOrder = async () => {
    setError(null);
    const cleanName = name.trim();
    const cleanPhone = phone.replace(/[\s-]/g, '');
    const cleanAddress = address.trim();
    const cleanPostal = postalCode.replace(/\D/g, '');
    if (!cleanName || !cleanPhone) { setError('نام و شمارهٔ تماس الزامی است'); return; }
    if (cleanName.length < 3) { setError('نام را کامل وارد کنید'); return; }
    if (!/^(09\d{9}|\+989\d{9}|00989\d{9})$/.test(cleanPhone)) { setError('شمارهٔ موبایل معتبر وارد کنید (مثال: 09123456789)'); return; }
    if (!cleanAddress) { setError('آدرس ارسال الزامی است'); return; }
    if ((shippingMethod === 'post' || shippingMethod === 'tipax') && !/^\d{10}$/.test(cleanPostal)) { setError('کد پستی ۱۰ رقمی برای ارسال سراسری الزامی است'); return; }
    if (cleanPostal && !/^\d{10}$/.test(cleanPostal)) { setError('کد پستی باید دقیقاً ۱۰ رقمی باشد'); return; }
    setBusy(true);
    try {
      const res = await api.createOrder({
        customer_name: cleanName,
        customer_phone: cleanPhone,
        customer_address: cleanAddress,
        ...(cleanPostal ? { customer_postal_code: cleanPostal } : {}),
        shipping_method: shippingMethod,
        payment_method: paymentMethod,
        ...(appliedDiscount ? { discount_code: appliedDiscount.code } : {}),
        items: items.map((i) => ({ product_id: i.id, price: i.price, quantity: i.quantity })),
      });
      setOrderNumber(res.order_number ?? String(res.id));
      setFinalPaid(res.total_amount ?? effectiveTotal);
      setFinalInfo({ shipping: SHIPPING_FA[shippingMethod], payment: PAYMENT_FA[paymentMethod], paymentId: paymentMethod });
      try { localStorage.removeItem('notif_discount_code'); } catch { /* ignore */ }
      clearCart();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ثبت سفارش ناموفق بود؛ دوباره تلاش کنید');
    } finally {
      setBusy(false);
    }
  };

  // ─── صفحهٔ موفقیت سفارش ───
  if (orderNumber) {
    return (
      <>
        <Breadcrumb items={[{ label: 'سبد خرید', href: '/cart' }, { label: 'سفارش ثبت شد' }]} />
        <div className="max-w-lg mx-auto px-4 py-16">
          <div className="relative overflow-hidden bg-gradient-to-bl from-emerald-600 via-teal-700 to-teal-900 rounded-[2rem] p-8 sm:p-10 text-center text-white shadow-[0_30px_70px_rgba(13,148,136,0.35)]">
            <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-white/10 blur-3xl" />
            <div className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-yellow-400/15 blur-3xl" />
            <div className="relative">
              <span className="inline-flex w-20 h-20 rounded-3xl bg-white/15 backdrop-blur items-center justify-center mb-5 ring-1 ring-white/25">
                <BadgeCheck size={40} className="text-yellow-300" />
              </span>
              <h1 className="text-2xl sm:text-3xl font-black">سفارش شما ثبت شد ✓</h1>
              <p className="text-sm text-teal-50/90 mt-4">شمارهٔ سفارش</p>
              <p className="text-2xl font-black text-yellow-300 tracking-wider mt-1" dir="ltr">{orderNumber}</p>
              {finalPaid !== null && (
                <p className="text-sm text-teal-50/90 mt-4">مبلغ قابل پرداخت: <span className="font-black text-white">{formatPrice(finalPaid)} تومان</span></p>
              )}
              {finalInfo && (
                <div className="flex flex-wrap items-center justify-center gap-2 mt-4 text-[10px] font-bold text-teal-50">
                  <span className="bg-white/10 ring-1 ring-white/20 rounded-full px-3 py-1.5">🚚 روش ارسال: {finalInfo.shipping}</span>
                  <span className="bg-white/10 ring-1 ring-white/20 rounded-full px-3 py-1.5">💳 روش پرداخت: {finalInfo.payment}</span>
                </div>
              )}
              {finalInfo?.paymentId === 'card' && shop?.card_number && (
                <div className="mt-4 bg-black/25 rounded-2xl px-4 py-3 text-right text-[11px] leading-6 text-teal-50">
                  <p className="font-black text-yellow-300 text-[10px] mb-1">اطلاعات واریز کارت به کارت{shop.card_bank ? ` — ${shop.card_bank}` : ''}</p>
                  <p dir="ltr" className="font-mono font-bold text-base tracking-[0.15em] text-white">{shop.card_number}</p>
                  {shop.card_holder && <p className="mt-1">به نام: {shop.card_holder}</p>}
                  {shop.card_instructions && <p className="text-teal-100/80 mt-1">{shop.card_instructions}</p>}
                </div>
              )}
              {finalInfo?.paymentId === 'torobpay' && (
                <p className="text-[11px] text-yellow-200/90 leading-6 mt-3">سفارش شما به‌عنوان خرید اقساطی «ترب پی» ثبت شد؛ کارشناسان نوتیف برای فعال‌سازی اقساط با شما تماس می‌گیرند.</p>
              )}
              <p className="text-xs text-teal-100/80 mt-4 leading-6">کارشناسان نوتیف به‌زودی برای هماهنگی ارسال با شما تماس می‌گیرند.<br />یک پیامک برای شما ارسال شد.</p>
              <Link href="/products" className="inline-flex items-center gap-2 mt-7 bg-yellow-400 hover:bg-yellow-300 text-teal-950 text-sm font-black px-7 py-3.5 rounded-2xl transition-colors shadow-lg">
                ادامهٔ خرید و گشت‌وگذار در فروشگاه
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Breadcrumb items={[{ label: 'سبد خرید' }]} />

      <div className="max-w-7xl mx-auto px-4 pt-6 pb-20">
        {/* ─── نوار معرفی سبد ─── */}
        <div className="relative overflow-hidden rounded-[2rem] mb-8 bg-gradient-to-l from-teal-950 via-teal-900 to-emerald-900 text-white shadow-[0_24px_60px_rgba(9,66,58,0.45)]">
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl" />
          <div className="absolute -bottom-28 -right-24 w-96 h-96 rounded-full bg-yellow-400/10 blur-3xl" />
          <div className="absolute top-6 left-8 w-3 h-3 rounded-full bg-yellow-400/70" />
          <div className="absolute top-20 right-1/2 w-2 h-2 rounded-full bg-white/40" />
          <div className="absolute bottom-10 left-1/4 w-2.5 h-2.5 rounded-full bg-emerald-300/50" />

          <div className="relative grid grid-cols-1 md:grid-cols-[1.2fr_1fr] gap-6 items-center p-6 sm:p-8">
            <div>
              <p className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-bold text-yellow-300 bg-yellow-400/10 border border-yellow-400/30 rounded-full px-3 py-1.5 mb-4">
                <Sparkles size={13} />
                خرید مطمئن از نوتیف — با ضمانت اصالت کالا
              </p>
              <h1 className="text-2xl sm:text-4xl font-black leading-[1.35]">سبد خرید شما<br /><span className="text-transparent bg-clip-text bg-gradient-to-l from-yellow-200 via-yellow-300 to-amber-400">آخرین قدم تا خرید!</span></h1>
              <p className="text-xs sm:text-sm text-teal-100/85 mt-3 leading-7">اقلام را مرور کنید، کد تخفیف بزنید و سفارش را ثبت کنید. ارسال سریع برای سراسر ایران 🚚</p>
              <div className="flex flex-wrap gap-2 mt-5">
                {[
                  { icon: ShieldCheck, text: 'ضمانت اصالت کالا' },
                  { icon: Truck, text: 'ارسال سریع سراسری' },
                  { icon: Headset, text: 'پشتیبانی آنلاین در بله' },
                ].map(({ icon: Icon, text }) => (
                  <span key={text} className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold text-teal-50 bg-white/10 backdrop-blur rounded-full px-3 py-1.5 ring-1 ring-white/15">
                    <Icon size={12} className="text-emerald-300" />
                    {text}
                  </span>
                ))}
              </div>
            </div>
            <div className="relative h-36 sm:h-48 md:h-56 flex items-center justify-center">
              <Image src="/images/cart-hero.png" alt="سبد خرید نوتیف" fill priority className="object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.45)]" sizes="(max-width: 768px) 80vw, 400px" />
            </div>
          </div>

          {/* قدم‌های ثبت سفارش */}
          <div className="relative border-t border-white/10 bg-black/15 backdrop-blur px-6 sm:px-8 py-3 flex items-center gap-2 sm:gap-4 text-[10px] sm:text-[11px] font-bold text-teal-50/90 overflow-x-auto whitespace-nowrap">
            <span className="flex items-center gap-1.5 text-yellow-300"><span className="w-5 h-5 rounded-full bg-yellow-400 text-teal-950 flex items-center justify-center text-[9px]">۱</span> سبد خرید</span>
            <ChevronLeft size={13} className="text-white/30 shrink-0" />
            <span className="flex items-center gap-1.5"><span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[9px]">۲</span> ثبت سفارش و تخفیف</span>
            <ChevronLeft size={13} className="text-white/30 shrink-0" />
            <span className="flex items-center gap-1.5"><span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-[9px]">۳</span> هماهنگی و ارسال</span>
          </div>
        </div>

        {!hydrated ? (
          <div className="flex justify-center py-24"><Loader2 className="animate-spin text-teal-600" size={36} /></div>
        ) : items.length === 0 ? (
          /* ─── سبد خالی ─── */
          <div className="relative overflow-hidden text-center py-16 px-6 bg-white rounded-[2rem] border border-teal-100 shadow-sm">
            <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[radial-gradient(circle_at_50%_35%,#0d9488,transparent_65%)]" />
            <Image src="/images/cart-hero.png" alt="سبد خالی" width={280} height={200} className="mx-auto object-contain mb-2" />
            <h2 className="text-xl font-black text-gray-800">سبد خرید شما فعلاً خالی است!</h2>
            <p className="text-sm text-gray-400 mt-2 max-w-md mx-auto leading-7">هزاران کالای دیجیتال و جانبی منتظر شماست — پاوربانک، هندزفری، قاب و گلس؛ همه با ضمانت اصالت.</p>
            <Link href="/products" className="inline-flex items-center gap-2 mt-7 bg-teal-600 hover:bg-teal-700 text-white text-sm font-black px-8 py-3.5 rounded-2xl transition-colors shadow-lg shadow-teal-600/30">
              <ShoppingBag size={17} />
              رفتن به فروشگاه
            </Link>
          </div>
        ) : (
          <>
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6 items-start">
            {/* ════════ ستون اقلام سبد ════════ */}
            <div className="space-y-6 min-w-0">
              {/* لیست اقلام */}
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h2 className="font-black text-gray-700 text-sm flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-teal-50 flex items-center justify-center"><ShoppingCart size={16} className="text-teal-600" /></span>
                    اقلام سبد <span className="text-teal-600">({totalQty.toLocaleString('fa-IR')})</span>
                  </h2>
                  <Link href="/products" className="text-[11px] font-bold text-teal-700 hover:text-teal-800 flex items-center gap-1 transition-colors">افزودن کالای دیگر <ChevronLeft size={13} /></Link>
                </div>

                {items.map((item) => {
                  const lineTotal = item.price * item.quantity;
                  return (
                    <div key={item.id} className="group relative bg-white rounded-3xl border border-gray-100 hover:border-teal-200 shadow-sm hover:shadow-[0_18px_45px_rgba(13,148,136,0.12)] transition-all p-3 sm:p-4 flex items-center gap-3 sm:gap-4">
                      <Link href={`/products/${item.slug ?? item.id}`} className="shrink-0 relative">
                        <img src={item.image} alt={item.name} className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover border border-gray-100 group-hover:scale-[1.03] transition-transform" loading="lazy" />
                      </Link>
                      <div className="flex-1 min-w-0">
                        {item.categorySlug && <p className="text-[9px] font-bold text-teal-600/70 mb-0.5">{item.brand ?? item.categorySlug}</p>}
                        <Link href={`/products/${item.slug ?? item.id}`} className="font-bold text-[12px] sm:text-sm text-gray-800 leading-6 line-clamp-2 hover:text-teal-700 transition-colors">
                          {item.name}
                        </Link>
                        <p className="text-teal-700 font-black text-[12px] sm:text-sm mt-1.5">
                          {formatPrice(item.price)} <span className="text-[9px] font-semibold text-teal-600/60">تومان</span>
                          {item.quantity > 1 && <span className="text-[9px] font-semibold text-gray-400"> × {item.quantity.toLocaleString('fa-IR')}</span>}
                        </p>
                        <p className="text-[9px] sm:text-[10px] font-bold text-gray-400 mt-0.5">جمع این قلم: {formatPrice(lineTotal)} تومان</p>
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden bg-gray-50" dir="ltr">
                          <button onClick={() => setCartQty(item.id, item.quantity + 1)} aria-label="افزایش تعداد" className="w-8 h-8 flex items-center justify-center hover:bg-teal-50 text-gray-600 hover:text-teal-700 transition-colors"><Plus size={14} strokeWidth={3} /></button>
                          <span className="w-9 h-8 flex items-center justify-center text-xs font-black tabular-nums">{item.quantity.toLocaleString('fa-IR')}</span>
                          <button onClick={() => setCartQty(item.id, item.quantity - 1)} aria-label="کاهش تعداد" className="w-8 h-8 flex items-center justify-center hover:bg-teal-50 text-gray-600 hover:text-teal-700 transition-colors"><Minus size={14} strokeWidth={3} /></button>
                        </div>
                        <button onClick={() => removeFromCart(item.id)} aria-label="حذف از سبد" className="p-2 rounded-xl text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors">
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ════════ خلاصه سفارش + تخفیف + ثبت ════════ */}
            <aside className="bg-white rounded-[1.75rem] border border-teal-100 shadow-[0_20px_50px_rgba(9,66,58,0.10)] p-5 sm:p-6 h-fit lg:sticky lg:top-24">
              <h2 className="font-black text-gray-800 flex items-center gap-2 text-base">
                <span className="w-8 h-8 rounded-xl bg-teal-600 flex items-center justify-center"><Tag size={16} className="text-white" /></span>
                خلاصهٔ سفارش و پرداخت
              </h2>

              <div className="space-y-2.5 text-[12px] text-gray-600 mt-4">
                <div className="flex justify-between"><span>جمع اقلام ({totalQty.toLocaleString('fa-IR')} قلم)</span><span className="font-bold text-gray-800">{formatPrice(total)} تومان</span></div>
                <div className="flex justify-between"><span>حمل و ارسال ({SHIPPING_FA[shippingMethod]})</span><span className={freeShipping ? 'text-emerald-600 font-black' : 'text-gray-500 font-bold'}>{freeShipping ? 'رایگان ✓' : `${formatPrice(shippingCost)} تومان`}</span></div>
                {appliedDiscount && (
                  <div className="flex justify-between text-emerald-700"><span className="flex items-center gap-1"><TicketPercent size={14} /> تخفیف ({appliedDiscount.code})</span><span className="font-black">− {formatPrice(discountAmount)} تومان</span></div>
                )}
              </div>

              {/* ─── بخش کد تخفیف ─── */}
              <div className="mt-4 rounded-2xl border-2 border-dashed border-teal-200 bg-teal-50/40 p-3">
                <p className="text-[10px] font-black text-teal-800 flex items-center gap-1.5 mb-2">
                  <TicketPercent size={13} />
                  بخش کد تخفیف
                </p>
                {appliedDiscount ? (
                  <div className="flex items-center justify-between gap-2 bg-emerald-600 text-white rounded-xl px-3 py-2.5 shadow">
                    <span className="flex items-center gap-2 min-w-0">
                      <BadgeCheck size={17} className="text-yellow-300 shrink-0" />
                      <span className="min-w-0">
                        <span className="block text-xs font-black tracking-widest" dir="ltr">{appliedDiscount.code}</span>
                        <span className="block text-[9px] text-emerald-100 truncate">{appliedDiscount.description || 'کد تخفیف اعمال شد'}</span>
                      </span>
                    </span>
                    <button onClick={removeDiscount} aria-label="حذف کد تخفیف" className="p-1.5 rounded-lg hover:bg-white/15 transition-colors shrink-0"><X size={16} /></button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-stretch gap-2" dir="ltr">
                      <input
                        value={discountInput}
                        onChange={(e) => { setDiscountInput(e.target.value.toUpperCase()); setDiscountError(null); }}
                        onKeyDown={(e) => { if (e.key === 'Enter') applyDiscount(); }}
                        placeholder="NOTAF10"
                        aria-label="کد تخفیف"
                        className="flex-1 min-w-0 border border-teal-200 rounded-xl px-3 py-2.5 text-sm font-black tracking-[0.2em] text-center text-teal-800 placeholder:text-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white uppercase"
                      />
                      <button onClick={applyDiscount} disabled={discountBusy} className="bg-teal-700 hover:bg-teal-800 disabled:opacity-50 text-white text-xs font-black px-4 rounded-xl transition-colors flex items-center gap-1.5" dir="rtl">
                        {discountBusy ? <Loader2 size={14} className="animate-spin" /> : <TicketPercent size={14} />}
                        اعمال
                      </button>
                    </div>
                    {discountError && <p className="mt-2 text-[10px] font-bold text-red-600">{discountError}</p>}
                    <p className="mt-2 text-[9px] text-teal-700/70">کدهای تخفیف نوتیف را از کمپین‌ها و شبکه‌های اجتماعی ما دریافت کنید.</p>
                  </>
                )}
              </div>

              <div className="border-t border-dashed border-gray-200 my-4 pt-4 flex justify-between items-baseline">
                <span className="font-black text-gray-800 text-sm">مبلغ قابل پرداخت</span>
                <span className="text-2xl font-black text-teal-800">{formatPrice(effectiveTotal)} <span className="text-[10px] font-semibold text-teal-600/60">تومان</span></span>
              </div>
              {!freeShipping && (
                <p className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mb-4 flex items-center gap-1.5">
                  <Gift size={13} className="shrink-0" />
                  {formatPrice(Math.max(0, freeShipMin - payableBeforeShipping))} تومان دیگر تا «ارسال رایگان» فاصله دارید!
                </p>
              )}

              {/* ═══ اطلاعات تحویل گیرنده ═══ */}
              <div className="space-y-2 pt-1">
                <p className="text-[10px] font-black text-gray-500 flex items-center gap-1.5"><PackageOpen size={12} className="text-teal-600" /> اطلاعات تحویل گیرنده</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="نام و نام خانوادگی گیرنده *" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-gray-50" />
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="numeric" placeholder="شمارهٔ موبایل *" dir="ltr" className="w-full border border-gray-200 rounded-xl px-4 py-3 text-xs text-left focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-gray-50 tabular-nums" />
                </div>
                <textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder={shippingMethod === 'post' || shippingMethod === 'tipax' ? 'آدرس کامل پستی (استان، شهر، خیابان، پلاک) *' : 'آدرس ارسال در رشت *'} rows={2} className="w-full border border-gray-200 rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-gray-50" />
                <div className="relative">
                  <Hash size={13} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <input
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    inputMode="numeric"
                    dir="ltr"
                    placeholder={shippingMethod === 'post' || shippingMethod === 'tipax' ? 'کد پستی ۱۰ رقمی *' : 'کد پستی (۱۰ رقم — در صورت وجود)'}
                    className="w-full border border-gray-200 rounded-xl py-3 pl-4 pr-10 text-xs text-left focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-gray-50 tracking-[0.25em] tabular-nums"
                  />
                </div>
              </div>

              {/* ═══ انتخاب روش ارسال ═══ */}
              <div className="space-y-2 pt-1">
                <p className="text-[10px] font-black text-gray-500 flex items-center gap-1.5"><Truck size={12} className="text-teal-600" /> انتخاب روش ارسال</p>
                {courierEnabled && (
                  <button type="button" onClick={() => setShippingMethod('courier')} aria-pressed={shippingMethod === 'courier'}
                    className={`w-full flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 text-right transition-all ${shippingMethod === 'courier' ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/25' : 'border-gray-100 bg-gray-50 hover:border-teal-200'}`}>
                    <span className="w-9 h-9 rounded-xl bg-white flex items-center justify-center border border-gray-100 shrink-0"><Bike size={17} className="text-teal-700" /></span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[11px] font-black text-gray-800">پیک در رشت</span>
                      <span className="block text-[9px] text-gray-400 font-bold mt-0.5">ارسال سریع در همان روز / روز کاری بعد</span>
                    </span>
                    <span className="text-[10px] font-black text-teal-700 shrink-0">{freeShipping ? 'رایگان' : `${formatPrice(defaultShipCost)} ت`}</span>
                    <span className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${shippingMethod === 'courier' ? 'border-teal-600' : 'border-gray-300'}`}>{shippingMethod === 'courier' && <span className="w-2 h-2 rounded-full bg-teal-600" />}</span>
                  </button>
                )}
                {postEnabled && (
                  <button type="button" onClick={() => setShippingMethod('post')} aria-pressed={shippingMethod === 'post'}
                    className={`w-full flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 text-right transition-all ${shippingMethod === 'post' ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/25' : 'border-gray-100 bg-gray-50 hover:border-teal-200'}`}>
                    <span className="w-9 h-9 rounded-xl bg-white flex items-center justify-center border border-gray-100 shrink-0"><PackageOpen size={17} className="text-teal-700" /></span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[11px] font-black text-gray-800">پست سراسری</span>
                      <span className="block text-[9px] text-gray-400 font-bold mt-0.5">همهٔ شهرهای ایران — کد پستی لازم است</span>
                    </span>
                    <span className="text-[10px] font-black text-teal-700 shrink-0">{freeShipping ? 'رایگان' : `${formatPrice(defaultShipCost)} ت`}</span>
                    <span className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${shippingMethod === 'post' ? 'border-teal-600' : 'border-gray-300'}`}>{shippingMethod === 'post' && <span className="w-2 h-2 rounded-full bg-teal-600" />}</span>
                  </button>
                )}
                {tipaxEnabled && (
                  <button type="button" onClick={() => setShippingMethod('tipax')} aria-pressed={shippingMethod === 'tipax'}
                    className={`w-full flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 text-right transition-all ${shippingMethod === 'tipax' ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/25' : 'border-gray-100 bg-gray-50 hover:border-teal-200'}`}>
                    <span className="w-9 h-9 rounded-xl bg-white flex items-center justify-center border border-gray-100 shrink-0"><Truck size={17} className="text-teal-700" /></span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[11px] font-black text-gray-800">تیپاکس</span>
                      <span className="block text-[9px] text-gray-400 font-bold mt-0.5">سراسر ایران با تیپاکس — کد پستی لازم است</span>
                    </span>
                    <span className="text-[10px] font-black text-teal-700 shrink-0">{freeShipping ? 'رایگان' : `${formatPrice(defaultShipCost)} ت`}</span>
                    <span className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${shippingMethod === 'tipax' ? 'border-teal-600' : 'border-gray-300'}`}>{shippingMethod === 'tipax' && <span className="w-2 h-2 rounded-full bg-teal-600" />}</span>
                  </button>
                )}
                {!courierEnabled && !postEnabled && !tipaxEnabled && (
                  <p className="text-[10px] font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5">ارسال موقتاً غیرفعال است؛ لطفاً با فروشگاه تماس بگیرید.</p>
                )}
              </div>

              {/* ═══ انتخاب روش پرداخت ═══ */}
              <div className="space-y-2 pt-1">
                <p className="text-[10px] font-black text-gray-500 flex items-center gap-1.5"><Landmark size={12} className="text-teal-600" /> انتخاب روش پرداخت</p>
                {onlineEnabled && (
                  <button type="button" onClick={() => setPaymentMethod('online')} aria-pressed={paymentMethod === 'online'}
                    className={`w-full flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 text-right transition-all ${paymentMethod === 'online' ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/25' : 'border-gray-100 bg-gray-50 hover:border-teal-200'}`}>
                    <span className="w-9 h-9 rounded-xl bg-white flex items-center justify-center border border-gray-100 shrink-0"><Landmark size={17} className="text-teal-700" /></span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[11px] font-black text-gray-800">درگاه پرداخت بانکی</span>
                      <span className="block text-[9px] text-gray-400 font-bold mt-0.5">پرداخت امن اینترنتی از طریق درگاه سپ (بانک سامان)</span>
                    </span>
                    <span className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${paymentMethod === 'online' ? 'border-teal-600' : 'border-gray-300'}`}>{paymentMethod === 'online' && <span className="w-2 h-2 rounded-full bg-teal-600" />}</span>
                  </button>
                )}
                {torobpayEnabled && (
                  <button type="button" onClick={() => setPaymentMethod('torobpay')} aria-pressed={paymentMethod === 'torobpay'}
                    className={`w-full flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 text-right transition-all ${paymentMethod === 'torobpay' ? 'border-yellow-400 bg-yellow-50/70 ring-2 ring-yellow-400/40' : 'border-gray-100 bg-gray-50 hover:border-yellow-200'}`}>
                    <span className="w-9 h-9 rounded-xl bg-yellow-400 flex items-center justify-center shrink-0"><HandCoins size={17} className="text-yellow-900" /></span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[11px] font-black text-gray-800">ترب پی — خرید اقساطی</span>
                      <span className="block text-[9px] text-gray-400 font-bold mt-0.5">پرداخت اقساطی با اعتبار ترب پی — هماهنگی پس از ثبت سفارش</span>
                    </span>
                    <span className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${paymentMethod === 'torobpay' ? 'border-yellow-500' : 'border-gray-300'}`}>{paymentMethod === 'torobpay' && <span className="w-2 h-2 rounded-full bg-yellow-500" />}</span>
                  </button>
                )}
                {cardEnabled && (
                  <button type="button" onClick={() => setPaymentMethod('card')} aria-pressed={paymentMethod === 'card'}
                    className={`w-full flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 text-right transition-all ${paymentMethod === 'card' ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/25' : 'border-gray-100 bg-gray-50 hover:border-teal-200'}`}>
                    <span className="w-9 h-9 rounded-xl bg-white flex items-center justify-center border border-gray-100 shrink-0"><CreditCard size={17} className="text-teal-700" /></span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[11px] font-black text-gray-800">کارت به کارت</span>
                      <span className="block text-[9px] text-gray-400 font-bold mt-0.5">واریز به کارت فروشگاه؛ ارسال پس از تأیید واریز</span>
                    </span>
                    <span className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${paymentMethod === 'card' ? 'border-teal-600' : 'border-gray-300'}`}>{paymentMethod === 'card' && <span className="w-2 h-2 rounded-full bg-teal-600" />}</span>
                  </button>
                )}
                {cardEnabled && paymentMethod === 'card' && shop?.card_number && (
                  <div className="rounded-2xl border border-teal-100 bg-teal-50/50 px-3 py-2.5 text-[10px] leading-6 text-teal-900">
                    <p className="font-black text-[9px] text-teal-700 mb-1">اطلاعات کارت فروشگاه{shop.card_bank ? ` — ${shop.card_bank}` : ''}</p>
                    <div className="flex items-center justify-between gap-2">
                      <span dir="ltr" className="font-mono font-bold text-[12px] text-gray-800 tracking-[0.12em] tabular-nums">{shop.card_number}</span>
                      <button onClick={copyCardNumber} aria-label="کپی شمارهٔ کارت" className="shrink-0 p-1.5 rounded-lg hover:bg-teal-100 text-teal-700 transition-colors">
                        {copiedCard ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                      </button>
                    </div>
                    {shop.card_holder && <p className="font-bold text-gray-600 mt-0.5">به نام: {shop.card_holder}</p>}
                    {shop.card_instructions && <p className="text-gray-500 mt-1">{shop.card_instructions}</p>}
                  </div>
                )}
                {codEnabled && (
                  <button type="button" onClick={() => setPaymentMethod('cod')} aria-pressed={paymentMethod === 'cod'}
                    className={`w-full flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2.5 text-right transition-all ${paymentMethod === 'cod' ? 'border-teal-500 bg-teal-50/70 ring-2 ring-teal-500/25' : 'border-gray-100 bg-gray-50 hover:border-teal-200'}`}>
                    <span className="w-9 h-9 rounded-xl bg-white flex items-center justify-center border border-gray-100 shrink-0"><Banknote size={17} className="text-teal-700" /></span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-[11px] font-black text-gray-800">پرداخت در محل</span>
                      <span className="block text-[9px] text-gray-400 font-bold mt-0.5">پرداخت نقدی هنگام تحویل — فقط محدودهٔ رشت</span>
                    </span>
                    <span className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${paymentMethod === 'cod' ? 'border-teal-600' : 'border-gray-300'}`}>{paymentMethod === 'cod' && <span className="w-2 h-2 rounded-full bg-teal-600" />}</span>
                  </button>
                )}
                {!onlineEnabled && !torobpayEnabled && !cardEnabled && !codEnabled && (
                  <p className="text-[10px] font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5">هیچ روش پرداختی فعال نیست؛ لطفاً با فروشگاه تماس بگیرید.</p>
                )}
              </div>
              {error && <p className="mt-3 text-[11px] font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-2.5">{error}</p>}
              <button onClick={submitOrder} disabled={busy} className="mt-4 w-full h-13 py-4 bg-gradient-to-l from-teal-700 via-teal-600 to-emerald-600 hover:from-teal-800 hover:to-emerald-700 disabled:opacity-50 text-white font-black text-sm rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-teal-600/30 active:scale-[0.98]">
                {busy ? <Loader2 size={17} className="animate-spin" /> : <BadgeCheck size={17} />}
                ثبت نهایی سفارش
              </button>
              <p className="text-[9px] text-gray-400 text-center mt-2.5 leading-5">با ثبت سفارش، شرایط استفاده از خدمات نوتیف را می‌پذیرید.<br />پس از ثبت، جزئیات سفارش به پشتیبانی ارسال می‌شود و کارشناسان ما برای هماهنگی ارسال و پرداخت تماس می‌گیرند.</p>
            </aside>
          </div>

          {/* ═══ پیشنهادهای تکمیلی — انتهای صفحهٔ پرداخت ═══ */}
          {(similarProducts.length > 0 || relatedProducts.length > 0) && (
            <section className="mt-10" aria-label="پیشنهادهای تکمیلی">
              <div className="flex items-center gap-2.5 px-1 mb-1">
                <span className="w-9 h-9 rounded-xl bg-yellow-400 flex items-center justify-center shrink-0"><Sparkles size={17} className="text-teal-950" /></span>
                <div>
                  <h2 className="font-black text-gray-800 text-sm sm:text-base">پیشنهادهای تکمیلی برای سبد شما</h2>
                  <p className="text-[9px] sm:text-[10px] text-gray-400 font-bold mt-0.5">این محصولات کنار خرید شما عالی می‌شوند — با «افزودن سریع» همان‌جا به سبد اضافه کنید</p>
                </div>
              </div>
              {similarProducts.length > 0 && (
                <ProductCarousel
                  title="محصولات مشابه"
                  products={similarProducts}
                  bgColor="bg-gradient-to-br from-teal-50 via-white to-emerald-50 border border-teal-100"
                />
              )}
              {relatedProducts.length > 0 && (
                <ProductCarousel
                  title="محصولات پیشنهادی"
                  products={relatedProducts}
                  bgColor="bg-gradient-to-br from-amber-50 via-white to-yellow-50 border border-amber-100"
                />
              )}
            </section>
          )}
          </>
        )}
      </div>
    </>
  );
}
