'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

const LOADER_ID = 'notifbot-widget-loader';
const HOST_ID = 'notifbot-root';

/** مسیرهای fnmatch-مانند (با *) که نباید ویجت در آن‌ها دیده شود */
function escapeRe(x: string): string {
  return x.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
}

function pathExcluded(exclude: string, pathname: string): boolean {
  const path = ('/' + pathname.replace(/^\/+/, '')).toLowerCase();
  return exclude
    .split(/[\r\n,]+/)
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean)
    .some((rule) => {
      const pattern = '/' + rule.replace(/^\/+/, '');
      const re = new RegExp('^' + pattern.split('*').map(escapeRe).join('.*') + '$');
      return re.test(path);
    });
}

const bool = (v: unknown, dflt: boolean) =>
  v === undefined || v === null ? dflt : v === true || v === 'true' || v === '1' || v === 1;
const num = (v: unknown, dflt: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : dflt;
};
const str = (v: unknown, dflt = '') => (v === undefined || v === null ? dflt : String(v));

/**
 * لودر «فروشندهٔ بی‌نظیر» (نوتیف بات) — تنظیمات ویجت را از /api/v1/notifbot/config می‌گیرد،
 * window.NotifBotConfig را می‌سازد و اسکریپت Shadow DOM را یک‌بار تزریق می‌کند.
 * در صفحاتی که مسیرشان در «عدم نمایش» باشد، ویجت مخفی/تزریق‌نشده می‌ماند.
 */
export default function NotifBot() {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const cfgRef = useRef<Record<string, unknown> | null>(null);

  // یک‌بار: دریافت تنظیمات عمومی
  useEffect(() => {
    let cancelled = false;
    fetch('/api/v1/notifbot/config', { credentials: 'same-origin', cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (cancelled) return;
        cfgRef.current = (cfg ?? { enabled: false }) as Record<string, unknown>;
        setReady(true);
      })
      .catch(() => {
        if (cancelled) return;
        cfgRef.current = { enabled: false };
        setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // تزریق/مخفی‌سازی ویجت بر اساس مسیر (بدون teardown — چت کاربر حفظ می‌شود)
  useEffect(() => {
    if (!ready) return;
    const cfg = cfgRef.current ?? {};
    const enabled = cfg.enabled !== false;
    const excluded = !!cfg.exclude && pathExcluded(String(cfg.exclude), pathname || '/');
    const host = document.getElementById(HOST_ID);

    if (enabled && !excluded) {
      if (!host) {
        const isMobile = window.matchMedia('(max-width: 767px)').matches;
        (window as unknown as { NotifBotConfig?: Record<string, unknown> }).NotifBotConfig = {
          api: '/api/v1/notifbot',
          title: str(cfg.title, 'فروشندهٔ بی‌نظیر'),
          subtitle: str(cfg.subtitle, 'مشاور خرید و فروشندهٔ هوشمند فروشگاه نوتیف'),
          botName: str(cfg.botName, 'فروشندهٔ بی‌نظیر'),
          color: str(cfg.color, '#008B72'),
          icon: str(cfg.icon, 'bot'),
          welcome: str(cfg.welcome, 'سلام 💜 من فروشندهٔ بی‌نظیر هستم. چطور می‌تونم کمکت کنم؟'),
          position: str(cfg.position, 'right'),
          offsetX: num(cfg.offsetX, 22),
          // روی موبایل دکمه بالای منوی پایین شناور قرار می‌گیرد
          offsetY: isMobile ? Math.max(84, num(cfg.offsetY, 22)) : num(cfg.offsetY, 22),
          hideMobile: bool(cfg.hideMobile, false),
          exclude: str(cfg.exclude, ''),
          tip: bool(cfg.tip, true),
          phone: str(cfg.phone, ''),
          whatsapp: str(cfg.whatsapp, ''),
          live: bool(cfg.live, false),
          liveOnline: bool(cfg.liveOnline, false),
          liveOffline: str(cfg.liveOffline, ''),
          userName: str(cfg.userName, ''),
        };
        if (!document.getElementById(LOADER_ID)) {
          const s = document.createElement('script');
          s.id = LOADER_ID;
          s.src = '/notifbot/widget.js';
          s.defer = true;
          document.body.appendChild(s);
        }
      } else {
        host.style.display = '';
      }
    } else if (host) {
      host.style.display = 'none';
    }
  }, [ready, pathname]);

  return null;
}
