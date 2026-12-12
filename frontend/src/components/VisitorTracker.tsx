"use client";

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const SESSION_KEY = 'notif_session';
const DWELL_CAP_MS = 7_200_000; // حداکثر ۲ ساعت

/** شناسهٔ نشست تصادفی و یکتا برای شمارش بازدیدکننده‌ها (بدون نیاز به لاگین) */
function sessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_KEY);
    if (existing && /^[A-Za-z0-9_-]{8,64}$/.test(existing)) return existing;
    const fresh =
      (typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID().replace(/-/g, '')
        : Math.random().toString(36).slice(2) + Date.now().toString(36));
    localStorage.setItem(SESSION_KEY, fresh);
    return fresh;
  } catch {
    return 'anon' + Math.random().toString(36).slice(2, 10);
  }
}

function postDwell(path: string, session: string, ms: number) {
  const capped = Math.max(0, Math.min(Math.round(ms), DWELL_CAP_MS));
  if (capped < 1000) return; // کمتر از ۱ ثانیه ارزش ثبت ندارد
  const body = JSON.stringify({ path, session, ms: capped });
  try {
    if (typeof navigator !== 'undefined' && 'sendBeacon' in navigator) {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon('/api/v1/analytics/dwell', blob)) return;
    }
  } catch { /* sendBeacon در دسترس نیست → fetch keepalive */ }
  fetch('/api/v1/analytics/dwell', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {});
}

/**
 * شمارندهٔ بازدید/زمان ماندگاری استورفرانت — فقط سمت مشتری اجرا می‌شود.
 * به ازای هر تغییر مسیر: یک POST /analytics/track؛ هنگام خروج/مخفی‌شدن تب: POST /analytics/dwell.
 */
export default function VisitorTracker() {
  const pathname = usePathname() ?? '/';
  const enterAtRef = useRef<number>(Date.now());
  const sentForRef = useRef<string>('');

  // ثبت بازدید هر مسیر
  useEffect(() => {
    const session = sessionId();
    enterAtRef.current = Date.now();
    sentForRef.current = '';
    fetch('/api/v1/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path: pathname, session, referrer: document.referrer || '' }),
      keepalive: true,
    }).catch(() => { /* آفلاین → نادیده */ });

    // ارسال دول‌تایم هنگام خروج از صفحه/تب
    const flush = () => {
      if (sentForRef.current === pathname) return;
      sentForRef.current = pathname;
      postDwell(pathname, session, Date.now() - enterAtRef.current);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', flush);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      flush(); // تغییر مسیر → دول‌تایم صفحهٔ قبلی ثبت شود
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('beforeunload', flush);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [pathname]);

  return null;
}
