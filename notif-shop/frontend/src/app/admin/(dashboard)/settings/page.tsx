"use client";

import { useEffect, useRef, useState } from 'react';
import { Save, Store, Globe, Truck, CreditCard, Bell, Palette, MapPin, Image as ImageIcon, Info, Loader2, Percent, Timer, Trash2, Eye, EyeOff, Landmark, Wallet, Bot, MessageCircle, Headset, ShoppingBag, Phone, Star, Zap, Heart, Smile, Rocket, Send, Gift, Crown, Sparkles, ShoppingCart, Check } from 'lucide-react';
import { api, uploadImage } from '@/lib/api';
import { isoToShamsi, isoToShamsiDateTime, shamsiToIso, shamsiDateTimeToIso, todayShamsi } from '@/lib/jalali';

type Tab = 'general' | 'seo' | 'social' | 'shipping' | 'payment' | 'contact' | 'about' | 'discount' | 'notiftime' | 'notifications' | 'appearance' | 'notifbot';

// آیکون‌های قابل انتخاب برای نوتیف بات (کلید = مقدار notifbot_icon)
const NOTIFBOT_ICONS: { key: string; label: string; paths: string }[] = [
  { key: 'bot', label: 'ربات', paths: '<rect x="4" y="9.5" width="16" height="10.5" rx="4"/><path d="M12 9.5V6.5"/><circle cx="12" cy="4.6" r="1.1"/><path d="M10.2 16.6h3.6"/>' },
  { key: 'bell', label: 'زنگوله', paths: '<path d="M18 8.5a6 6 0 0 0-12 0c0 6.5-2.8 8.5-2.8 8.5h17.6S18 15 18 8.5"/><path d="M13.7 20a2 2 0 0 1-3.4 0"/>' },
  { key: 'message', label: 'حباب پیام', paths: '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 6 8.38 8.38 0 0 1-3.8-.9L3 21l1.6-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 6-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>' },
  { key: 'headset', label: 'هدست پشتیبانی', paths: '<path d="M4 16v-3a8 8 0 0 1 16 0v3"/><path d="M20 18.5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-2.5a2 2 0 0 1 2-2h3zM4 18.5a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-2.5a2 2 0 0 0-2-2H4z"/>' },
  { key: 'bag', label: 'کیف خرید', paths: '<path d="M6.2 8h11.6l1.3 12.2a2 2 0 0 1-2 2.1H6.9a2 2 0 0 1-2-2.1L6.2 8z"/><path d="M9 11.5V6.5a3 3 0 0 1 6 0v5"/>' },
  { key: 'phone', label: 'تلفن', paths: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 11.91a16 16 0 0 0 6 6l3.27-1.27a2 2 0 0 1 2.11.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>' },
  { key: 'star', label: 'ستاره', paths: '<path d="M12 2.5l2.95 5.97 6.55.95-4.75 4.63 1.12 6.55L12 17.9l-5.87 3.1 1.12-6.55L2.5 9.42l6.55-.95L12 2.5z"/>' },
  { key: 'zap', label: 'برق', paths: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' },
  { key: 'heart', label: 'قلب', paths: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 4.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>' },
  { key: 'smile', label: 'خندو', paths: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.2s1.4 1.8 3.5 1.8 3.5-1.8 3.5-1.8"/><path d="M9.2 9.3h.01M14.8 9.3h.01"/>' },
  { key: 'rocket', label: 'موشک', paths: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>' },
  { key: 'send', label: 'ارسال', paths: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4z"/>' },
  { key: 'gift', label: 'هدیه', paths: '<rect x="3" y="8" width="18" height="4"/><path d="M5 12v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/><path d="M12 8v14"/><path d="M12 8s-1.5-4.5-5-4.5a2.6 2.6 0 0 0 0 5.2h5M12 8s1.5-4.5 5-4.5a2.6 2.6 0 0 1 0 5.2h-5"/>' },
  { key: 'crown', label: 'تاج', paths: '<path d="M4 17h16"/><path d="M5 16 3.5 7.5 9.5 12 12 4.5 14.5 12 20.5 7.5 19 16z"/>' },
  { key: 'sparkles', label: 'جرقه', paths: '<path d="M11 4l1.75 5.35L18.1 11.1l-5.35 1.75L11 18.2l-1.75-5.35L3.9 11.1l5.35-1.75L11 4z"/><path d="M19 3l.6 1.8 1.8.6-1.8.6L19 7.8l-.6-1.8-1.8-.6 1.8-.6L19 3z"/>' },
  { key: 'cart', label: 'سبد خرید', paths: '<circle cx="9.5" cy="20" r="1.5"/><circle cx="16.5" cy="20" r="1.5"/><path d="M2.5 4h2.6l2.3 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L20.9 8H6"/>' },
];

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

  // Social
  const [instagram, setInstagram] = useState('');
  const [telegram, setTelegram] = useState('');
  const [whatsapp, setWhatsapp] = useState('');

  // Shipping
  const [freeShipMin, setFreeShipMin] = useState('2000000');
  const [defaultShipCost, setDefaultShipCost] = useState('50000');
  const [localDelivery, setLocalDelivery] = useState(true);
  const [nationalShip, setNationalShip] = useState(true);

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

  // نوتیف بات (persisted)
  const [nbEnabled, setNbEnabled] = useState(true);
  const [nbBotName, setNbBotName] = useState('نوتیف بات');
  const [nbTitle, setNbTitle] = useState('نوتیف بات');
  const [nbSubtitle, setNbSubtitle] = useState('دستیار هوشمند فروشگاه نوتیف');
  const [nbColor, setNbColor] = useState('#008B72');
  const [nbIcon, setNbIcon] = useState('bot');
  const [nbWelcome, setNbWelcome] = useState('');
  const [nbPosition, setNbPosition] = useState<'right' | 'left'>('right');
  const [nbOffsetX, setNbOffsetX] = useState('22');
  const [nbOffsetY, setNbOffsetY] = useState('22');
  const [nbHideMobile, setNbHideMobile] = useState(false);
  const [nbTipEnabled, setNbTipEnabled] = useState(true);
  const [nbExclude, setNbExclude] = useState('');
  const [nbPhone, setNbPhone] = useState('');
  const [nbWhatsapp, setNbWhatsapp] = useState('');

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
        if (s.global_discount_start) setGdStart(isoToShamsi(String(s.global_discount_start)));
        if (s.global_discount_end) setGdEnd(isoToShamsi(String(s.global_discount_end)));
        if (typeof s.notif_time_enabled === 'boolean') setNtEnabled(s.notif_time_enabled);
        if (s.notif_time_title) setNtTitle(String(s.notif_time_title));
        if (s.notif_time_end) setNtEnd(isoToShamsiDateTime(String(s.notif_time_end)));
        if (s.site_logo != null) setSiteLogo(String(s.site_logo));
        if (typeof s.notifbot_enabled === 'boolean') setNbEnabled(s.notifbot_enabled);
        if (s.notifbot_bot_name != null) setNbBotName(String(s.notifbot_bot_name));
        if (s.notifbot_title != null) setNbTitle(String(s.notifbot_title));
        if (s.notifbot_subtitle != null) setNbSubtitle(String(s.notifbot_subtitle));
        if (s.notifbot_color != null) setNbColor(String(s.notifbot_color));
        if (s.notifbot_icon != null) setNbIcon(String(s.notifbot_icon));
        if (s.notifbot_welcome != null) setNbWelcome(String(s.notifbot_welcome));
        if (s.notifbot_position === 'left' || s.notifbot_position === 'right') setNbPosition(s.notifbot_position);
        if (s.notifbot_offset_x != null) setNbOffsetX(String(s.notifbot_offset_x));
        if (s.notifbot_offset_y != null) setNbOffsetY(String(s.notifbot_offset_y));
        if (typeof s.notifbot_hide_mobile === 'boolean') setNbHideMobile(s.notifbot_hide_mobile);
        if (typeof s.notifbot_tip_enabled === 'boolean') setNbTipEnabled(s.notifbot_tip_enabled);
        if (s.notifbot_exclude != null) setNbExclude(String(s.notifbot_exclude));
        if (s.notifbot_phone != null) setNbPhone(String(s.notifbot_phone));
        if (s.notifbot_whatsapp != null) setNbWhatsapp(String(s.notifbot_whatsapp));
      })
      .catch(() => setLoadError('بارگذاری تنظیمات از سرور ممکن نشد؛ مقادیر پیش‌فرض نمایش داده می‌شود.'));
    return () => { cancelled = true; };
  }, []);

  const pickImage = (target: 'contact' | 'about' | 'logo') => {
    uploadTarget.current = target;
    fileRef.current?.click();
  };

  const onFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const target = uploadTarget.current;
    setUploading(target);
    try {
      const url = await uploadImage(f, 'settings');
      if (target === 'contact') setContactImage(url); else if (target === 'about') setAboutImage(url); else setSiteLogo(url);
    } catch {
      alert('آپلود تصویر ناموفق بود');
    } finally {
      setUploading(null);
    }
  };

  const handleSave = async () => {
    const gdStartIso = gdStart.trim() ? shamsiToIso(gdStart) : '';
    const gdEndIso = gdEnd.trim() ? shamsiToIso(gdEnd) : '';
    const ntEndIso = ntEnd.trim() ? shamsiDateTimeToIso(ntEnd) : '';
    if (gdStart.trim() && !gdStartIso) { alert('تاریخ شروع تخفیف کلی نامعتبر است (مثال: ' + todayShamsi() + ')'); return; }
    if (gdEnd.trim() && !gdEndIso) { alert('تاریخ پایان تخفیف کلی نامعتبر است (مثال: ' + todayShamsi() + ')'); return; }
    if (ntEnd.trim() && !ntEndIso) { alert('تاریخ/ساعت پایان نوتیف تایم نامعتبر است (مثال: 1404/09/15 23:59)'); return; }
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
        global_discount_start: gdStartIso ?? '',
        global_discount_end: gdEndIso ?? '',
        notif_time_enabled: ntEnabled,
        notif_time_title: ntTitle,
        notif_time_end: ntEndIso ?? '',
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
        notifbot_enabled: nbEnabled,
        notifbot_bot_name: nbBotName.trim() || 'نوتیف بات',
        notifbot_title: nbTitle.trim() || 'نوتیف بات',
        notifbot_subtitle: nbSubtitle.trim(),
        notifbot_color: /^#[0-9a-f]{6}$/i.test(nbColor.trim()) ? nbColor.trim().toUpperCase() : '#008B72',
        notifbot_icon: nbIcon,
        notifbot_welcome: nbWelcome.trim(),
        notifbot_position: nbPosition,
        notifbot_offset_x: Math.max(0, Math.min(200, Number(nbOffsetX) || 0)),
        notifbot_offset_y: Math.max(0, Math.min(200, Number(nbOffsetY) || 0)),
        notifbot_hide_mobile: nbHideMobile,
        notifbot_tip_enabled: nbTipEnabled,
        notifbot_exclude: nbExclude,
        notifbot_phone: nbPhone.trim(),
        notifbot_whatsapp: nbWhatsapp.trim(),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      alert('ذخیره تنظیمات ناموفق بود');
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

  const ImageUploader = ({ image, target, hint }: { image: string; target: 'contact' | 'about' | 'logo'; hint: string }) => (
    <div>
      <label className="block text-sm font-bold text-gray-700 mb-1.5">{target === 'logo' ? 'فایل لوگو' : 'تصویر بنر'}</label>
      <div
        onClick={() => pickImage(target)}
        className={`relative border-2 border-dashed border-gray-200 rounded-2xl overflow-hidden cursor-pointer hover:border-teal-400 transition-colors bg-gray-50/50 ${target === 'logo' ? 'h-28' : 'h-40'} flex items-center justify-center`}
      >
        {image ? (
          <>
            <img src={image} alt="پیش‌نمایش بنر" className="w-full h-full object-cover" />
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
        <button onClick={() => (target === 'contact' ? setContactImage('') : target === 'about' ? setAboutImage('') : setSiteLogo(''))}
          className="mt-2 text-xs font-bold text-red-500 hover:text-red-600">حذف تصویر</button>
      )}
    </div>
  );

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

      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {tabs.map(t => { const Icon = t.icon; return (
          <button key={t.id} onClick={() => setTab(t.id)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-black whitespace-nowrap shrink-0 border-2 transition-all ${tab === t.id ? 'bg-teal-600 text-white border-teal-600 shadow-lg shadow-teal-600/25' : 'bg-white text-gray-500 border-gray-100'}`}>
            <Icon size={15} /> {t.label}
          </button>
        ); })}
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
          <ImageUploader image={contactImage} target="contact" hint="پیشنهاد: ۱۶۰۰×۹۰۰ پیکسل" />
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
          <ImageUploader image={aboutImage} target="about" hint="پیشنهاد: ۱۹۲۰×۶۴۰ پیکسل" />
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
              <label className="block text-sm font-bold text-gray-700 mb-1.5">از تاریخ (شمسی)</label>
              <input value={gdStart} onChange={e => setGdStart(e.target.value)} placeholder={`${todayShamsi()} (اختیاری)`} dir="ltr"
                className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">تا تاریخ (شمسی)</label>
              <input value={gdEnd} onChange={e => setGdEnd(e.target.value)} placeholder={`${todayShamsi()} (اختیاری)`} dir="ltr"
                className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
            </div>
          </div>
          <p className="text-[11px] text-gray-400 -mt-3">تاریخ‌ها را به‌صورت شمسی وارد کنید (مثال: 1404/09/15). خالی گذاشتن یعنی بدون محدودیت زمانی.</p>
          {gdEnabled && Number(gdPercent) > 0 && (
            <div className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-3">
              ✅ تخفیف کلی «{Number(gdPercent)}٪» فعال است{gdStart && <> از <b>{gdStart}</b></>}{gdEnd && <> تا <b>{gdEnd}</b></>}.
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
              <label className="block text-sm font-bold text-gray-700 mb-1.5">پایان شمارشگر (شمسی + ساعت)</label>
              <input value={ntEnd} onChange={e => setNtEnd(e.target.value)} placeholder="1404/09/17 23:59" dir="ltr"
                className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
              <p className="text-[11px] text-gray-400 mt-1">مثال: 1404/09/17 23:59 — پس از این زمان، بخش نوتیف تایم به‌صورت خودکار مخفی می‌شود.</p>
            </div>
          </div>
          {ntEnabled && (
            <div className="text-xs font-bold text-orange-700 bg-orange-50 border border-orange-100 rounded-xl px-4 py-3">
              🔥 نوتیف تایم فعال است{ntEnd && <> — پایان: «{ntEnd}»</>}. محصولات دارای تخفیف (شامل تخفیف کلی) در صفحهٔ اصلی نمایش داده می‌شوند.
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
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">🤖 نوتیف بات — دستیار هوشمند فروشگاه</h3>
          <p className="text-xs text-gray-500 leading-6">دستیار گفتگوی هوشمند سایت با همان ظاهر و رفتار «نوتیف بات». با «ذخیره تنظیمات» تغییرات بلافاصله روی سایت اعمال می‌شود.</p>
          <Toggle value={nbEnabled} onChange={setNbEnabled} label="فعال‌سازی نوتیف بات در سایت" />

          {/* ── پیش‌نمایش زنده launcher ── */}
          <div className="rounded-2xl border border-teal-100 bg-gradient-to-l from-teal-50/60 to-emerald-50/40 p-5 flex flex-col sm:flex-row items-center gap-5">
            <div className="shrink-0 flex flex-col items-center gap-2">
              <div
                className="w-16 h-16 rounded-[22px] flex items-center justify-center shadow-lg shadow-emerald-900/20"
                style={{ background: `linear-gradient(145deg, ${nbColor}, ${nbColor}CC)` }}
                aria-hidden
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
                  <g dangerouslySetInnerHTML={{ __html: (NOTIFBOT_ICONS.find(i => i.key === nbIcon) ?? NOTIFBOT_ICONS[0]).paths }} />
                </svg>
              </div>
              <span className="text-[11px] font-black text-teal-800 bg-white/80 border border-teal-100 rounded-full px-2.5 py-0.5">{nbBotName || 'نوتیف بات'}</span>
            </div>
            <div className="text-xs text-gray-600 leading-6 flex-1">
              <p className="font-black text-gray-700 mb-1">پیش‌نمایش دکمهٔ گفتگو</p>
              <p>آیکون و رنگ را از بخش‌های پایین انتخاب کنید؛ همین دکمه در گوشهٔ سایت برای مشتریان نمایش داده می‌شود. موقعیت فعلی: <b>{nbPosition === 'right' ? 'راست' : 'چپ'}</b> • آفست: {nbOffsetX}px × {nbOffsetY}px</p>
            </div>
          </div>

          {/* ── انتخاب آیکون (پیکر جذاب) ── */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">آیکون دکمهٔ نوتیف بات</label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
              {NOTIFBOT_ICONS.map((ic) => {
                const selected = nbIcon === ic.key;
                return (
                  <button
                    key={ic.key}
                    type="button"
                    onClick={() => setNbIcon(ic.key)}
                    title={ic.label}
                    aria-label={ic.label}
                    aria-pressed={selected}
                    className={`group relative flex flex-col items-center justify-center gap-1 rounded-2xl border-2 py-2.5 transition-all outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${selected ? 'border-teal-500 bg-teal-50 shadow-md shadow-teal-500/20 scale-[1.06]' : 'border-gray-100 bg-gray-50/60 hover:border-teal-200 hover:bg-teal-50/50 hover:-translate-y-0.5'}`}
                  >
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${selected ? 'shadow-inner' : ''}`}
                      style={{ background: selected ? `linear-gradient(145deg, ${nbColor}, ${nbColor}BB)` : '#e5e7eb' }}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke={selected ? '#fff' : '#6b7280'} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                        <g dangerouslySetInnerHTML={{ __html: ic.paths }} />
                      </svg>
                    </span>
                    <span className={`text-[10px] font-bold leading-4 ${selected ? 'text-teal-700' : 'text-gray-500 group-hover:text-teal-700'}`}>{ic.label}</span>
                    {selected && (
                      <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-teal-500 text-white grid place-items-center shadow">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-gray-400 mt-2">آیکون انتخاب‌شده هنگام ذخیرهٔ تنظیمات روی دکمهٔ سایت اعمال می‌شود.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">نام بات</label><I value={nbBotName} onChange={setNbBotName} placeholder="نوتیف بات" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">عنوان هدر پنجره</label><I value={nbTitle} onChange={setNbTitle} placeholder="نوتیف بات" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">زیرعنوان (وضعیت)</label><I value={nbSubtitle} onChange={setNbSubtitle} placeholder="دستیار هوشمند فروشگاه نوتیف" /></div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">رنگ اصلی ویجت</label>
              <div className="flex items-center gap-2">
                <input type="color" value={/^#[0-9a-f]{6}$/i.test(nbColor) ? nbColor : '#008B72'} onChange={(e) => setNbColor(e.target.value.toUpperCase())}
                  className="w-12 h-11 rounded-xl border-2 border-gray-100 bg-white cursor-pointer p-1" aria-label="انتخاب رنگ" />
                <input value={nbColor} onChange={(e) => setNbColor(e.target.value)} dir="ltr" placeholder="#008B72"
                  className="flex-1 bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm font-mono uppercase focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
              </div>
            </div>
          </div>

          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">پیام خوش‌آمد</label>
            <textarea value={nbWelcome} onChange={e => setNbWelcome(e.target.value)} rows={2} placeholder="سلام 💜 من «نوتیف بات» هستم..."
              className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none resize-none" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">موقعیت دکمه</label>
              <select value={nbPosition} onChange={(e) => setNbPosition(e.target.value === 'left' ? 'left' : 'right')}
                className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:outline-none transition-all text-gray-700">
                <option value="right">راست (پیش‌فرض — مناسب RTL)</option>
                <option value="left">چپ</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm font-bold text-gray-700 mb-1.5">آفست افقی (px)</label><I value={nbOffsetX} onChange={setNbOffsetX} type="number" dir="ltr" /></div>
              <div><label className="block text-sm font-bold text-gray-700 mb-1.5">آفست عمودی (px)</label><I value={nbOffsetY} onChange={setNbOffsetY} type="number" dir="ltr" /></div>
            </div>
          </div>
          <p className="text-[11px] text-gray-400 -mt-3">فاصله از گوشهٔ پایین صفحه؛ حداکثر ۲۰۰ پیکسل. مقدار پیش‌فرض: ۲۲.</p>

          <Toggle value={nbTipEnabled} onChange={setNbTipEnabled} label="نمایش «حباب راهنما» کنار دکمه (بعد از ۶ ثانیه)" />
          <Toggle value={nbHideMobile} onChange={setNbHideMobile} label="مخفی در موبایل (زیر ۶۴۰ پیکسل)" />

          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">عدم نمایش در این صفحات</label>
            <textarea value={nbExclude} onChange={e => setNbExclude(e.target.value)} rows={2} dir="ltr" placeholder={'/cart/*\n/checkout'}
              className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm font-mono focus:border-teal-400 focus:bg-white focus:outline-none resize-none" />
            <p className="text-[11px] text-gray-400 mt-1">هر خط یک مسیر (مثل <code dir="ltr">/cart/*</code>). ستاره = هر چیزی. این صفحات ویجت نشان داده نمی‌شود.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">شماره تماس (دکمهٔ تماس)</label><I value={nbPhone} onChange={setNbPhone} dir="ltr" placeholder="0902748429" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">واتساپ (اختیاری)</label><I value={nbWhatsapp} onChange={setNbWhatsapp} dir="ltr" placeholder="989027484295" /></div>
          </div>

          <div className="flex items-start gap-2 text-xs text-gray-500 bg-gray-50 rounded-xl px-4 py-3 leading-6">
            <Info size={14} className="mt-0.5 shrink-0 text-gray-400" />
            <span>این بخش فقط ظاهر و رفتار ویجت را کنترل می‌کند. نوبت‌دهی، گفتگوی زنده با ادمین و کلید هوش مصنوعی از «پنل نوتیف بات» (بخش ادمین نوتیف بات) مدیریت می‌شوند و این صفحه هرگز توکن‌ها را نمایش نمی‌دهد.</span>
          </div>
        </>)}

        {tab === 'appearance' && (<>
          <h3 className="font-black text-gray-700 border-b border-gray-100 pb-3">🎨 ظاهر سایت — لوگوی فروشگاه</h3>
          <ImageUploader image={siteLogo} target="logo" hint="پیشنهاد: لوگوی افقی با پس‌زمینهٔ شفاف (PNG)، حداقل ۲۴۰×۸۰ پیکسل" />
          <div className="flex items-start gap-2 text-xs text-gray-500 bg-gray-50 rounded-xl px-4 py-3 leading-6">
            <Info size={14} className="mt-0.5 shrink-0 text-gray-400" />
            <span>لوگو پس از «ذخیره تنظیمات» در هدر و فوتر سایت نمایش داده می‌شود. اگر لوگویی انتخاب نشود، نشانگر پیش‌فرض نوتیف نمایش داده می‌شود.</span>
          </div>
        </>)}
      </div>
    </div>
  );
}
