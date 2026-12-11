"use client";

import { useEffect, useState } from 'react';
import {
  Bot, Check, Info, Loader2, RefreshCw, Sparkles, Send, ShieldCheck, PhoneCall,
  ClipboardList, Trash2, Eye, EyeOff, Save, BaggageClaim, Brain, Radio, Store, FileText,
} from 'lucide-react';
import { api, BaleTestResult, NotifbotLead, NotifbotChatLog, NotifbotStats } from '@/lib/api';
import { NOTIFBOT_ICONS } from '@/lib/notifbot-icons';

type Tab = 'widget' | 'sales' | 'telegram' | 'bale' | 'texts';

const faNum = (n: number | string) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.charAt(+d));

export default function NotifbotAdminPage() {
  const [tab, setTab] = useState<Tab>('widget');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [showTgToken, setShowTgToken] = useState(false);
  const [showTgSecret, setShowTgSecret] = useState(false);
  const [showBaleToken, setShowBaleToken] = useState(false);

  // ── ویجت و ظاهر ──
  const [enabled, setEnabled] = useState(true);
  const [botName, setBotName] = useState('فروشندهٔ بی‌نظیر');
  const [title, setTitle] = useState('فروشندهٔ بی‌نظیر');
  const [subtitle, setSubtitle] = useState('مشاور خرید و فروشندهٔ هوشمند فروشگاه نوتیف');
  const [welcome, setWelcome] = useState('');
  const [color, setColor] = useState('#008B72');
  const [icon, setIcon] = useState('bag');
  const [position, setPosition] = useState<'right' | 'left'>('right');
  const [offsetX, setOffsetX] = useState('22');
  const [offsetY, setOffsetY] = useState('22');
  const [hideMobile, setHideMobile] = useState(false);
  const [tipEnabled, setTipEnabled] = useState(true);
  const [exclude, setExclude] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');

  // ── فروشندهٔ بی‌نظیر (مغز + اطلاعات فروشگاه + دانش) ──
  const [storeName, setStoreName] = useState('فروشگاه نوتیف');
  const [address, setAddress] = useState('');
  const [hoursText, setHoursText] = useState('');
  const [mapUrl, setMapUrl] = useState('');
  const [extraRules, setExtraRules] = useState('');
  const [kbManual, setKbManual] = useState('');
  const [includeProducts, setIncludeProducts] = useState(true);
  const [includeBlog, setIncludeBlog] = useState(true);
  const [llmEnabled, setLlmEnabled] = useState(true);
  const [apiKey, setApiKey] = useState('');
  const [baseUrl, setBaseUrl] = useState('https://api.openai.com/v1');
  const [model, setModel] = useState('gpt-4o-mini');
  const [temperature, setTemperature] = useState('0.3');
  const [dailyCap, setDailyCap] = useState('1500');

  // ── گفتگوی زنده (سرور: تلگرام و بله) ──
  const [liveEnabled, setLiveEnabled] = useState(false);
  const [liveMode, setLiveMode] = useState<'auto' | 'online' | 'offline'>('auto');
  const [liveAutoMin, setLiveAutoMin] = useState('20');
  const [liveOfflineMsg, setLiveOfflineMsg] = useState('');
  // تلگرام
  const [tgToken, setTgToken] = useState('');
  const [tgAdmins, setTgAdmins] = useState('');
  const [tgSecret, setTgSecret] = useState('');
  // بله
  const [baleEnabled, setBaleEnabled] = useState(false);
  const [baleToken, setBaleToken] = useState('');
  const [baleAdmins, setBaleAdmins] = useState('');
  const [baleLiveEnabled, setBaleLiveEnabled] = useState(false);
  const [baleNotifyEnabled, setBaleNotifyEnabled] = useState(false);
  const [baleNotifyChat, setBaleNotifyChat] = useState('');

  // ── لاگ و محدودیت ──
  const [logEnabled, setLogEnabled] = useState(true);
  const [logDays, setLogDays] = useState('90');
  const [ratePerMin, setRatePerMin] = useState('30');

  // ── آمار و ابزارها ──
  const [stats, setStats] = useState<NotifbotStats | null>(null);
  const [resyncing, setResyncing] = useState(false);
  const [testingLlm, setTestingLlm] = useState(false);
  const [llmMsg, setLlmMsg] = useState('');
  const [tgBusy, setTgBusy] = useState(false);
  const [tgMsg, setTgMsg] = useState('');
  const [baleBusy, setBaleBusy] = useState(false);
  const [baleMsg, setBaleMsg] = useState('');
  const [baleInfo, setBaleInfo] = useState<BaleTestResult | null>(null);
  const [leads, setLeads] = useState<NotifbotLead[]>([]);
  const [logs, setLogs] = useState<NotifbotChatLog[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api.getAdminSettings()
      .then((s) => {
        if (cancelled) return;
        const str = (v: unknown) => (v == null ? '' : String(v));
        const bool = (v: unknown) => v === true;
        if (typeof s.notifbot_enabled === 'boolean') setEnabled(s.notifbot_enabled);
        if (s.notifbot_bot_name != null) setBotName(str(s.notifbot_bot_name));
        if (s.notifbot_title != null) setTitle(str(s.notifbot_title));
        if (s.notifbot_subtitle != null) setSubtitle(str(s.notifbot_subtitle));
        if (s.notifbot_welcome != null) setWelcome(str(s.notifbot_welcome));
        if (s.notifbot_color != null) setColor(str(s.notifbot_color));
        if (s.notifbot_icon != null) setIcon(str(s.notifbot_icon));
        if (s.notifbot_position === 'left' || s.notifbot_position === 'right') setPosition(s.notifbot_position);
        if (s.notifbot_offset_x != null) setOffsetX(str(s.notifbot_offset_x));
        if (s.notifbot_offset_y != null) setOffsetY(str(s.notifbot_offset_y));
        if (typeof s.notifbot_hide_mobile === 'boolean') setHideMobile(s.notifbot_hide_mobile);
        if (typeof s.notifbot_tip_enabled === 'boolean') setTipEnabled(s.notifbot_tip_enabled);
        if (s.notifbot_exclude != null) setExclude(str(s.notifbot_exclude));
        if (s.notifbot_phone != null) setPhone(str(s.notifbot_phone));
        if (s.notifbot_whatsapp != null) setWhatsapp(str(s.notifbot_whatsapp));

        if (s.notifbot_store_name != null) setStoreName(str(s.notifbot_store_name));
        if (s.notifbot_address != null) setAddress(str(s.notifbot_address));
        if (s.notifbot_hours_text != null) setHoursText(str(s.notifbot_hours_text));
        if (s.notifbot_map_url != null) setMapUrl(str(s.notifbot_map_url));
        if (s.notifbot_extra_rules != null) setExtraRules(str(s.notifbot_extra_rules));
        if (s.notifbot_kb_manual != null) setKbManual(str(s.notifbot_kb_manual));
        if (typeof s.notifbot_include_products === 'boolean') setIncludeProducts(s.notifbot_include_products);
        if (typeof s.notifbot_include_blog === 'boolean') setIncludeBlog(s.notifbot_include_blog);
        if (typeof s.notifbot_llm_enabled === 'boolean') setLlmEnabled(s.notifbot_llm_enabled);
        if (s.notifbot_api_key != null) setApiKey(str(s.notifbot_api_key));
        if (s.notifbot_base_url != null) setBaseUrl(str(s.notifbot_base_url));
        if (s.notifbot_model != null) setModel(str(s.notifbot_model));
        if (s.notifbot_temperature != null) setTemperature(str(s.notifbot_temperature));
        if (s.notifbot_daily_cap != null) setDailyCap(str(s.notifbot_daily_cap));

        if (typeof s.notifbot_live_enabled === 'boolean') setLiveEnabled(s.notifbot_live_enabled);
        if (s.notifbot_live_mode === 'online' || s.notifbot_live_mode === 'offline' || s.notifbot_live_mode === 'auto') setLiveMode(s.notifbot_live_mode);
        if (s.notifbot_live_auto_min != null) setLiveAutoMin(str(s.notifbot_live_auto_min));
        if (s.notifbot_live_offline_msg != null) setLiveOfflineMsg(str(s.notifbot_live_offline_msg));
        if (s.notifbot_tg_token != null) setTgToken(str(s.notifbot_tg_token));
        if (s.notifbot_tg_admins != null) setTgAdmins(str(s.notifbot_tg_admins));
        if (s.notifbot_tg_secret != null) setTgSecret(str(s.notifbot_tg_secret));
        if (typeof s.notifbot_bale_enabled === 'boolean') setBaleEnabled(s.notifbot_bale_enabled);
        if (s.notifbot_bale_token != null) setBaleToken(str(s.notifbot_bale_token));
        if (s.notifbot_bale_admins != null) setBaleAdmins(str(s.notifbot_bale_admins));
        if (typeof s.notifbot_bale_live_enabled === 'boolean') setBaleLiveEnabled(s.notifbot_bale_live_enabled);
        if (typeof s.notifbot_bale_notify_enabled === 'boolean') setBaleNotifyEnabled(s.notifbot_bale_notify_enabled);
        if (s.notifbot_bale_notify_chat != null) setBaleNotifyChat(str(s.notifbot_bale_notify_chat));

        if (typeof s.notifbot_log_enabled === 'boolean') setLogEnabled(s.notifbot_log_enabled);
        if (s.notifbot_log_days != null) setLogDays(str(s.notifbot_log_days));
        if (s.notifbot_rate_per_min != null) setRatePerMin(str(s.notifbot_rate_per_min));
      })
      .catch(() => setLoadError('بارگذاری تنظیمات ممکن نشد؛ مقادیر پیش‌فرض نمایش داده می‌شود.'))
      .finally(() => setLoading(false));
    api.notifbotStats().then((st) => !cancelled && setStats(st)).catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (tab !== 'texts') return;
    setLeadsLoading(true);
    Promise.all([
      api.notifbotLeads().then((r) => setLeads(r.leads)).catch(() => {}),
      api.notifbotChatLogs(20).then((r) => setLogs(r.logs)).catch(() => {}),
    ]).finally(() => setLeadsLoading(false));
  }, [tab]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.saveAdminSettings({
        notifbot_enabled: enabled,
        notifbot_bot_name: botName.trim() || 'فروشندهٔ بی‌نظیر',
        notifbot_title: title.trim() || 'فروشندهٔ بی‌نظیر',
        notifbot_subtitle: subtitle.trim(),
        notifbot_welcome: welcome.trim(),
        notifbot_color: /^#[0-9a-f]{6}$/i.test(color.trim()) ? color.trim().toUpperCase() : '#008B72',
        notifbot_icon: icon,
        notifbot_position: position,
        notifbot_offset_x: Math.max(0, Math.min(200, Number(offsetX) || 0)),
        notifbot_offset_y: Math.max(0, Math.min(200, Number(offsetY) || 0)),
        notifbot_hide_mobile: hideMobile,
        notifbot_tip_enabled: tipEnabled,
        notifbot_exclude: exclude,
        notifbot_phone: phone.trim(),
        notifbot_whatsapp: whatsapp.trim(),
        notifbot_store_name: storeName.trim(),
        notifbot_address: address.trim(),
        notifbot_hours_text: hoursText.trim(),
        notifbot_map_url: mapUrl.trim(),
        notifbot_extra_rules: extraRules,
        notifbot_kb_manual: kbManual,
        notifbot_include_products: includeProducts,
        notifbot_include_blog: includeBlog,
        notifbot_llm_enabled: llmEnabled,
        notifbot_api_key: apiKey.trim(),
        notifbot_base_url: baseUrl.trim() || 'https://api.openai.com/v1',
        notifbot_model: model.trim() || 'gpt-4o-mini',
        notifbot_temperature: Math.max(0, Math.min(2, Number(temperature) || 0.3)),
        notifbot_daily_cap: Math.max(0, Number(dailyCap) || 0),
        notifbot_live_enabled: liveEnabled,
        notifbot_live_mode: liveMode,
        notifbot_live_auto_min: Math.max(1, Math.min(240, Number(liveAutoMin) || 20)),
        notifbot_live_offline_msg: liveOfflineMsg.trim(),
        notifbot_tg_token: tgToken.trim(),
        notifbot_tg_admins: tgAdmins.trim(),
        notifbot_tg_secret: tgSecret.trim(),
        notifbot_bale_enabled: baleEnabled,
        notifbot_bale_token: baleToken.trim(),
        notifbot_bale_admins: baleAdmins.trim(),
        notifbot_bale_live_enabled: baleLiveEnabled,
        notifbot_bale_notify_enabled: baleNotifyEnabled,
        notifbot_bale_notify_chat: baleNotifyChat.trim(),
        notifbot_log_enabled: logEnabled,
        notifbot_log_days: Math.max(7, Math.min(365, Number(logDays) || 90)),
        notifbot_rate_per_min: Math.max(5, Math.min(120, Number(ratePerMin) || 30)),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
      api.notifbotStats().then(setStats).catch(() => {});
    } catch {
      alert('ذخیره تنظیمات ناموفق بود');
    } finally {
      setSaving(false);
    }
  };

  const doResync = async () => {
    setResyncing(true);
    try {
      const r = await api.notifbotResync();
      alert(r.message || 'همگام‌سازی انجام شد');
      api.notifbotStats().then(setStats).catch(() => {});
    } catch {
      alert('همگام‌سازی دانش ناموفق بود');
    } finally {
      setResyncing(false);
    }
  };

  const doTestLlm = async () => {
    setTestingLlm(true);
    setLlmMsg('');
    try {
      const r = await api.notifbotTestLlm();
      setLlmMsg(r.ok ? '✅ اتصال به هوش مصنوعی برقرار است.' : `⚠️ اتصال ناموفق: ${r.error ?? 'پاسخ نامعتبر'}`);
    } catch {
      setLlmMsg('⚠️ تست اتصال ناموفق بود');
    } finally {
      setTestingLlm(false);
    }
  };

  const doSetTgWebhook = async () => {
    setTgBusy(true);
    setTgMsg('');
    try {
      const r = await api.notifbotSetTelegramWebhook();
      setTgMsg(r.ok ? `✅ وبهوک تلگرام ثبت شد (${r.username ?? 'ok'}).` : `⚠️ ${r.error ?? 'خطا در ثبت وبهوک'}`);
    } catch {
      setTgMsg('⚠️ ثبت وبهوک تلگرام ناموفق بود');
    } finally {
      setTgBusy(false);
    }
  };

  const doSetBaleWebhook = async () => {
    setBaleBusy(true);
    setBaleMsg('');
    try {
      const r = await api.notifbotSetBaleWebhook();
      setBaleMsg(r.ok ? `✅ وبهوک بله ثبت شد (${r.username ?? 'ok'}).` : `⚠️ ${r.error ?? 'خطا در ثبت وبهوک'}`);
      api.notifbotTestBale().then(setBaleInfo).catch(() => {});
    } catch {
      setBaleMsg('⚠️ ثبت وبهوک بله ناموفق بود (آدرس باید https و روی پورت ۴۴۳ یا ۸۸ باشد)');
    } finally {
      setBaleBusy(false);
    }
  };

  const doTestBale = async () => {
    setBaleBusy(true);
    setBaleMsg('');
    try {
      const r = await api.notifbotTestBale();
      setBaleInfo(r);
      setBaleMsg(r.ok ? `✅ اتصال برقرار است — بازوی @${r.username ?? ''}` : `⚠️ ${r.error ?? 'اتصال ناموفق'}`);
    } catch {
      setBaleMsg('⚠️ تست اتصال بله ناموفق بود');
    } finally {
      setBaleBusy(false);
    }
  };

  const markLeadDone = async (id: number) => {
    try {
      await api.notifbotLeadDone(id);
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status: 'done' } : l)));
    } catch {
      alert('ثبت انجام‌شدن سرنخ ناموفق بود');
    }
  };

  const Input = ({ value, onChange, placeholder, dir, type = 'text' }: any) => (
    <input type={type} value={value} onChange={(e: any) => onChange(e.target.value)} placeholder={placeholder} dir={dir}
      className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
  );
  const SecretInput = ({ value, onChange, placeholder, show, onToggle }: any) => (
    <div className="flex items-center gap-2">
      <input type={show ? 'text' : 'password'} value={value} onChange={(e: any) => onChange(e.target.value)} placeholder={placeholder} dir="ltr"
        autoComplete="new-password"
        className="flex-1 bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm font-mono focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
      <button type="button" onClick={onToggle} className="p-2.5 rounded-xl border-2 border-gray-100 text-gray-400 hover:text-teal-600 hover:border-teal-200 transition-colors" aria-label={show ? 'پنهان کردن' : 'نمایش'}>
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
  const Toggle = ({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) => (
    <label className="flex items-center gap-3 cursor-pointer select-none py-2">
      <div className={`w-11 h-6 rounded-full relative transition-colors ${value ? 'bg-teal-500' : 'bg-gray-200'}`} onClick={() => onChange(!value)}>
        <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${value ? 'right-0.5' : 'left-0.5'}`} />
      </div>
      <span className="text-sm font-bold text-gray-700">{label}</span>
    </label>
  );

  const tabs: { id: Tab; label: string; icon: any }[] = [
    { id: 'widget', label: 'ربات و ظاهر', icon: Bot },
    { id: 'sales', label: 'فروشندهٔ بی‌نظیر', icon: Brain },
    { id: 'telegram', label: 'گفتگوی زنده — تلگرام', icon: Radio },
    { id: 'bale', label: 'بازوی بله', icon: Send },
    { id: 'texts', label: 'سرنخ‌ها و لاگ', icon: ClipboardList },
  ];

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[40vh] text-gray-400">
        <Loader2 size={28} className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-black text-gray-800 flex items-center gap-2"><BaggageClaim className="text-teal-600" /> فروشندهٔ بی‌نظیر</h1>
          <p className="text-xs text-gray-500 mt-1">ربات فروش و مشاورهٔ خرید «نوتیف بات» — تنظیمات حرفه‌ای، منسجم و امن (همهٔ کلیدها محرمانه می‌مانند)</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-500 disabled:opacity-60 text-white text-sm font-black rounded-xl px-6 py-3 transition-colors shadow-lg shadow-teal-600/20"
        >
          {saving ? <Loader2 size={17} className="animate-spin" /> : saved ? <Check size={17} /> : <Save size={17} />}
          {saving ? 'در حال ذخیره…' : saved ? 'ذخیره شد ✅' : 'ذخیره تنظیمات'}
        </button>
      </div>

      {loadError && (
        <div className="mb-4 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">{loadError}</div>
      )}

      {/* ── آمار سریع ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { label: 'تکه‌های دانش', value: stats ? faNum(stats.chunks) : '—', sub: stats ? `${faNum(stats.posts)} پست/محصول` : '' },
          { label: 'هوش مصنوعی', value: stats ? (stats.llm_ready ? 'فعال' : 'آفلاین') : '—', sub: 'LM سازگار با OpenAI' },
          { label: 'سرنخ جدید', value: stats ? faNum(stats.leads_new) : '—', sub: 'درخواست تماس ثبت‌شده' },
          { label: 'گفتگوها (۲۴ ساعت)', value: stats ? faNum(stats.chats_24h) : '—', sub: 'لاگ گفتگوهای سایت و بله' },
        ].map((c, i) => (
          <div key={i} className="bg-white border border-gray-100 rounded-2xl px-4 py-3 shadow-sm">
            <p className="text-[11px] text-gray-500">{c.label}</p>
            <p className="text-lg font-black text-gray-800 leading-7 mt-0.5">{c.value}</p>
            <p className="text-[10px] text-gray-400">{c.sub}</p>
          </div>
        ))}
      </div>

      {/* ── تب‌ها ── */}
      <div className="flex flex-wrap gap-2 mb-4 border-b border-gray-100 pb-3">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 text-xs font-bold rounded-xl px-3.5 py-2 transition-all ${active ? 'bg-teal-600 text-white shadow-md shadow-teal-600/25' : 'bg-gray-100 text-gray-600 hover:bg-teal-50 hover:text-teal-700'}`}>
              <Icon size={15} /> {t.label}
            </button>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-6 space-y-5">

        {/* ═══════════ ربات و ظاهر ═══════════ */}
        {tab === 'widget' && (<>
          <Toggle value={enabled} onChange={setEnabled} label="فعال‌سازی «فروشندهٔ بی‌نظیر» در سایت" />

          <div className="rounded-2xl border border-teal-100 bg-gradient-to-l from-teal-50/60 to-emerald-50/40 p-5 flex flex-col sm:flex-row items-center gap-5">
            <div className="shrink-0 flex flex-col items-center gap-2">
              <div className="w-16 h-16 rounded-[22px] flex items-center justify-center shadow-lg shadow-emerald-900/20" style={{ background: `linear-gradient(145deg, ${color}, ${color}CC)` }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8">
                  <g dangerouslySetInnerHTML={{ __html: (NOTIFBOT_ICONS.find(i => i.key === icon) ?? NOTIFBOT_ICONS.find(i => i.key === 'bag')!).paths }} />
                </svg>
              </div>
              <span className="text-[11px] font-black text-teal-800 bg-white/80 border border-teal-100 rounded-full px-2.5 py-0.5">{botName || 'فروشندهٔ بی‌نظیر'}</span>
            </div>
            <div className="text-xs text-gray-600 leading-6 flex-1">
              <p className="font-black text-gray-700 mb-1">پیش‌نمایش دکمهٔ گفتگو</p>
              <p>آیکون و رنگ را انتخاب کنید؛ همین دکمه در گوشهٔ سایت برای مشتریان نمایش داده می‌شود. موقعیت: <b>{position === 'right' ? 'راست' : 'چپ'}</b> • آفست: {faNum(offsetX)}px × {faNum(offsetY)}px</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">آیکون دکمه</label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
              {NOTIFBOT_ICONS.map((ic) => {
                const selected = icon === ic.key;
                return (
                  <button key={ic.key} type="button" onClick={() => setIcon(ic.key)} title={ic.label} aria-label={ic.label} aria-pressed={selected}
                    className={`group relative flex flex-col items-center justify-center gap-1 rounded-2xl border-2 py-2.5 transition-all outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${selected ? 'border-teal-500 bg-teal-50 shadow-md shadow-teal-500/20 scale-[1.06]' : 'border-gray-100 bg-gray-50/60 hover:border-teal-200 hover:bg-teal-50/50 hover:-translate-y-0.5'}`}>
                    <span className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: selected ? `linear-gradient(145deg, ${color}, ${color}BB)` : '#e5e7eb' }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke={selected ? '#fff' : '#6b7280'} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                        <g dangerouslySetInnerHTML={{ __html: ic.paths }} />
                      </svg>
                    </span>
                    <span className={`text-[10px] font-bold leading-4 ${selected ? 'text-teal-700' : 'text-gray-500'}`}>{ic.label}</span>
                    {selected && (
                      <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-teal-500 text-white grid place-items-center shadow">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">نام ربات (در گفتگو)</label><Input value={botName} onChange={setBotName} placeholder="فروشندهٔ بی‌نظیر" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">عنوان هدر پنجره</label><Input value={title} onChange={setTitle} placeholder="فروشندهٔ بی‌نظیر" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">زیرعنوان (وضعیت)</label><Input value={subtitle} onChange={setSubtitle} placeholder="مشاور خرید و فروشندهٔ هوشمند فروشگاه نوتیف" /></div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">رنگ اصلی ویجت</label>
              <div className="flex items-center gap-2">
                <input type="color" value={/^#[0-9a-f]{6}$/i.test(color) ? color : '#008B72'} onChange={(e) => setColor(e.target.value.toUpperCase())}
                  className="w-12 h-11 rounded-xl border-2 border-gray-100 bg-white cursor-pointer p-1" aria-label="انتخاب رنگ" />
                <input value={color} onChange={(e) => setColor(e.target.value)} dir="ltr" placeholder="#008B72"
                  className="flex-1 bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm font-mono uppercase focus:border-teal-400 focus:bg-white focus:outline-none transition-all" />
              </div>
            </div>
          </div>

          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">پیام خوش‌آمد</label>
            <textarea value={welcome} onChange={e => setWelcome(e.target.value)} rows={2} placeholder="سلام 💜 من «فروشندهٔ بی‌نظیر»م…"
              className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:bg-white focus:outline-none resize-none" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">موقعیت دکمه</label>
              <select value={position} onChange={(e) => setPosition(e.target.value === 'left' ? 'left' : 'right')}
                className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:outline-none transition-all text-gray-700">
                <option value="right">راست (پیش‌فرض — مناسب RTL)</option>
                <option value="left">چپ</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm font-bold text-gray-700 mb-1.5">آفست افقی (px)</label><Input value={offsetX} onChange={setOffsetX} type="number" dir="ltr" /></div>
              <div><label className="block text-sm font-bold text-gray-700 mb-1.5">آفست عمودی (px)</label><Input value={offsetY} onChange={setOffsetY} type="number" dir="ltr" /></div>
            </div>
          </div>
          <p className="text-[11px] text-gray-400 -mt-3">فاصله از گوشهٔ پایین صفحه؛ حداکثر ۲۰۰ پیکسل. مقدار پیش‌فرض: ۲۲.</p>

          <Toggle value={tipEnabled} onChange={setTipEnabled} label="نمایش «حباب راهنما» کنار دکمه (بعد از ۶ ثانیه)" />
          <Toggle value={hideMobile} onChange={setHideMobile} label="مخفی در موبایل (زیر ۶۴۰ پیکسل)" />

          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">عدم نمایش در این صفحات</label>
            <textarea value={exclude} onChange={e => setExclude(e.target.value)} rows={2} dir="ltr" placeholder={'/cart/*\n/checkout'}
              className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm font-mono focus:border-teal-400 focus:bg-white focus:outline-none resize-none" />
            <p className="text-[11px] text-gray-400 mt-1">هر خط یک مسیر (مثل <code dir="ltr">/cart/*</code>). ستاره = هر چیزی.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">شمارهٔ تماس (دکمهٔ تماس)</label><Input value={phone} onChange={setPhone} dir="ltr" placeholder="0902748429" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">واتساپ (اختیاری)</label><Input value={whatsapp} onChange={setWhatsapp} dir="ltr" placeholder="989027484295" /></div>
          </div>
        </>)}

        {/* ═══════════ فروشندهٔ بی‌نظیر (مغز + دانش + LLM) ═══════════ */}
        {tab === 'sales' && (<>
          <div className="flex items-center gap-2 text-sm font-black text-gray-700"><Store size={17} className="text-teal-600" /> اطلاعات فروشگاه (پایهٔ پاسخ‌ها)</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">نام فروشگاه</label><Input value={storeName} onChange={setStoreName} /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">ساعت کاری (متن)</label><Input value={hoursText} onChange={setHoursText} placeholder="شنبه تا چهارشنبه ۹ تا ۲۱…" /></div>
          </div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">آدرس فروشگاه</label><Input value={address} onChange={setAddress} /></div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">لینک مسیریابی (اختیاری)</label><Input value={mapUrl} onChange={setMapUrl} dir="ltr" placeholder="https://maps.app.goo.gl/…" /></div>

          <div className="flex items-center justify-between gap-3 border-t border-gray-100 pt-4">
            <div className="flex items-center gap-2 text-sm font-black text-gray-700"><Brain size={17} className="text-teal-600" /> هوش مصنوعی (اختیاری — سازگار با OpenAI)</div>
            <Toggle value={llmEnabled} onChange={setLlmEnabled} label="" />
          </div>
          <p className="text-[11px] text-gray-500 -mt-2">اگر خاموش یا بدون کلید باشد، «فروشندهٔ بی‌نظیر» با قوانین داخلی + دانش سایت کار می‌کند و هیچ هزینهٔ API ندارد.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2"><label className="block text-sm font-bold text-gray-700 mb-1.5">کلید API</label>
              <SecretInput value={apiKey} onChange={setApiKey} placeholder="sk-…" show={showApiKey} onToggle={() => setShowApiKey(v => !v)} />
            </div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">آدرس پایه (Base URL)</label><Input value={baseUrl} onChange={setBaseUrl} dir="ltr" placeholder="https://api.openai.com/v1" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">مدل</label><Input value={model} onChange={setModel} dir="ltr" placeholder="gpt-4o-mini" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">دمای خلاقیت (۰ تا ۲)</label><Input value={temperature} onChange={setTemperature} type="number" dir="ltr" /></div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">سقف روزانهٔ پیام</label><Input value={dailyCap} onChange={setDailyCap} type="number" dir="ltr" /></div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={doTestLlm} disabled={testingLlm} className="inline-flex items-center gap-2 text-xs font-bold rounded-xl border-2 border-teal-100 text-teal-700 hover:border-teal-300 hover:bg-teal-50 px-4 py-2 transition-colors">
              {testingLlm ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />} تست اتصال هوش مصنوعی
            </button>
            {llmMsg && <span className="text-xs font-bold text-gray-600">{llmMsg}</span>}
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-gray-100 pt-4">
            <div className="flex items-center gap-2 text-sm font-black text-gray-700"><Sparkles size={17} className="text-teal-600" /> دانش فروشگاه (RAG)</div>
            <button onClick={doResync} disabled={resyncing} className="inline-flex items-center gap-2 text-xs font-bold rounded-xl border-2 border-teal-100 text-teal-700 hover:border-teal-300 hover:bg-teal-50 px-4 py-2 transition-colors">
              {resyncing ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />} همگام‌سازی دانش سایت
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            <Toggle value={includeProducts} onChange={setIncludeProducts} label="محصولات در دانش ربات باشند" />
            <Toggle value={includeBlog} onChange={setIncludeBlog} label="مقالات وبلاگ در دانش ربات باشند" />
          </div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">اطلاعات تکمیلی دستی (متن آزاد — هر پاراگراف یک بخش)</label>
            <textarea value={kbManual} onChange={e => setKbManual(e.target.value)} rows={5} placeholder={'مثلاً:\nضمانت اصالت: همهٔ کالاها با گارانتی معتبر شرکتی عرضه می‌شوند.\nشرایط مرجوعی: تا ۷ روز با فاکتور…'}
              className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-xs leading-6 focus:border-teal-400 focus:bg-white focus:outline-none resize-y" />
            <p className="text-[11px] text-gray-400 mt-1">این متن هم در جستجوی ربات ایندکس می‌شود؛ بعد از ویرایش «همگام‌سازی دانش سایت» را بزن.</p>
          </div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">قوانین اختصاصی فروشگاه (به پرامپت اضافه می‌شود)</label>
            <textarea value={extraRules} onChange={e => setExtraRules(e.target.value)} rows={3} placeholder="مثلاً: دربارهٔ قیمت نهایی «آخر هفته‌ها تماس بگیرید» نگو؛ تخفیف دارد/ندارد را از اطلاعات سایت بخوان."
              className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-xs leading-6 focus:border-teal-400 focus:bg-white focus:outline-none resize-y" />
          </div>
        </>)}

        {/* ═══════════ گفتگوی زنده — تلگرام ═══════════ */}
        {tab === 'telegram' && (<>
          <div className="rounded-xl border border-sky-100 bg-sky-50/60 px-4 py-3 text-xs leading-6 text-sky-900">
            <b>چطور کار می‌کنه؟</b> وقتی مشتری در سایت بخواد با ادمین صحبت کنه، پیامش برای ادمین‌های تلگرام فرستاده می‌شه؛ ادمین روی همون پیام Reply می‌زنه و جواب در همان لحظه برای مشتری نمایش داده می‌شه.
            ادمین با <code dir="ltr">/online</code> <code dir="ltr">/offline</code> <code dir="ltr">/auto</code> وضعیت رو کنترل می‌کنه.
          </div>
          <Toggle value={liveEnabled} onChange={setLiveEnabled} label="فعال‌سازی گفتگوی زنده در سایت (تلگرام و/یا بله)" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">وضعیت ادمین</label>
              <select value={liveMode} onChange={(e) => setLiveMode(e.target.value as any)}
                className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:outline-none transition-all text-gray-700">
                <option value="auto">خودکار (با هر پاسخ ادمین آنلاین می‌شود)</option>
                <option value="online">همیشه آنلاین</option>
                <option value="offline">همیشه آفلاین</option>
              </select>
            </div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">زمان آفلاین‌شدن خودکار (دقیقه)</label><Input value={liveAutoMin} onChange={setLiveAutoMin} type="number" dir="ltr" /></div>
          </div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">پیام آفلاین (به مشتری نمایش داده می‌شود)</label>
            <textarea value={liveOfflineMsg} onChange={e => setLiveOfflineMsg(e.target.value)} rows={2}
              className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm focus:border-teal-400 focus:outline-none resize-none" />
          </div>

          <div className="border-t border-gray-100 pt-4 space-y-4">
            <div className="flex items-center gap-2 text-sm font-black text-gray-700"><Send size={17} className="text-sky-600" /> ربات تلگرام</div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">توکن ربات تلگرام (BotFather)</label>
              <SecretInput value={tgToken} onChange={setTgToken} placeholder="123456:ABC-DEF…" show={showTgToken} onToggle={() => setShowTgToken(v => !v)} />
            </div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">شناسهٔ چت ادمین‌ها (Chat ID — با فاصله یا خط جدید)</label>
              <textarea value={tgAdmins} onChange={e => setTgAdmins(e.target.value)} rows={2} dir="ltr" placeholder="123456789 987654321"
                className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm font-mono focus:border-teal-400 focus:bg-white focus:outline-none resize-none" />
              <p className="text-[11px] text-gray-400 mt-1">برای گرفتن Chat ID: به ربات پیام <code dir="ltr">/id</code> بفرستید (ربات پس از ثبت وبهوک جواب می‌دهد).</p>
            </div>
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">Secret وبهوک (تلگرام خودش چک می‌کند)</label>
              <SecretInput value={tgSecret} onChange={setTgSecret} placeholder="تولید خودکار هنگام ثبت وبهوک" show={showTgSecret} onToggle={() => setShowTgSecret(v => !v)} />
            </div>
            <div className="flex items-center gap-3">
              <button onClick={doSetTgWebhook} disabled={tgBusy} className="inline-flex items-center gap-2 text-xs font-bold rounded-xl border-2 border-sky-100 text-sky-700 hover:border-sky-300 hover:bg-sky-50 px-4 py-2 transition-colors">
                {tgBusy ? <Loader2 size={14} className="animate-spin" /> : <Radio size={14} />} ثبت وبهوک تلگرام
              </button>
              {tgMsg && <span className="text-xs font-bold text-gray-600">{tgMsg}</span>}
            </div>
          </div>
        </>)}

        {/* ═══════════ بازوی بله ═══════════ */}
        {tab === 'bale' && (<>
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 px-4 py-3 text-xs leading-6 text-emerald-900">
            <b>بازوی بله «فروشندهٔ بی‌نظیر»:</b> مشتری همان «فروشندهٔ بی‌نظیر» را داخل اپ بله دارد — با همان دانش، لحن و پیشنهادهای فروش.
            اگر گفتگوی زنده فعال باشد، پیام‌های این ربات هم برای ادمین‌ها ارسال می‌شود؛ دستور <code dir="ltr">/online</code> <code dir="ltr">/offline</code> <code dir="ltr">/auto</code> <code dir="ltr">/status</code> و پاسخ با Reply کار می‌کند.
          </div>

          <div className="flex items-center gap-2 text-sm font-black text-gray-700"><Send size={17} className="text-emerald-600" /> اتصال بازوی بله</div>
          <div><label className="block text-sm font-bold text-gray-700 mb-1.5">توکن بازوی بله (از @botfather بله)</label>
            <SecretInput value={baleToken} onChange={setBaleToken} placeholder="123456789:abcdIuZm…" show={showBaleToken} onToggle={() => setShowBaleToken(v => !v)} />
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <button onClick={doTestBale} disabled={baleBusy} className="inline-flex items-center gap-2 text-xs font-bold rounded-xl border-2 border-emerald-100 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-50 px-4 py-2 transition-colors">
              {baleBusy ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />} تست اتصال
            </button>
            <button onClick={doSetBaleWebhook} disabled={baleBusy} className="inline-flex items-center gap-2 text-xs font-bold rounded-xl border-2 border-emerald-100 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-50 px-4 py-2 transition-colors">
              {baleBusy ? <Loader2 size={14} className="animate-spin" /> : <Radio size={14} />} ثبت وبهوک بله
            </button>
            {baleMsg && <span className="text-xs font-bold text-gray-600">{baleMsg}</span>}
          </div>
          {baleInfo && (
            <div className="text-[11px] leading-6 bg-gray-50 border border-gray-100 rounded-xl px-4 py-3 font-mono text-gray-600" dir="rtl">
              <div>نام بازو: <b>{baleInfo.name || '—'}</b> {baleInfo.username ? <span dir="ltr">(@{baleInfo.username})</span> : null}</div>
              <div className="truncate" dir="ltr">وبهوک: {baleInfo.webhook_url || '(ثبت نشده)'}</div>
              <div>ربات مشتری: {baleInfo.bot_enabled ? 'فعال ✅' : 'غیرفعال'} • گفتگوی زنده: {baleInfo.live_enabled ? 'فعال ✅' : 'غیرفعال'} • اعلان سفارش: {baleInfo.notify_enabled ? 'فعال ✅' : 'غیرفعال'}</div>
            </div>
          )}
          <p className="text-[11px] text-gray-400">ثبت وبهوک، آدرس فعلی سایت را با رمز مسیر تصادفی در بله ثبت می‌کند؛ وبهوک بله فقط HTTPS با پورت ۴۴۳/۸۸ را قبول می‌کند.</p>

          <div className="border-t border-gray-100 pt-4">
            <Toggle value={baleEnabled} onChange={setBaleEnabled} label="مشتریان بتوانند در اپ بله با «فروشندهٔ بی‌نظیر» گفتگو کنند" />
          </div>

          <div className="border-t border-gray-100 pt-4 space-y-4">
            <div className="flex items-center gap-2 text-sm font-black text-gray-700"><PhoneCall size={17} className="text-emerald-600" /> اعلان سفارش به بله</div>
            <Toggle value={baleNotifyEnabled} onChange={setBaleNotifyEnabled} label="مستندات سفارشات جدید/لغوشده برای بازوی فروشگاه ارسال شود" />
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">شناسهٔ چت/کانال اعلان سفارش</label>
              <Input value={baleNotifyChat} onChange={setBaleNotifyChat} dir="ltr" placeholder="123456789 یا g-xxxxxxxxxxxx" />
              <p className="text-[11px] text-gray-400 mt-1">شناسهٔ عددی چت شخصی/گروه یا شناسهٔ کانال بله (با <code dir="ltr">g-</code>). همان «ربات ثبت سفارشات».</p>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4 space-y-4">
            <div className="flex items-center gap-2 text-sm font-black text-gray-700"><Radio size={17} className="text-emerald-600" /> گفتگوی زنده روی بله (ادمین‌ها)</div>
            <Toggle value={baleLiveEnabled} onChange={setBaleLiveEnabled} label="پیام‌های گفتگوی زندهٔ سایت برای ادمین‌های بله هم ارسال شود" />
            <div><label className="block text-sm font-bold text-gray-700 mb-1.5">شناسهٔ چت ادمین‌ها در بله (Chat ID)</label>
              <textarea value={baleAdmins} onChange={e => setBaleAdmins(e.target.value)} rows={2} dir="ltr" placeholder="123456789 987654321"
                className="w-full bg-gray-50/50 border-2 border-gray-100 rounded-xl py-2.5 px-4 text-sm font-mono focus:border-teal-400 focus:bg-white focus:outline-none resize-none" />
              <p className="text-[11px] text-gray-400 mt-1">به بازوی بله پیام <code dir="ltr">/id</code> بفرستید تا شناسه‌تان را ببینید.</p>
            </div>
          </div>
        </>)}

        {/* ═══════════ سرنخ‌ها و لاگ ═══════════ */}
        {tab === 'texts' && (<>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-black text-gray-700"><PhoneCall size={17} className="text-teal-600" /> سرنخ‌های «درخواست تماس»</div>
                {leadsLoading && <Loader2 size={15} className="animate-spin text-gray-400" />}
              </div>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {leads.length === 0 && !leadsLoading && <p className="text-xs text-gray-400 py-6 text-center">هنوز سرنخی ثبت نشده است.</p>}
                {leads.map((l) => (
                  <div key={l.id} className="flex items-center justify-between gap-3 border border-gray-100 rounded-xl px-3 py-2.5 hover:border-teal-200 transition-colors">
                    <div className="min-w-0">
                      <p className="text-xs font-black text-gray-800 truncate">{l.name} <span dir="ltr" className="text-gray-400 font-mono">{l.phone}</span></p>
                      {l.note && <p className="text-[10px] text-gray-500 truncate mt-0.5">{l.note}</p>}
                      <p className="text-[10px] text-gray-400 mt-0.5">{new Date(l.created_at).toLocaleString('fa-IR')}</p>
                    </div>
                    {l.status === 'done' ? (
                      <span className="text-[10px] font-bold text-green-700 bg-green-50 border border-green-200 rounded-full px-2.5 py-1 shrink-0">انجام شد</span>
                    ) : (
                      <button onClick={() => markLeadDone(l.id)} className="text-[10px] font-bold text-teal-700 border border-teal-200 hover:bg-teal-50 rounded-full px-2.5 py-1 shrink-0 transition-colors">انجام شد ✓</button>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-black text-gray-700"><FileText size={17} className="text-teal-600" /> آخرین گفتگوها</div>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {logs.length === 0 && !leadsLoading && <p className="text-xs text-gray-400 py-6 text-center">گفتگویی ثبت نشده است.</p>}
                {logs.map((l) => (
                  <div key={l.id} className="border border-gray-100 rounded-xl px-3 py-2.5">
                    <p className="text-[10px] text-gray-400 flex items-center justify-between">
                      <span>{new Date(l.created_at).toLocaleString('fa-IR')}</span>
                      {l.intent && <span className="bg-gray-100 rounded-full px-2 py-0.5 font-mono" dir="ltr">{l.intent}</span>}
                    </p>
                    {l.user_msg && <p className="text-[11px] text-gray-700 leading-5 mt-1 line-clamp-2"><b>مشتری:</b> {l.user_msg}</p>}
                    {l.bot_msg && <p className="text-[11px] text-gray-500 leading-5 line-clamp-2"><b>ربات:</b> {l.bot_msg}</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4 space-y-4">
            <div className="flex items-center gap-2 text-sm font-black text-gray-700"><Trash2 size={17} className="text-teal-600" /> لاگ و محدودیت نرخ</div>
            <Toggle value={logEnabled} onChange={setLogEnabled} label="ذخیرهٔ لاگ گفتگوها (برای بهبود فروش)" />
            <div className="grid grid-cols-2 gap-5">
              <div><label className="block text-sm font-bold text-gray-700 mb-1.5">نگهداری لاگ (روز)</label><Input value={logDays} onChange={setLogDays} type="number" dir="ltr" /></div>
              <div><label className="block text-sm font-bold text-gray-700 mb-1.5">حداکثر پیام در دقیقه برای هر IP</label><Input value={ratePerMin} onChange={setRatePerMin} type="number" dir="ltr" /></div>
            </div>
          </div>
        </>)}
      </div>

      <p className="flex items-start gap-2 text-[11px] text-gray-400 mt-4 leading-6">
        <Info size={13} className="mt-0.5 shrink-0" />
        توکن‌ها و کلیدها هرگز در پاسخ عمومی سایت قرار نمی‌گیرند؛ فقط برای ادمین برگردانده می‌شوند. «فروشندهٔ بی‌نظیر» ثبت سفارش را انجام نمی‌دهد — مشتری خرید را در سایت تکمیل می‌کند یا همکاران تماس می‌گیرند.
      </p>
    </div>
  );
}
