'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { MessageCircle, X, Bot, Headset, Send, Loader2, BadgeCheck } from 'lucide-react';
import { api, type ChatMessageItem } from '@/lib/api';

const SESSION_KEY = 'notif_chat_session_v1';
const IDENTITY_KEY = 'notif_chat_identity_v1';

function getSessionKey(): string {
  if (typeof window === 'undefined') return 'serverbuild-session';
  let key = window.localStorage.getItem(SESSION_KEY);
  if (!key) {
    key = window.crypto?.randomUUID?.() ?? `sess-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    window.localStorage.setItem(SESSION_KEY, key);
  }
  return key;
}

function loadIdentity(): { name: string; phone: string } {
  if (typeof window === 'undefined') return { name: '', phone: '' };
  try {
    return JSON.parse(window.localStorage.getItem(IDENTITY_KEY) ?? '{"name":"","phone":""}');
  } catch {
    return { name: '', phone: '' };
  }
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'ai' | 'support'>('ai');
  const [hydrated, setHydrated] = useState(false);

  // هویت کاربر برای پشتیبانی
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [identitySaved, setIdentitySaved] = useState(false);

  // پیام‌ها
  const [aiMessages, setAiMessages] = useState<ChatMessageItem[]>([]);
  const [supportMessages, setSupportMessages] = useState<ChatMessageItem[]>([]);
  const [supportOnline, setSupportOnline] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const sessionKey = hydrated ? getSessionKey() : '';

  useEffect(() => {
    setHydrated(true);
    const identity = loadIdentity();
    setName(identity.name);
    setPhone(identity.phone);
    setIdentitySaved(!!identity.name && !!identity.phone);
  }, []);

  const activeMessages = tab === 'ai' ? aiMessages : supportMessages;

  const scrollToBottom = useCallback(() => {
    window.requestAnimationFrame(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    });
  }, []);

  // بارگذاری تاریخچه هنگام باز شدن پنل
  useEffect(() => {
    if (!open || !sessionKey) return;
    api.getChatMessages(sessionKey, tab)
      .then((res) => {
        if (tab === 'ai') setAiMessages(res.messages);
        else { setSupportMessages(res.messages); setSupportOnline(res.support_online); }
        scrollToBottom();
      })
      .catch(() => { /* تاریخچه اختیاری */ });
  }, [open, tab, sessionKey, scrollToBottom]);

  // اسکرول به پایین با پیام جدید
  useEffect(() => { scrollToBottom(); }, [activeMessages.length, scrollToBottom]);

  // رفرش ادواری پشتیبان (۴ ثانیه) — پاسخ‌های بله از سرور sync می‌شوند
  useEffect(() => {
    if (!open || tab !== 'support' || !sessionKey) return;
    const timer = window.setInterval(() => {
      api.getChatMessages(sessionKey, 'support')
        .then((res) => {
          setSupportOnline(res.support_online);
          setSupportMessages((prev) => (res.messages.length !== prev.length ? res.messages : prev));
        })
        .catch(() => { /* سرویس در دسترس نیست */ });
    }, 4000);
    return () => window.clearInterval(timer);
  }, [open, tab, sessionKey]);

  const saveIdentity = () => {
    if (!name.trim() || !phone.trim()) {
      setError('نام و شمارهٔ تماس را برای اتصال به پشتیبانی وارد کنید');
      return;
    }
    window.localStorage.setItem(IDENTITY_KEY, JSON.stringify({ name: name.trim(), phone: phone.trim() }));
    setIdentitySaved(true);
    setError(null);
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || busy) return;
    if (tab === 'support' && !identitySaved) {
      setError('اول نام و شمارهٔ تماس را ثبت کنید');
      return;
    }
    setInput('');
    setBusy(true);
    setError(null);
    // به‌روزرسانی خوش‌بینانه
    const optimistic: ChatMessageItem = { id: Date.now(), sender: 'user', text, created_at: new Date().toISOString() };
    if (tab === 'ai') setAiMessages((m) => [...m, optimistic]);
    else setSupportMessages((m) => [...m, optimistic]);

    try {
      if (tab === 'ai') {
        const res = await api.sendAiChat(sessionKey, text);
        setAiMessages(res.messages);
      } else {
        const res = await api.sendSupportChat(sessionKey, text, name.trim(), phone.trim());
        setSupportMessages(res.messages);
        setSupportOnline(res.support_online);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ارسال پیام ناموفق بود');
    } finally {
      setBusy(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div dir="rtl" className="fixed bottom-24 sm:bottom-6 left-4 z-40 sm:z-40">
      {/* پنل چت */}
      {open && (
        <div className="absolute bottom-16 left-0 w-[min(92vw,380px)] h-[540px] bg-white rounded-3xl shadow-[0_24px_60px_rgba(0,77,63,0.35)] border border-teal-100 flex flex-col overflow-hidden animate-fade-in-up">
          {/* سربرگ */}
          <div className="bg-gradient-to-l from-teal-800 via-teal-700 to-emerald-700 px-5 py-4 text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center">
                {tab === 'ai' ? <Bot size={20} /> : <Headset size={20} />}
              </span>
              <span>
                <span className="block font-black text-sm">{tab === 'ai' ? 'دستیار فروش نوتیف' : 'پشتیبان آنلاین (بله)'}</span>
                <span className="flex items-center gap-1 text-[10px] text-teal-100/85">
                  <span className={`w-1.5 h-1.5 rounded-full ${tab === 'ai' ? 'bg-emerald-400' : supportOnline ? 'bg-emerald-400' : 'bg-amber-300'} animate-pulse`} />
                  {tab === 'ai' ? 'پاسخ فوری هوش مصنوعی' : supportOnline ? 'متصل به بله — آنلاین' : 'بله متصل نیست — پیام‌ها ثبت می‌شوند'}
                </span>
              </span>
            </div>
            <button onClick={() => setOpen(false)} aria-label="بستن چت" className="p-2 rounded-xl hover:bg-white/10 transition-colors">
              <X size={18} />
            </button>
          </div>

          {/* تب‌ها */}
          <div className="grid grid-cols-2 bg-teal-50/60 p-1.5 gap-1 shrink-0">
            <button
              onClick={() => { setTab('ai'); setError(null); }}
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-2xl text-xs font-black transition-all ${
                tab === 'ai' ? 'bg-white text-teal-800 shadow-sm' : 'text-teal-700/60 hover:text-teal-800'
              }`}
            >
              <Bot size={15} />
              دستیار هوشمند
            </button>
            <button
              onClick={() => { setTab('support'); setError(null); }}
              className={`flex items-center justify-center gap-1.5 py-2.5 rounded-2xl text-xs font-black transition-all ${
                tab === 'support' ? 'bg-white text-teal-800 shadow-sm' : 'text-teal-700/60 hover:text-teal-800'
              }`}
            >
              <Headset size={15} />
              پشتیبان آنلاین
            </button>
          </div>

          {/* ناحیهٔ پیام‌ها */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 bg-[radial-gradient(circle_at_top,rgba(13,148,136,0.05),transparent)]">
            {activeMessages.length === 0 && (
              <div className="text-center py-8">
                <p className="text-3xl mb-2">{tab === 'ai' ? '🤖' : '🎧'}</p>
                <p className="text-xs text-gray-500 leading-6">
                  {tab === 'ai'
                    ? 'سلام! من دستیار فروش نوتیف هستم. دربارهٔ محصولات، قیمت و ارسال بپرسید.'
                    : 'سلام! پیام شما مستقیماً به پشتیبان آنلاین در «بله» می‌رسد؛ روی پاسخ او ری‌پلای بزنید تا در همین‌جا نمایش داده شود.'}
                </p>
              </div>
            )}
            {activeMessages.map((msg) => {
              const mine = msg.sender === 'user';
              return (
                <div key={msg.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[80%] px-3.5 py-2.5 text-xs leading-6 rounded-2xl whitespace-pre-line shadow-sm ${
                      mine
                        ? 'bg-teal-600 text-white rounded-bl-md'
                        : 'bg-white text-gray-700 border border-gray-100 rounded-br-md'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}
            {busy && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-100 rounded-2xl rounded-br-md px-4 py-3 flex items-center gap-1 shadow-sm">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-bounce" style={{ animationDelay: `${i * 150}ms` }} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* فرم هویت پشتیبانی */}
          {tab === 'support' && !identitySaved && (
            <div className="px-4 pb-2 shrink-0 border-t border-teal-50 pt-3 bg-teal-50/30">
              <p className="text-[10px] font-bold text-teal-800 mb-2 flex items-center gap-1"><BadgeCheck size={12} /> برای اتصال به پشتیبانی مشخصات خود را وارد کنید:</p>
              <div className="flex gap-2">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="نام" className="flex-1 border border-teal-100 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white" />
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="شماره تماس" dir="ltr" inputMode="numeric" className="flex-1 border border-teal-100 rounded-xl px-3 py-2 text-xs text-left focus:outline-none focus:ring-2 focus:ring-teal-500 bg-white" />
                <button onClick={saveIdentity} className="bg-teal-600 text-white text-[10px] font-bold px-3 rounded-xl hover:bg-teal-700 transition-colors">ثبت</button>
              </div>
            </div>
          )}

          {error && <p className="px-4 pb-1 text-[10px] font-bold text-red-500 shrink-0">{error}</p>}

          {/* ورودی پیام */}
          <div className="px-3 pb-3 pt-1.5 shrink-0 border-t border-gray-100 bg-white">
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder={tab === 'ai' ? 'سؤال خود را بپرسید…' : 'پیام شما برای پشتیبانی…'}
                aria-label="پیام چت"
                className="flex-1 bg-gray-100 rounded-2xl px-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
              />
              <button
                onClick={sendMessage}
                disabled={busy || !input.trim()}
                aria-label="ارسال پیام"
                className="w-11 h-11 rounded-2xl bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white flex items-center justify-center transition-colors shadow-lg shadow-teal-600/25"
              >
                {busy ? <Loader2 size={17} className="animate-spin" /> : <Send size={17} />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* دکمهٔ شناور */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'بستن چت' : 'باز کردن چت نوتیف'}
        className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-teal-600 via-teal-500 to-emerald-500 hover:from-teal-700 hover:to-emerald-600 text-white shadow-[0_16px_38px_rgba(13,148,136,0.45)] flex items-center justify-center transition-all hover:scale-105 active:scale-95"
      >
        {open ? <X size={24} /> : <MessageCircle size={26} />}
        {!open && <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-yellow-400 border-2 border-white rounded-full" />}
      </button>
    </div>
  );
}
