"use client";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Save, Store, Globe, Truck, CreditCard, Bell, Palette, MapPin, Image as ImageIcon, Info, Loader2, Percent, Timer, Trash2, Eye, EyeOff, Landmark, Wallet, Bot } from 'lucide-react';
import { api, uploadImage, uploadLogo } from '@/lib/api';
import { isoToShamsiDateTime } from '@/lib/jalali';
import ShamsiDatePicker from '@/components/ShamsiDatePicker';

type Tab = 'general' | 'seo' | 'social' | 'shipping' | 'payment' | 'contact' | 'about' | 'discount' | 'notiftime' | 'notifications' | 'appearance' | 'notifbot';

const I = ({ value, onChange, placeholder, dir, type = 'text' }: any) => (
  <input type={type} value={value} onChange={(e: any) => onChange(e.target.value)} placeholder={placeholder} dir={dir}
    className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
);

const Toggle = ({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) => (
  <label className="flex items-center gap-3 cursor-pointer select-none py-2">
    <div className={`w-11 h-6 rounded-full relative transition-colors ${value ? 'bg-teal-500' : 'bg-gray-200'}`} onClick={() => onChange(!value)}>
      <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${value ? 'right-0.5' : 'left-0.5'}`} />
    </div>
    <span className="text-sm font-bold text-gray-700">{label}</span>
  </label>
);

const ImageUploader = ({ image, target, hint, uploading, onPick, onClear }: { image: string; target: 'contact' | 'about' | 'logo'; hint: string; uploading: 'contact' | 'about' | 'logo' | null; onPick: (t: 'contact' | 'about' | 'logo') => void; onClear: (t: 'contact' | 'about' | 'logo') => void }) => (
  <div>
    <label className="block text-sm font-bold text-gray-700 mb-1.5">{target === 'logo' ? 'فایل لوگو' : 'تصویر بنر'}</label>
    <div
      onClick={() => onPick(target)}
      className={`relative border-2 border-dashed border-gray-200 rounded-2xl overflow-hidden cursor-pointer hover:border-teal-400 transition-colors bg-gray-50/50 ${target === 'logo' ? 'h-28' : 'h-40'} flex items-center justify-center`}
    >
      {image ? (
        <>
          <img src={image} alt={target === 'logo' ? 'لوگوی سایت' : 'پیش‌نمایش بنر'} className={`w-full h-full ${target === 'logo' ? 'object-contain p-3' : 'object-cover'}`} />
          <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center text-white text-sm font-bold">تغییر تصویر</div>
        </>
      ) : (
        <div className="text-center text-gray-400">
          {uploading === target ? <Loader2 size={26} className="animate-spin mx-auto mb-2" /> : <ImageIcon size={26} className="mx-auto mb-2" />}
          <p className="text-sm font-bold">برای آپلود کلیک کنید</p>
          <p className="text-[11px] mt-1">JPG, PNG, WebP — {hint}</p>
        </div>
      )}
    </div>
    {image && (
      <button onClick={() => onClear(target)}
        className="mt-2 text-xs font-bold text-red-500 hover:text-red-600">حذف تصویر</button>
    )}
  </div>
);

export default function SettingsPage() {
  const [tab, setTab] = useState<Tab>('general');
  const [saved, setSaved] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<'contact' | 'about' | 'logo' | null>(null);

  // General
  const [shopName, setShopName] = useState('فروشگاه نوتیف');
  const [shopDesc, setShopDesc] = useState('فروشگاه تخصصی موبایل و لوازم جانبی');
  const [phone, setPhone] = useState('0902748429');
  const [email, setEmail] = useState('info@notif-shop.ir');
  const [address, setAddress] = useState('رشت، حمیدیان، خیابان جمهوری، نبش کوچه ایثار، پلاک ۲۳');

  // SEO
  const [seoTitle, setSeoTitle] = useState('نوتیف | فروشگاه تخصصی موبایل و لوازم جانبی در رشت');
  const [seoDesc, setSeoDesc] = useState('خرید گوشی موبایل، هندزفری، قاب و لوازم جانبی اورجینال با ضمانت اصالت');
  const [seoKeywords, setSeoKeywords] = useState('نوتیف, فروشگاه موبایل, لوازم جانبی, رشت');
  const [googleAnalytics, setGoogleAnalytics] = useState('');
  const [googleTagManager, setGoogleTagManager] = useState('');
  const [siteNoIndex, setSiteNoIndex] = useState(false);

  // Social
  const [instagram, setInstagram] = useState('');
  const [telegram, setTelegram] = useState('');
  const [whatsapp, setWhatsapp] = useState('');

  // Shipping
  const [freeShipMin, setFreeShipMin] = useState('2000000');
  const [defaultShipCost, setDefaultShipCost] = useState('50000');
  const [localDelivery, setLocalDelivery] = useState(true);
  const [nationalShip, setNationalShip] = useState(true);

  // تیپاکس (ای‌تیپاکس) — اعتبارنامه و اطلاعات مبدأ/بسته
  const [tipaxEnabled, setTipaxEnabled] = useState(false);
  const [tipaxEnvironment, setTipaxEnvironment] = useState<'test' | 'live'>('test');
  const [tipaxUsername, setTipaxUsername] = useState('');
  const [tipaxApiKey, setTipaxApiKey] = useState('');
  const [tipaxPassword, setTipaxPassword] = useState('');
  const [tipaxOriginCityId, setTipaxOriginCityId] = useState('');
  const [tipaxOriginAddress, setTipaxOriginAddress] = useState('');
  const [tipaxOriginPostalCode, setTipaxOriginPostalCode] = useState('');
  const [tipaxSenderName, setTipaxSenderName] = useState('');
  const [tipaxSenderMobile, setTipaxSenderMobile] = useState('');
  const [tipaxWeight, setTipaxWeight] = useState('1');
  const [tipaxLength, setTipaxLength] = useState('30');
  const [tipaxWidth, setTipaxWidth] = useState('20');
  const [tipaxHeight, setTipaxHeight] = useState('10');
  const [tipaxPackType, setTipaxPackType] = useState('20');
  const [tipaxPaymentType, setTipaxPaymentType] = useState('10');
  const [tipaxPickupType, setTipaxPickupType] = useState('10');
  const [tipaxDistributionType, setTipaxDistributionType] = useState('10');
  const [tipaxServiceId, setTipaxServiceId] = useState('1');
  const [tipaxTesting, setTipaxTesting] = useState(false);
  const [tipaxTestResult, setTipaxTestResult] = useState<string | null>(null);

  // Payment (persisted to backend)
  const [onlinePayment, setOnlinePayment] = useState(true);
  const [codPayment, setCodPayment] = useState(true);
  const [cardPayment, setCardPayment] = useState(true);

  // کارت به کارت (نمایش به مشتری در سبد خرید)
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardBank, setCardBank] = useState('');
  const [cardSheba, setCardSheba] = useState('');
  const [cardInstructions, setCardInstructions] = useState('');

  // درگاه سپ (بانک سامان) — اعتبارنامهٔ ادمین
  const [sepTerminalId, setSepTerminalId] = useState('');
  const [sepEnvironment, setSepEnvironment] = useState<'test' | 'live'>('test');

  // ترب‌پی (پرداخت اعتباری ۴ قسطه) — توکن محرمانه
  const [torobpayEnabled, setTorobpayEnabled] = useState(false);
  const [torobpayToken, setTorobpayToken] = useState('');
  const [torobpaySheba, setTorobpaySheba] = useState('');
  const [showToken, setShowToken] = useState(false);

  // Contact (persisted to backend)
  const [contactPhone, setContactPhone] = useState('0902748429');
  const [contactEmail, setContactEmail] = useState('');
  const [contactAddress, setContactAddress] = useState('رشت، حمیدیان، خیابان جمهوری، نبش کوچه ایثار، پلاک ۲۳');
  const [contactHours, setContactHours] = useState('شنبه تا چهارشنبه: ۹:۰۰ — ۲۱:۰۰\nپنجشنبه: ۹:۰۰ — ۱۸:۰۰\nجمعه: تعطیل');
  const [contactImage, setContactImage] = useState('');
  const [contactMapLink, setContactMapLink] = useState('');

  // About (persisted to backend)
  const [aboutImage, setAboutImage] = useState('');
  const [aboutTitle, setAboutTitle] = useState('');
  const [aboutSubtitle, setAboutSubtitle] = useState('');

  // SMS / sms.ir (persisted to backend)
  const [smsDriver, setSmsDriver] = useState<'console' | 'smsir'>('console');
  const [smsirApiKey, setSmsirApiKey] = useState('');
  const [smsirLineNumber, setSmsirLineNumber] = useState('');
  const [smsirTemplateId, setSmsirTemplateId] = useState('');

  // تخفیف کلی (persisted)
  const [gdEnabled, setGdEnabled] = useState(false);
  const [gdPercent, setGdPercent] = useState('');
  const [gdStart, setGdStart] = useState(''); // شمسی 1404/09/15
  const [gdEnd, setGdEnd] = useState('');

  // نوتیف تایم (persisted)
  const [ntEnabled, setNtEnabled] = useState(false);
  const [ntTitle, setNtTitle] = useState('نوتیف تایم');
  const [ntEnd, setNtEnd] = useState(''); // شمسی «1404/09/15 23:59»

  // لوگوی سایت (persisted)
  const [siteLogo, setSiteLogo] = useState('');


  const fileRef = useRef<HTMLInputElement>(null);
  const uploadTarget = useRef<'contact' | 'about' | 'logo'>('contact');

  useEffect(() => {
    let cancelled = false;
    api.getAdminSettings()
      .then((s) => {
        if (cancelled) return;
        if (s.contact_phone != null) setContactPhone(String(s.contact_phone));
        if (s.contact_email != null) setContactEmail(String(s.contact_email));
        if (s.contact_address != null && s.contact_address !== '') setContactAddress(String(s.contact_address));
        if (s.contact_hours != null && s.contact_hours !== '') setContactHours(String(s.contact_hours));
        if (s.contact_image != null) setContactImage(String(s.contact_image));
        if (s.contact_map_link != null) setContactMapLink(String(s.contact_map_link));
        if (s.about_banner_image != null) setAboutImage(String(s.about_banner_image));
        if (s.about_banner_title != null) setAboutTitle(String(s.about_banner_title));
        if (s.about_banner_subtitle != null) setAboutSubtitle(String(s.about_banner_subtitle));
        if (s.sms_driver === 'smsir' || s.sms_driver === 'console') setSmsDriver(s.sms_driver);
        if (s.smsir_api_key != null) setSmsirApiKey(String(s.smsir_api_key));
        if (s.smsir_line_number != null) setSmsirLineNumber(String(s.smsir_line_number));
        if (s.smsir_template_id != null) setSmsirTemplateId(String(s.smsir_template_id));
        if (typeof s.online_payment_enabled === 'boolean') setOnlinePayment(s.online_payment_enabled);
        if (typeof s.cod_payment_enabled === 'boolean') setCodPayment(s.cod_payment_enabled);
        if (typeof s.card_payment_enabled === 'boolean') setCardPayment(s.card_payment_enabled);
        if (s.card_number != null) setCardNumber(String(s.card_number));
        if (s.card_holder != null) setCardHolder(String(s.card_holder));
        if (s.card_bank != null) setCardBank(String(s.card_bank));
        if (s.card_sheba != null) setCardSheba(String(s.card_sheba));
        if (s.card_instructions != null) setCardInstructions(String(s.card_instructions));
        if (s.sep_terminal_id != null) setSepTerminalId(String(s.sep_terminal_id));
        if (s.sep_environment === 'test' || s.sep_environment === 'live') setSepEnvironment(s.sep_environment);
        if (typeof s.torobpay_enabled === 'boolean') setTorobpayEnabled(s.torobpay_enabled);
        if (s.torobpay_token != null) setTorobpayToken(String(s.torobpay_token));
        if (s.torobpay_sheba != null) setTorobpaySheba(String(s.torobpay_sheba));
        if (typeof s.global_discount_enabled === 'boolean') setGdEnabled(s.global_discount_enabled);
        if (s.global_discount_percent != null) setGdPercent(String(s.global_discount_percent));
        if (s.global_discount_start != null) setGdStart(String(s.global_discount_start));
        if (s.global_discount_end != null) setGdEnd(String(s.global_discount_end));
        if (typeof s.notif_time_enabled === 'boolean') setNtEnabled(s.notif_time_enabled);
        if (s.notif_time_title) setNtTitle(String(s.notif_time_title));
        if (s.notif_time_end != null) setNtEnd(String(s.notif_time_end));
        if (s.site_logo != null) setSiteLogo(String(s.site_logo));
        if (s.shop_name != null) setShopName(String(s.shop_name));
        if (s.shop_desc != null) setShopDesc(String(s.shop_desc));
        if (s.shop_phone != null) setPhone(String(s.shop_phone));
        if (s.shop_email != null) setEmail(String(s.shop_email));
        if (s.shop_address != null) setAddress(String(s.shop_address));
        if (s.seo_title != null) setSeoTitle(String(s.seo_title));
        if (s.seo_description != null) setSeoDesc(String(s.seo_description));
        if (s.seo_keywords != null) setSeoKeywords(String(s.seo_keywords));
        if (s.google_analytics_id != null) setGoogleAnalytics(String(s.google_analytics_id));
        if (s.google_tag_manager_id != null) setGoogleTagManager(String(s.google_tag_manager_id));
        if (typeof s.site_noindex === 'boolean') setSiteNoIndex(s.site_noindex);
        if (s.social_instagram != null) setInstagram(String(s.social_instagram));
        if (s.social_telegram != null) setTelegram(String(s.social_telegram));
        if (s.social_whatsapp != null) setWhatsapp(String(s.social_whatsapp));
        if (s.free_shipping_min != null && s.free_shipping_min !== '') setFreeShipMin(String(s.free_shipping_min));
        if (s.default_shipping_cost != null && s.default_shipping_cost !== '') setDefaultShipCost(String(s.default_shipping_cost));
        if (typeof s.local_delivery_enabled === 'boolean') setLocalDelivery(s.local_delivery_enabled);
        if (typeof s.national_shipping_enabled === 'boolean') setNationalShip(s.national_shipping_enabled);
        if (typeof s.tipax_enabled === 'boolean') setTipaxEnabled(s.tipax_enabled);
        if (s.tipax_environment === 'test' || s.tipax_environment === 'live') setTipaxEnvironment(s.tipax_environment);
        if (s.tipax_username != null) setTipaxUsername(String(s.tipax_username));
        if (s.tipax_api_key != null) setTipaxApiKey(String(s.tipax_api_key));
        if (s.tipax_password != null) setTipaxPassword(String(s.tipax_password));
        if (s.tipax_origin_city_id != null) setTipaxOriginCityId(String(s.tipax_origin_city_id));
        if (s.tipax_origin_address != null) setTipaxOriginAddress(String(s.tipax_origin_address));
        if (s.tipax_origin_postal_code != null) setTipaxOriginPostalCode(String(s.tipax_origin_postal_code));
        if (s.tipax_sender_name != null) setTipaxSenderName(String(s.tipax_sender_name));
        if (s.tipax_sender_mobile != null) setTipaxSenderMobile(String(s.tipax_sender_mobile));
        if (s.tipax_weight != null) setTipaxWeight(String(s.tipax_weight));
        if (s.tipax_length != null) setTipaxLength(String(s.tipax_length));
        if (s.tipax_width != null) setTipaxWidth(String(s.tipax_width));
        if (s.tipax_height != null) setTipaxHeight(String(s.tipax_height));
        if (s.tipax_pack_type != null) setTipaxPackType(String(s.tipax_pack_type));
        if (s.tipax_payment_type != null) setTipaxPaymentType(String(s.tipax_payment_type));
        if (s.tipax_pickup_type != null) setTipaxPickupType(String(s.tipax_pickup_type));
        if (s.tipax_distribution_type != null) setTipaxDistributionType(String(s.tipax_distribution_type));
        if (s.tipax_service_id != null) setTipaxServiceId(String(s.tipax_service_id));
      })
      .catch(() => setLoadError('بارگذاری تنظیمات از سرور ممکن نشد؛ مقادیر پیش‌فرض نمایش داده می‌شود.'));
    return () => { cancelled = true; };
  }, []);

  const pickImage = (target: 'contact' | 'about' | 'logo') => {
    uploadTarget.current = target;
    fileRef.current?.click();
  };

  const clearImage = (target: 'contact' | 'about' | 'logo') => {
    if (target === 'contact') setContactImage('');
    else if (target === 'about') setAboutImage('');
    else setSiteLogo('');
  };

  // تست اتصال با آخرین مقادیر ذخیره‌شده در سرور انجام می‌شود (ابتدا «ذخیره» کنید)
  const runTipaxTest = async () => {
    setTipaxTesting(true);
    setTipaxTestResult(null);
    try {
      const res = await api.tipaxTest();
      setTipaxTestResult(
        res.ok
          ? `✅ اتصال برقرار شد${res.credit != null ? ` — اعتبار/موجودی: ${res.credit}` : ''} (محیط: ${res.environment === 'live' ? 'پروداکشن' : 'تست'})`
          : `❌ ${res.error ?? 'خطای نامشخص'}`
      );
    } catch (err) {
      setTipaxTestResult(`❌ ${err instanceof Error ? err.message : 'خطای ارتباط'} — آیا ابتدا «ذخیره» کرده‌اید؟`);
    } finally {
      setTipaxTesting(false);
    }
  };

  const onFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const target = uploadTarget.current;
    setUploading(target);
    try {
      const url = target === 'logo' ? await uploadLogo(f) : await uploadImage(f, 'settings');
      if (target === 'contact') setContactImage(url); else if (target === 'about') setAboutImage(url); else setSiteLogo(url);
    } catch {
      alert(target === 'logo' ? 'آپلود لوگو ناموفق بود' : 'آپلود تصویر ناموفق بود');
    } finally {
      setUploading(null);
    }
  };

  const handleSave = async () => {
    // مقادیر تاریخ‌ها از تقویم شمسی به‌صورت ISO ذخیره می‌شوند
    const gdStartIso = gdStart.trim();
    const gdEndIso = gdEnd.trim();
    const ntEndIso = ntEnd.trim();
    if (gdStartIso && gdEndIso && gdStartIso > gdEndIso) { alert('«از تاریخ» نباید بعد از «تا تاریخ» باشد'); return; }
    const gdPct = Math.max(0, Math.min(100, Number(gdPercent) || 0));
    // کارت به کارت — نرمال‌سازی و اعتبارسنجی
    const normCard = cardNumber.replace(/\D/g, '');
    if (cardPayment && cardNumber.trim() && normCard.length !== 16) {
      alert('شمارهٔ کارت باید ۱۶ رقمی باشد');
      return;
    }
    const normCardSheba = cardSheba.replace(/\s|-/g, '').toUpperCase();
    if (cardSheba.trim() && !/^(IR)?\d{24}$/.test(normCardSheba)) {
      alert('شمارهٔ شبا نامعتبر است (IR + ۲۴ رقم)');
      return;
    }
    const normSheba = torobpaySheba.replace(/\s|-/g, '').toUpperCase();
    if (torobpaySheba.trim() && !/^(IR)?\d{24}$/.test(normSheba)) {
      alert('شمارهٔ شبای تسویهٔ ترب‌پی نامعتبر است (IR + ۲۴ رقم)');
      return;
    }
    if (torobpayEnabled && !torobpayToken.trim()) {
      alert('برای فعال‌سازی ترب‌پی، توکن درگاه را وارد کنید (از پنل ترب ← «درگاه قسطی»)');
      return;
    }
    if (onlinePayment && sepTerminalId.trim() && !/^\d{4,}$/.test(sepTerminalId.trim())) {
      alert('کد ترمینال سپ فقط عدد است (از merchant.sep.ir دریافت می‌کنید)');
      return;
    }
    setSaving(true);
    try {
      await api.saveAdminSettings({
        global_discount_enabled: gdEnabled,
        global_discount_percent: gdPct,
        global_discount_start: gdStartIso,
        global_discount_end: gdEndIso,
        notif_time_enabled: ntEnabled,
        notif_time_title: ntTitle,
        notif_time_end: ntEndIso,
        site_logo: siteLogo,
        contact_phone: contactPhone,
        contact_email: contactEmail,
        contact_address: contactAddress,
        contact_hours: contactHours,
        contact_image: contactImage,
        contact_map_link: contactMapLink,
        about_banner_image: aboutImage,
        about_banner_title: aboutTitle,
        about_banner_subtitle: aboutSubtitle,
        sms_driver: smsDriver,
        smsir_api_key: smsirApiKey,
        smsir_line_number: smsirLineNumber,
        smsir_template_id: smsirTemplateId,
        shop_name: shopName.trim(),
        shop_desc: shopDesc.trim(),
        shop_phone: phone.trim(),
        shop_email: email.trim(),
        shop_address: address.trim(),
        seo_title: seoTitle.trim(),
        seo_description: seoDesc.trim(),
        seo_keywords: seoKeywords.trim(),
        google_analytics_id: googleAnalytics.trim(),
        google_tag_manager_id: googleTagManager.trim(),
        site_noindex: siteNoIndex,
        social_instagram: instagram.trim(),
        social_telegram: telegram.trim(),
        social_whatsapp: whatsapp.trim(),
        free_shipping_min: Math.max(0, Number(freeShipMin) || 0),
        default_shipping_cost: Math.max(0, Number(defaultShipCost) || 0),
        local_delivery_enabled: localDelivery,
        national_shipping_enabled: nationalShip,
        tipax_enabled: tipaxEnabled,
        tipax_environment: tipaxEnvironment,
        tipax_username: tipaxUsername.trim(),
        tipax_api_key: tipaxApiKey.trim(),
        tipax_password: tipaxPassword,
        tipax_origin_city_id: tipaxOriginCityId.trim(),
        tipax_origin_address: tipaxOriginAddress.trim(),
        tipax_origin_postal_code: tipaxOriginPostalCode.replace(/\D/g, ''),
        tipax_sender_name: tipaxSenderName.trim(),
        tipax_sender_mobile: tipaxSenderMobile.replace(/[\s-]/g, ''),
        tipax_weight: Math.max(0.1, Number(tipaxWeight) || 1),
        tipax_length: Math.max(1, Number(tipaxLength) || 30),
        tipax_width: Math.max(1, Number(tipaxWidth) || 20),
        tipax_height: Math.max(1, Number(tipaxHeight) || 10),
        tipax_pack_type: Number(tipaxPackType) || 20,
        tipax_payment_type: Number(tipaxPaymentType) || 10,
        tipax_pickup_type: Number(tipaxPickupType) || 10,
        tipax_distribution_type: Number(tipaxDistributionType) || 10,
        tipax_service_id: Number(tipaxServiceId) || 1,
        online_payment_enabled: onlinePayment,
        cod_payment_enabled: codPayment,
        card_payment_enabled: cardPayment,
        card_number: normCard ? normCard.replace(/(.{4})(?=.)/g, '$1 ') : '',
        card_holder: cardHolder.trim(),
        card_bank: cardBank.trim(),
        card_sheba: normCardSheba ? (normCardSheba.startsWith('IR') ? normCardSheba : `IR${normCardSheba}`) : '',
        card_instructions: cardInstructions.trim(),
        sep_terminal_id: sepTerminalId.trim(),
        sep_environment: sepEnvironment,
        torobpay_enabled: torobpayEnabled,
        torobpay_token: torobpayToken.trim(),
        torobpay_sheba: normSheba ? (normSheba.startsWith('IR') ? normSheba : `IR${normSheba}`) : '',
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      // نمایش دلیل واقعی (کد HTTP + پیام سرور) تا عیب‌یابی محلی ساده باشد
      console.error('settings save failed:', err);
      const detail = err instanceof Error ? err.message : String(err);
      const status = (err as { status?: number } | null)?.status;
      if (status === 401 || status === 403) {
        alert(`ذخیره تنظیمات ناموفق بود — نشست ادمین منقضی/نامعتبر است (${status}). دوباره وارد شوید.`);
      } else if (typeof status === 'number') {
        alert(`ذخیره تنظیمات ناموفق بود — خطای سرور (${status}): ${detail}`);
      } else {
        alert('ذخیره تنظیمات ناموفق بود — ارتباط با سرور برقرار نشد. مطمئن شوید بک‌اند روی پورت ۸۰۰۰ در حال اجراست.');
      }
    } finally {
      setSaving(false);
    }
  };

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: 'general', label: 'عمومی', icon: Store },
    { id: 'seo', label: 'سئو', icon: Globe },
    { id: 'social', label: 'شبکه‌ها', icon: Globe },
    { id: 'shipping', label: 'ارسال', icon: Truck },
    { id: 'payment', label: 'پرداخت', icon: CreditCard },
    { id: 'contact', label: 'تماس با ما', icon: MapPin },
    { id: 'about', label: 'درباره ما', icon: ImageIcon },
    { id: 'discount', label: 'تخفیف کلی', icon: Percent },
    { id: 'notiftime', label: 'نوتیف تایم', icon: Timer },
    { id: 'appearance', label: 'ظاهر', icon: Palette },
    { id: 'notifications', label: 'پیامک / اعلان‌ها', icon: Bell },
    { id: 'notifbot', label: 'نوتیف بات', icon: Bot },
  ];

  const smsReady = smsDriver === 'smsir' && smsirApiKey.trim() && (smsirTemplateId.trim() || smsirLineNumber.trim());

  return (
    <div className="p-5 sm:p-6 max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-black text-gray-800">تنظیمات سایت</h2><p className="text-sm text-gray-400 mt-0.5">تنظیمات عمومی فروشگاه نوتیف</p></div>
        <div className="flex items-center gap-2">
          {saved && <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-2 rounded-xl animate-fade-in-up">✅ ذخیره شد!</span>}
          <button onClick={handleSave} disabled={saving}
            className="bg-gradient-to-r from-teal-600 to-teal-700 text-white font-black py-2.5 px-6 rounded-xl shadow-lg shadow-teal-600/20 flex items-center gap-2 disabled:opacity-60">
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} ذخیره تنظیمات
          </button>
        </div>
      </div>

      {loadError && <p className="text-xs font-bold text-amber-600 bg-amber-50 border border-amber-100 rounded-xl px-4 py-2">{loadError}</p>}

      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onFilePicked} />

      {/* اسکرول افقی تب‌ها وقتی زیاد می‌شوند — با اسکرول‌بار ظریف و محوشدگی لبه‌ها */}
      <div className="relative border-b border-gray-100 pb-1">
        <div dir="rtl" className="flex flex-nowrap gap-2 overflow-x-auto overscroll-x-contain scroll-smooth snap-x snap-mandatory px-1 pb-2 [scrollbar-width:thin] [scrollbar-color:#5eead4_transparent] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-teal-200 [&::-webkit-scrollbar-thumb]:rounded-full">
          {tabs.map(t => { const Icon = t.icon; return (
            <button key={t.id} onClick={() => setTab(t.id)} className={`snap-start flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-black whitespace-nowrap shrink-0 border-2 transition-all ${tab === t.id ? 'bg-teal-600 text-white border-teal-600 shadow-lg shadow-teal-600/25' : 'bg-white text-gray-500 border-gray-100'}`}>
              <Icon size={15} /> {t.label}
            </button>
          ); })}
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-l from-white via-white/70 to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-r from-white via-white/70 to-transparent" />
      </div>

      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-6">
        {tab === 'general' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">🏪 اطلاعات فروشگاه</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">نام فروشگاه</label><I value={shopName} onChange={setShopName} /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">شماره تماس</label><I value={phone} onChange={setPhone} dir="ltr" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">ایمیل فروشگاه</label><I value={email} onChange={setEmail} dir="ltr" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">توضیح کوتاه</label><I value={shopDesc} onChange={setShopDesc} /></div>
          </div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">آدرس فروشگاه</label><textarea value={address} onChange={e => setAddress(e.target.value)} rows={2} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none resize-none" /></div>
        </>)}

        {tab === 'seo' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">🔍 تنظیمات سئو</h3>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">عنوان سایت (Title Tag)</label><I value={seoTitle} onChange={setSeoTitle} /></div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">توضیحات متا</label><textarea value={seoDesc} onChange={e => setSeoDesc(e.target.value)} rows={3} maxLength={160} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-3 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none resize-none" /></div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">کلمات کلیدی</label><I value={seoKeywords} onChange={setSeoKeywords} /></div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-2">
            <Toggle value={siteNoIndex} onChange={setSiteNoIndex} label="کل سایت از موتورهای جستجو پنهان شود (noindex, nofollow)" />
            <p className="text-xs text-amber-800 leading-6">با روشن‌کردن این گزینه: همهٔ صفحات با متای <code dir="ltr">noindex, nofollow</code> سرو می‌شوند، <code dir="ltr">robots.txt</code> به <code dir="ltr">Disallow: /</code> تبدیل می‌شود و نقشهٔ سایت (<code dir="ltr">sitemap.xml</code>) خالی برمی‌گردد؛ گوگل کل سایت را کراول و ایندکس نمی‌کند.</p>
            <p className="text-xs text-amber-800 leading-6">تا قبل از آماده‌شدن سایت برای لانچ روشن بگذارید؛ هنگام لانچ آن را خاموش کنید. اعمال نهایی در صفحات کش‌شده ممکن است تا چند دقیقه طول بکشد.</p>
          </div>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3 pt-4">📊 ابزارهای تحلیل</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Google Analytics ID</label><I value={googleAnalytics} onChange={setGoogleAnalytics} placeholder="G-XXXXXXXXXX" dir="ltr" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Google Tag Manager</label><I value={googleTagManager} onChange={setGoogleTagManager} placeholder="GTM-XXXXXXX" dir="ltr" /></div>
          </div>
        </>)}

        {tab === 'social' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">🌐 شبکه‌های اجتماعی</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">اینستاگرام</label><I value={instagram} onChange={setInstagram} placeholder="@notif_shop" dir="ltr" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">تلگرام</label><I value={telegram} onChange={setTelegram} placeholder="@notif_shop" dir="ltr" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">واتساپ</label><I value={whatsapp} onChange={setWhatsapp} placeholder="09027..." dir="ltr" /></div>
          </div>
        </>)}

        {tab === 'shipping' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">🚚 تنظیمات ارسال</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">حداقل خرید ارسال رایگان (تومان)</label><I value={freeShipMin} onChange={setFreeShipMin} type="number" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">هزینه ارسال پیش‌فرض (تومان)</label><I value={defaultShipCost} onChange={setDefaultShipCost} type="number" /></div>
          </div>
          <Toggle value={localDelivery} onChange={setLocalDelivery} label="ارسال با پیک در رشت" />
          <Toggle value={nationalShip} onChange={setNationalShip} label="ارسال پستی به سراسر کشور" />

          {/* ── تیپاکس (ای‌تیپاکس) ── */}
          <div className="rounded-2xl border border-teal-100 bg-teal-50/30 p-4 space-y-4 mt-2">
            <Toggle value={tipaxEnabled} onChange={setTipaxEnabled} label="ارسال با تیپاکس (ای‌تیپاکس) — سراسر کشور" />
            {tipaxEnabled && (
              <div className="space-y-4 border-t border-teal-100 pt-4">
                <div className="flex items-start gap-2 text-xs text-teal-900 bg-white/70 border border-teal-100 rounded-xl px-4 py-3 leading-6">
                  <Info size={14} className="mt-0.5 shrink-0 text-teal-500" />
                  <span>راهنمای کامل فعال‌سازی در فایل <code dir="ltr">docs/TIPAX.md</code> مخزن آمده است: ساخت حساب در <code dir="ltr">omtest.tipax.ir</code> (تست) و <code dir="ltr">etipaxco.com</code> (پروداکشن)، دریافت «کلید API» از پنل، پر کردن همین فرم، «ذخیره» و سپس «تست اتصال». فروشگاه‌های تازه حتماً ابتدا روی محیط «تست» اجرا کنند.</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">محیط اتصال</label>
                    <select value={tipaxEnvironment} onChange={e => setTipaxEnvironment(e.target.value as 'test' | 'live')}
                      className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:outline-none">
                      <option value="test">تست (omtestapi.tipax.ir)</option>
                      <option value="live">پروداکشن (omapi.tipax.ir)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">شناسهٔ شهر مبدأ (cityId)</label>
                    <I value={tipaxOriginCityId} onChange={setTipaxOriginCityId} dir="ltr" placeholder="مثلاً 1262 برای تهران" type="number" />
                    <p className="text-[11px] text-gray-400 mt-1">عددی است؛ شناسهٔ شهر فروشگاه را از پنل ای‌تیپاکس (سواگر شهرها) یا پشتیبانی تیپاکس بگیرید.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">نام کاربری ای‌تیپاکس</label>
                    <I value={tipaxUsername} onChange={setTipaxUsername} dir="ltr" placeholder="username" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">کلید API (apiKey)</label>
                    <I value={tipaxApiKey} onChange={setTipaxApiKey} dir="ltr" placeholder="کلید از پنل ← حساب کاربری ← تنظیمات سرویس API" type="password" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">رمز عبور ای‌تیپاکس</label>
                    <I value={tipaxPassword} onChange={setTipaxPassword} dir="ltr" placeholder="password" type="password" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">آدرس کامل مبدأ (آدرس فروشگاه برای جمع‌آوری)</label>
                  <I value={tipaxOriginAddress} onChange={setTipaxOriginAddress} placeholder="آدرس دقیق به همراه پلاک و واحد" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">کد پستی مبدأ</label>
                    <I value={tipaxOriginPostalCode} onChange={setTipaxOriginPostalCode} dir="ltr" placeholder="۱۰ رقم" type="number" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">نام فرستنده</label>
                    <I value={tipaxSenderName} onChange={setTipaxSenderName} placeholder="مثلاً فروشگاه نوتیف" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">موبایل فرستنده</label>
                    <I value={tipaxSenderMobile} onChange={setTipaxSenderMobile} dir="ltr" placeholder="09xxxxxxxxx" />
                  </div>
                </div>

                <p className="text-[11px] font-bold text-gray-400 border-t border-teal-100 pt-3">مشخصات پیش‌فرض بسته (برای هر مرسوله)</p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div><label className="block text-xs font-bold text-gray-600 mb-1">وزن (کیلوگرم)</label><I value={tipaxWeight} onChange={setTipaxWeight} dir="ltr" type="number" /></div>
                  <div><label className="block text-xs font-bold text-gray-600 mb-1">طول (سانتی‌متر)</label><I value={tipaxLength} onChange={setTipaxLength} dir="ltr" type="number" /></div>
                  <div><label className="block text-xs font-bold text-gray-600 mb-1">عرض (سانتی‌متر)</label><I value={tipaxWidth} onChange={setTipaxWidth} dir="ltr" type="number" /></div>
                  <div><label className="block text-xs font-bold text-gray-600 mb-1">ارتفاع (سانتی‌متر)</label><I value={tipaxHeight} onChange={setTipaxHeight} dir="ltr" type="number" /></div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">نوع بسته‌بندی</label>
                    <select value={tipaxPackType} onChange={e => setTipaxPackType(e.target.value)}
                      className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:outline-none">
                      <option value="10">۱۰ — پاکت</option>
                      <option value="20">۲۰ — بسته</option>
                      <option value="50">۵۰ — مینی پک</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">نوع پرداخت حمل</label>
                    <select value={tipaxPaymentType} onChange={e => setTipaxPaymentType(e.target.value)}
                      className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:outline-none">
                      <option value="10">۱۰ — سمت فرستنده (اعتباری)</option>
                      <option value="20">۲۰ — سمت گیرنده (پسکرایه)</option>
                      <option value="30">۳۰ — سمت گیرنده (پرداخت در محل)</option>
                      <option value="40">۴۰ — سمت فرستنده (پرداخت در محل)</option>
                      <option value="50">۵۰ — سمت فرستنده (کیف پول)</option>
                      <option value="80">۸۰ — سمت فرستنده (نقدی)</option>
                    </select>
                    <p className="text-[11px] text-gray-400 mt-1">سفارش‌های «پرداخت در محل» خودکار با نوع ۳۰ و cod = مبلغ سفارش ثبت می‌شوند.</p>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">نوع جمع‌آوری</label>
                    <select value={tipaxPickupType} onChange={e => setTipaxPickupType(e.target.value)}
                      className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:outline-none">
                      <option value="10">۱۰ — جمع‌آوری در محل فرستنده</option>
                      <option value="20">۲۰ — تحویل در نمایندگی (drop-off)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">نوع تحویل و سرویس</label>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <I value={tipaxDistributionType} onChange={setTipaxDistributionType} dir="ltr" type="number" placeholder="10" />
                        <p className="text-[11px] text-gray-400 mt-1">تحویل: ۱۰ = در محل گیرنده</p>
                      </div>
                      <div>
                        <I value={tipaxServiceId} onChange={setTipaxServiceId} dir="ltr" type="number" placeholder="1" />
                        <p className="text-[11px] text-gray-400 mt-1">سرویس: ۱ = عادی</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button type="button" onClick={runTipaxTest} disabled={tipaxTesting}
                    className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors">
                    {tipaxTesting ? <Loader2 size={14} className="animate-spin" /> : <Truck size={14} />} تست اتصال به تیپاکس
                  </button>
                  <span className="text-[11px] text-gray-400">تست، آخرین مقادیر ذخیره‌شده را می‌خواند — ابتدا «ذخیره» کنید.</span>
                </div>
                {tipaxTestResult && (
                  <p className={`text-xs font-bold rounded-xl px-4 py-3 ${tipaxTestResult.startsWith('✅') ? 'text-emerald-700 bg-emerald-50 border border-emerald-100' : 'text-red-600 bg-red-50 border border-red-100'}`}>{tipaxTestResult}</p>
                )}
              </div>
            )}
          </div>
        </>)}

        {tab === 'payment' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">💳 روش‌های پرداخت</h3>

          {/* ── روش ۱: پرداخت آنلاین — درگاه سپ (بانک سامان) ── */}
          <div className="rounded-2xl border border-gray-100 bg-gray-50/40 p-4 space-y-4">
            <Toggle value={onlinePayment} onChange={setOnlinePayment} label="پرداخت آنلاین (درگاه سپ — بانک سامان)" />
            {onlinePayment && (
              <div className="space-y-4 border-t border-gray-100 pt-4">
                <div className="flex items-center gap-2 text-xs font-black text-gray-700">
                  <Landmark size={14} className="text-teal-600" /> تنظیمات درگاه سپ (SEP) — شرکت پرداخت الکترونیک سامان
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">کد ترمینال (TerminalId)</label>
                    <I value={sepTerminalId} onChange={setSepTerminalId} dir="ltr" placeholder="مثلاً 123456" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">حالت درگاه</label>
                    <select value={sepEnvironment} onChange={(e) => setSepEnvironment(e.target.value === 'live' ? 'live' : 'test')}
                      className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all text-gray-700">
                      <option value="test">آزمایشی (ترمینال تست — تراکنش محدود)</option>
                      <option value="live">اصلی (تراکنش واقعی)</option>
                    </select>
                  </div>
                </div>
                <div className="text-[10px] text-gray-500 leading-6 bg-white rounded-xl border border-gray-100 px-4 py-3">
                  <p>• کد ترمینال را از پنل پذیرندگان سپ در <a href="https://merchant.sep.ir" target="_blank" rel="noreferrer" className="text-teal-600 font-bold hover:underline">merchant.sep.ir</a> دریافت می‌کنید. ابتدا باید درگاه تست بگیرید و یک تراکنش موفق ثبت کنید.</p>
                  <p>• آدرس کال‌بک درگاه: <code dir="ltr" className="bg-gray-100 px-1.5 py-0.5 rounded text-[10px]">https://notif-shop.ir/cart</code> — مبلغ به سپ به‌صورت <b>ریال</b> اعلام می‌شود (تبدیل تومان خودکار است).</p>
                  <p>• اطلاعات این بخش محرمانه است و فقط برای ادمین نمایش داده می‌شود. اتصال نهایی درگاه (ارسال توکن + تأیید تراکنش) پس از دریافت کد ترمینال فعال می‌شود.</p>
                </div>
              </div>
            )}
          </div>

          {/* ── روش ۲: پرداخت در محل ── */}
          <div className="rounded-2xl border border-gray-100 bg-gray-50/40 p-4">
            <Toggle value={codPayment} onChange={setCodPayment} label="پرداخت در محل (فقط رشت)" />
            {codPayment && (
              <p className="text-[10px] text-gray-500 leading-6 border-t border-gray-100 pt-3 mt-3">
                مشتری هنگام تحویل کالا در رشت، هزینه را نقداً پرداخت می‌کند. هزینهٔ ارسال و شرایط آن از تب «ارسال» تنظیم می‌شود.
              </p>
            )}
          </div>

          {/* ── روش ۳: کارت به کارت ── */}
          <div className="rounded-2xl border border-gray-100 bg-gray-50/40 p-4 space-y-4">
            <Toggle value={cardPayment} onChange={setCardPayment} label="کارت به کارت" />
            {cardPayment && (
              <div className="space-y-4 border-t border-gray-100 pt-4">
                <div className="flex items-center gap-2 text-xs font-black text-gray-700">
                  <CreditCard size={14} className="text-teal-600" /> اطلاعات کارت — به مشتری در سبد خرید نمایش داده می‌شود
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">شمارهٔ کارت</label>
                    <input
                      value={cardNumber}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
                        setCardNumber(digits.replace(/(.{4})(?=.)/g, '$1 '));
                      }}
                      inputMode="numeric"
                      dir="ltr"
                      maxLength={19}
                      placeholder="6219 8610 3456 7890"
                      className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm tracking-widest font-bold focus:border-teal-400 focus:bg-white focus:outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">نام صاحب کارت</label>
                    <I value={cardHolder} onChange={setCardHolder} placeholder="نام و نام خانوادگی صاحب حساب" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">نام بانک</label>
                    <I value={cardBank} onChange={setCardBank} placeholder="مثلاً بانک ملت" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">شمارهٔ شبا (اختیاری)</label>
                    <I value={cardSheba} onChange={setCardSheba} dir="ltr" placeholder="IR000000000000000000000000" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1.5">راهنمای واریز برای مشتری</label>
                  <textarea value={cardInstructions} onChange={(e) => setCardInstructions(e.target.value)} rows={2}
                    placeholder="مثلاً: لطفاً پس از واریز، رسید را به شمارهٔ ۰۹۰۲۷۴۸۴۲۹ واتساپ کنید."
                    className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-3 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all resize-none" />
                </div>
                <p className="text-[10px] text-gray-500 leading-6 bg-white rounded-xl border border-gray-100 px-4 py-3">
                  • این اطلاعات در صفحهٔ تسویه به مشتری نمایش داده می‌شود؛ مشتری مبلغ را واریز می‌کند و پس از تأیید شما، سفارش ارسال می‌شود.
                </p>
              </div>
            )}
          </div>

          {/* ── روش ۴: ترب‌پی (پرداخت اعتباری ۴ قسطه) ── */}
          <div className="rounded-2xl border border-amber-100 bg-amber-50/30 p-4 space-y-4">
            <Toggle value={torobpayEnabled} onChange={setTorobpayEnabled} label="ترب‌پی — پرداخت اعتباری ۴ قسطه (بدون کارمزد برای مشتری)" />
            {torobpayEnabled && (
              <div className="space-y-4 border-t border-amber-100 pt-4">
                <div className="flex items-center gap-2 text-xs font-black text-amber-900">
                  <Wallet size={14} className="text-amber-600" /> تنظیمات ترب‌پی — درگاه خرید اقساطی ترب
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">توکن درگاه (Gateway Token)</label>
                    <div className="relative">
                      <input
                        type={showToken ? 'text' : 'password'}
                        value={torobpayToken}
                        onChange={(e) => setTorobpayToken(e.target.value)}
                        dir="ltr"
                        autoComplete="off"
                        placeholder="توکنی که ترب پس از قرارداد می‌دهد"
                        className="w-full bg-white border-2 border-amber-100 rounded-xl py-2.5 px-4 pl-11 text-xs font-mono focus:border-amber-400 focus:outline-none transition-all"
                      />
                      <button type="button" onClick={() => setShowToken((v) => !v)} aria-label={showToken ? 'مخفی کردن توکن' : 'نمایش توکن'}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-amber-600 transition-colors">
                        {showToken ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">شمارهٔ شبای تسویه</label>
                    <I value={torobpaySheba} onChange={setTorobpaySheba} dir="ltr" placeholder="IR000000000000000000000000" />
                  </div>
                </div>
                <div className="text-[10px] text-amber-900/80 leading-6 bg-white rounded-xl border border-amber-100 px-4 py-3">
                  <p>• توکن را پس از امضای قرارداد از پنل <a href="https://torobpay.com" target="_blank" rel="noreferrer" className="font-bold underline hover:text-amber-700">ترب‌پی</a> (منوی «درگاه قسطی ترب پی») دریافت و اینجا وارد کنید.</p>
                  <p>• کارمزد ترب‌پی: <b>٪۶/۶ از مبلغ هر سفارش</b> کسر می‌شود؛ تسویه تجمیعی <b>حداکثر تا ۵ام هر ماه</b> به حساب شبای بالا واریز می‌شود.</p>
                  <p>• ترب‌پی برای <b>همهٔ محصولات فروشگاه</b> فعال می‌شود؛ قیمت نقدی و اقساطی باید کاملاً یکسان باشند. اگر شرط امتیاز ترب (حداقل ۴) رعایت نشود، درگاه خودکار تعلیق می‌شود.</p>
                  <p>• ارتباط با مشتری برای لغو سفارش باید از طریق تیکت به تیم ترب‌پی اعلام شود.</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-start gap-2 text-xs text-gray-500 bg-gray-50 rounded-xl px-4 py-3 leading-6">
            <Info size={14} className="mt-0.5 shrink-0 text-gray-400" />
            <span>همهٔ این تنظیمات با «ذخیره تنظیمات» اعمال می‌شوند. شماره‌های کارت و شبا فقط برای مشتریان در مرحلهٔ تسویه نمایش داده می‌شوند و توکن/ترمینال سپ هرگز عمومی نمی‌شود. انتخاب روش پرداخت توسط مشتری در سبد خرید در گام بعدی فعال می‌شود.</span>
          </div>
        </>)}

        {tab === 'contact' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">📞 تماس با ما</h3>
          <ImageUploader image={contactImage} target="contact" hint="پیشنهاد: ۱۶۰۰×۹۰۰ پیکسل" uploading={uploading} onPick={pickImage} onClear={clearImage} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">شماره تماس</label><I value={contactPhone} onChange={setContactPhone} dir="ltr" placeholder="0902748429" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">ایمیل</label><I value={contactEmail} onChange={setContactEmail} dir="ltr" placeholder="info@notif-shop.ir" /></div>
          </div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">آدرس فروشگاه</label>
            <textarea value={contactAddress} onChange={e => setContactAddress(e.target.value)} rows={2} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none resize-none" />
            <p className="text-[11px] text-gray-400 mt-1">این آدرس هم برای نمایش استفاده می‌شود و هم برای ساخت نقشهٔ گوگل‌مپ در صفحهٔ تماس با ما.</p>
            {contactAddress.trim() && (
              <div className="mt-3 rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
                <iframe
                  title="پیش‌نمایش نقشهٔ آدرس در گوگل‌مپ"
                  src={`https://www.google.com/maps?q=${encodeURIComponent(contactAddress.trim())}&z=16&output=embed`}
                  className="w-full h-44 border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
                <a
                  href={contactMapLink.trim() || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contactAddress.trim())}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 border-t border-teal-100 py-2.5 transition-colors"
                >
                  <MapPin size={13} /> مشاهده در گوگل‌مپ
                </a>
              </div>
            )}
          </div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">ساعت کاری</label>
            <textarea value={contactHours} onChange={e => setContactHours(e.target.value)} rows={3} className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none resize-none" />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">لینک گوگل‌مپ (اختیاری)</label>
            <I value={contactMapLink} onChange={setContactMapLink} dir="ltr" placeholder="https://maps.app.goo.gl/xxxxxxxx" />
            <p className="text-[11px] text-gray-400 mt-1">از گوگل‌مپ روی «اشتراک‌گذاری» بزنید و لینک را اینجا بچسبانید؛ اگر خالی بماند، جستجوی آدرس بالا در گوگل‌مپ استفاده می‌شود. کاربر با کلیک روی نقشه به گوگل‌مپ هدایت می‌شود.</p>
          </div>
        </>)}

        {tab === 'about' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">🏬 بنر بخش درباره ما</h3>
          <ImageUploader image={aboutImage} target="about" hint="پیشنهاد: ۱۹۲۰×۶۴۰ پیکسل" uploading={uploading} onPick={pickImage} onClear={clearImage} />
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">عنوان بنر</label><I value={aboutTitle} onChange={setAboutTitle} placeholder="درباره نوتیف" /></div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">زیرعنوان / توضیح کوتاه</label>
            <textarea value={aboutSubtitle} onChange={e => setAboutSubtitle(e.target.value)} rows={3} placeholder="فروشگاه تخصصی موبایل و لوازم جانبی در رشت..." className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none resize-none" />
          </div>
          <div className="flex items-start gap-2 text-xs text-gray-500 bg-gray-50 rounded-xl px-4 py-3 leading-6">
            <Info size={14} className="mt-0.5 shrink-0 text-gray-400" />
            <span>این بنر در بالای صفحهٔ «درباره ما» نمایش داده می‌شود. اگر تصویری انتخاب نکنید، همان ظاهر پیش‌فرض (گرادیانت) حفظ می‌شود.</span>
          </div>
        </>)}

        {tab === 'notifications' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">🔔 پیامک (sms.ir) — کد ورود مشتریان</h3>
          <div className="flex items-start gap-2 text-xs text-gray-600 bg-teal-50/60 border border-teal-100 rounded-xl px-4 py-3 leading-6">
            <Info size={14} className="mt-0.5 shrink-0 text-teal-500" />
            <span>کد تایید ثبت‌نام/ورود مشتری از طریق پنل <b>sms.ir</b> ارسال می‌شود. مقادیر را از پنل خود در sms.ir بردارید و ذخیره کنید؛ در حالت «کنسولی» هیچ پیامکی ارسال نمی‌شود (کد در لاگ سرور چاپ می‌شود).</span>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">نوع ارسال</label>
            <select value={smsDriver} onChange={e => setSmsDriver(e.target.value as 'console' | 'smsir')}
              className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:outline-none">
              <option value="console">کنسولی (توسعه — بدون ارسال واقعی)</option>
              <option value="smsir">sms.ir — ارسال واقعی</option>
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-gray-700 mb-1.5">کلید API (X-API-KEY)</label>
              <I value={smsirApiKey} onChange={setSmsirApiKey} dir="ltr" placeholder="کلید وب‌سرویس از پنل sms.ir" type="password" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">شماره خط اختصاصی</label>
              <I value={smsirLineNumber} onChange={setSmsirLineNumber} dir="ltr" placeholder="مثلاً 3000xxxxxxxx" />
              <p className="text-[11px] text-gray-400 mt-1">اگر «شناسه قالب» تنظیم شود، کد تایید با خط خدماتی قالب‌دار ارسال می‌شود و ابتدای صف/لیست سیاه مهم نیست.</p>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">شناسهٔ قالب کد تایید (Template ID)</label>
              <I value={smsirTemplateId} onChange={setSmsirTemplateId} dir="ltr" placeholder="مثلاً 123456" />
              <p className="text-[11px] text-gray-400 mt-1">قالب باید پارامتر <code dir="ltr">CODE</code> داشته باشد؛ مقدار آن همان کد ۵ رقمی ورود است.</p>
            </div>
          </div>
          <div className={`text-xs font-bold rounded-xl px-4 py-3 ${smsReady ? 'text-emerald-700 bg-emerald-50 border border-emerald-100' : 'text-amber-700 bg-amber-50 border border-amber-100'}`}>
            {smsReady
              ? '✅ sms.ir پیکربندی شده است؛ کدهای ورود برای مشتریان پیامک می‌شود.'
              : '⚠️ هنوز کامل پیکربندی نشده — تا زمانی که «کنسولی» انتخاب باشد، پیامکی ارسال نمی‌شود.'}
          </div>
        </>)}

        {tab === 'discount' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">🏷️ تخفیف کلی فروشگاه</h3>
          <p className="text-xs text-gray-500 leading-6">با فعال‌کردن این بخش، درصد تخفیف تعیین‌شده به‌صورت خودکار روی <b>تمام محصولات</b> (که تخفیف قوی‌تری ندارند) اعمال می‌شود؛ در صفحهٔ محصول و سبد خرید قیمت با تخفیف دیده و محاسبه می‌شود.</p>
          <Toggle value={gdEnabled} onChange={setGdEnabled} label="فعال‌سازی تخفیف کلی فروشگاه" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">درصد تخفیف (٪)</label>
              <input type="number" min={1} max={100} value={gdPercent} onChange={e => setGdPercent(e.target.value)} placeholder="مثلاً ۲۰"
                className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm font-bold focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">از تاریخ</label>
              <ShamsiDatePicker value={gdStart} onChange={setGdStart} placeholder="بدون محدودیت (اختیاری)" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">تا تاریخ</label>
              <ShamsiDatePicker value={gdEnd} onChange={setGdEnd} placeholder="بدون محدودیت (اختیاری)" />
            </div>
          </div>
          <p className="text-[11px] text-gray-400 -mt-3">تاریخ‌ها را از تقویم شمسی انتخاب کنید. خالی گذاشتن یعنی بدون محدودیت زمانی.</p>
          {gdEnabled && Number(gdPercent) > 0 && (
            <div className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3">
              ✅ تخفیف کلی «{Number(gdPercent)}٪» فعال است{gdStart && <> از <b>{isoToShamsiDateTime(gdStart).slice(0, 10)}</b></>}{gdEnd && <> تا <b>{isoToShamsiDateTime(gdEnd).slice(0, 10)}</b></>}.
            </div>
          )}
          <div>
            <button onClick={() => { setGdEnabled(false); setGdPercent(''); setGdStart(''); setGdEnd(''); }}
              className="inline-flex items-center gap-2 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 rounded-xl px-4 py-2.5 transition-colors">
              <Trash2 size={14} /> حذف تخفیف کلی (برداشتن فوری از همهٔ محصولات)
            </button>
            <p className="text-[10px] text-gray-400 mt-1.5">با زدن این دکمه و سپس «ذخیره تنظیمات»، تخفیف کلی کاملاً خاموش می‌شود.</p>
          </div>
        </>)}

        {tab === 'notiftime' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">⏰ نوتیف تایم — کاروسل محصولات تخفیف‌دار</h3>
          <p className="text-xs text-gray-500 leading-6">«نوتیف تایم» یک بخش ویژه در صفحهٔ اصلی است که محصولات دارای تخفیف را به‌صورت کاروسل با شمارشگر معکوس نمایش می‌دهد. فقط کافی است فعالش کنید و زمان پایان بگذارید.</p>
          <Toggle value={ntEnabled} onChange={setNtEnabled} label="فعال‌سازی بخش نوتیف تایم در صفحهٔ اصلی" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">عنوان بخش</label>
              <I value={ntTitle} onChange={setNtTitle} placeholder="نوتیف تایم" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">پایان شمارشگر</label>
              <ShamsiDatePicker mode="datetime" value={ntEnd} onChange={setNtEnd} placeholder="انتخاب تاریخ و ساعت پایان" />
              <p className="text-[11px] text-gray-400 mt-1">پس از این زمان، بخش نوتیف تایم به‌صورت خودکار مخفی می‌شود.</p>
            </div>
          </div>
          {ntEnabled && (
            <div className="text-xs font-bold text-orange-700 bg-orange-50 border border-orange-100 rounded-xl px-4 py-3">
              🔥 نوتیف تایم فعال است{ntEnd && <> — پایان: «{isoToShamsiDateTime(ntEnd)}»</>}. محصولات دارای تخفیف (شامل تخفیف کلی) در صفحهٔ اصلی نمایش داده می‌شوند.
            </div>
          )}
          <div>
            <button onClick={() => { setNtEnabled(false); setNtEnd(''); }}
              className="inline-flex items-center gap-2 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 rounded-xl px-4 py-2.5 transition-colors">
              <Trash2 size={14} /> غیرفعال‌کردن نوتیف تایم
            </button>
          </div>
        </>)}

        {tab === 'notifbot' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">🤖 فروشندهٔ بی‌نظیر — مشاور خرید هوشمند</h3>
          <p className="text-xs text-gray-500 leading-6">دستیار گفتگوی هوشمند فروشگاه: پیشنهاد و اقناع محصولات، ضمانت اصالت، سرنخ‌گیری مشتری و گفتگوی زنده با ادمین (تلگرام و بله).</p>
          <div className="rounded-2xl border border-teal-100 bg-gradient-to-l from-teal-50/60 to-emerald-50/40 p-5 flex flex-col sm:flex-row items-center gap-5">
            <div className="w-16 h-16 shrink-0 rounded-[22px] flex items-center justify-center shadow-lg shadow-emerald-900/20" style={{ background: 'linear-gradient(145deg, #008B72, #00695C)' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8"><path d="M6.2 8h11.6l1.3 12.2a2 2 0 0 1-2 2.1H6.9a2 2 0 0 1-2-2.1L6.2 8z"/><path d="M9 11.5V6.5a3 3 0 0 1 6 0v5"/></svg>
            </div>
            <div className="text-xs text-gray-600 leading-6 flex-1">
              <p className="font-black text-gray-700 mb-1">تنظیمات «فروشندهٔ بی‌نظیر» به صفحهٔ اختصاصی منتقل شد</p>
              <p>ظاهر و آیکون ویجت، مشاورهٔ هوش مصنوعی، متن دانش فروشگاه، گفتگوی زنده (تلگرام و بله)، وضعیت آنلاین ادمین‌ها، اعلان سفارش در بله، لاگ و محدودیت نرخ — همه در یک‌جا: «نوتیف بات» در منوی کناری.</p>
            </div>
            <Link href="/admin/notifbot" className="shrink-0 inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-500 text-white text-sm font-black rounded-xl px-5 py-3 transition-colors">
              <Bot size={18} /> رفتن به پنل فروشندهٔ بی‌نظیر
            </Link>
          </div>
          <div className="flex items-start gap-2 text-xs text-gray-500 bg-gray-50 rounded-xl px-4 py-3 leading-6">
            <Info size={14} className="mt-0.5 shrink-0 text-gray-400" />
            <span>این صفحه فقط ظاهر کلی سایت را کنترل می‌کند؛ محتوای گفتگوی ربات (نام، خوش‌آمد، آیکون، رنگ) در پنل «فروشندهٔ بی‌نظیر» است. توکن‌ها هرگز در پاسخ عمومی قرار نمی‌گیرند.</span>
          </div>
        </>)}

        {tab === 'appearance' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">🎨 ظاهر سایت — لوگوی فروشگاه</h3>
          <ImageUploader image={siteLogo} target="logo" hint="پیشنهاد: لوگوی افقی با پس‌زمینهٔ شفاف (PNG)، حداقل ۲۴۰×۸۰ پیکسل" uploading={uploading} onPick={pickImage} onClear={clearImage} />
          <div className="flex items-start gap-2 text-xs text-gray-500 bg-gray-50 rounded-xl px-4 py-3 leading-6">
            <Info size={14} className="mt-0.5 shrink-0 text-gray-400" />
            <span>لوگو پس از «ذخیره تنظیمات» در هدر و فوتر سایت نمایش داده می‌شود. اگر لوگویی انتخاب نشود، نشانگر پیش‌فرض نوتیف نمایش داده می‌شود.</span>
          </div>
        </>)}
      </div>
    </div>
  );
}
