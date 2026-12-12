"use client";

import { useEffect, useRef, useState } from 'react';
import { CalendarDays, ChevronRight, ChevronLeft, X, Clock3 } from 'lucide-react';
import { toJalaali, toGregorian, isValidJalaaliDate } from 'jalaali-js';
import { toFaDigits } from '@/lib/jalali';

const MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
const WEEKDAYS = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'];
const WEEKDAY_FA: Record<number, string> = {
  0: 'یکشنبه', 1: 'دوشنبه', 2: 'سه‌شنبه', 3: 'چهارشنبه', 4: 'پنجشنبه', 5: 'جمعه', 6: 'شنبه',
};
const pad2 = (n: number) => String(n).padStart(2, '0');

/** ISO «2025-12-06» یا «2025-12-06T23:59» → اجزای شمسی؛ نامعتبر → null */
function parseValue(v: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec((v || '').trim());
  if (!m) return null;
  const y = Number(m[1]); const mo = Number(m[2]); const d = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  const j = toJalaali(y, mo, d);
  return { jy: j.jy, jm: j.jm, jd: j.jd, hh: m[4] !== undefined ? Number(m[4]) : 23, mm: m[5] !== undefined ? Number(m[5]) : 59 };
}

/** تعداد روزهای ماه شمسی (اسفند در سال‌های کبیسه ۳۰ روز است) */
function daysInJalaliMonth(jy: number, jm: number): number {
  if (jm <= 6) return 31;
  if (jm <= 11) return 30;
  return isValidJalaaliDate(jy, 12, 30) ? 30 : 29;
}

/** اجزای شمسی → ISO (تاریخ یا تاریخ+زمان محلی) */
function buildIso(jy: number, jm: number, jd: number, withTime: boolean, hh: number, mm: number): string {
  const g = toGregorian(jy, jm, jd);
  const date = `${g.gy}-${pad2(g.gm)}-${pad2(g.gd)}`;
  return withTime ? `${date}T${pad2(hh)}:${pad2(mm)}` : date;
}

/** نام روز هفتهٔ تاریخ شمسی */
function weekdayFa(jy: number, jm: number, jd: number): string {
  const g = toGregorian(jy, jm, jd);
  return WEEKDAY_FA[new Date(g.gy, g.gm - 1, g.gd).getDay()];
}

/** آفست اولین روز ماه در هفتهٔ ایرانی (شروع از شنبه) */
function firstWeekdayOffset(jy: number, jm: number): number {
  const g = toGregorian(jy, jm, 1);
  const jsDay = new Date(g.gy, g.gm - 1, g.gd).getDay(); // 0=یکشنبه … 6=شنبه
  return (jsDay + 1) % 7; // شنبه=0 … جمعه=6
}

export interface ShamsiDatePickerProps {
  value: string;                    // ISO یا خالی
  onChange: (iso: string) => void;
  mode?: 'date' | 'datetime';
  placeholder?: string;
  className?: string;
}

/**
 * ورودی تاریخ شمسی با تقویم کشویی — «۱۲ آذر ۱۴۰۴» نمایش داده می‌شود و
 * مقدار ذخیره‌شده ISO (سازگار با بک‌اند Django) است. `mode="datetime"` ساعت/دقیقه هم می‌گیرد.
 */
export default function ShamsiDatePicker({ value, onChange, mode = 'date', placeholder = 'انتخاب تاریخ', className = '' }: ShamsiDatePickerProps) {
  const withTime = mode === 'datetime';
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const parsed = parseValue(value);
  const todayJ = toJalaali(new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate());
  const [view, setView] = useState(() => (parsed ? { jy: parsed.jy, jm: parsed.jm } : { jy: todayJ.jy, jm: todayJ.jm }));

  // با باز شدن، نمای تقویم را با مقدار فعلی هماهنگ کن
  useEffect(() => {
    if (open && parsed) setView({ jy: parsed.jy, jm: parsed.jm });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // بستن با کلیک بیرون
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  const hh = parsed?.hh ?? 23;
  const mm = parsed?.mm ?? 59;

  const navMonth = (delta: -1 | 1) => {
    setView((v) => {
      let jm = v.jm + delta;
      let jy = v.jy;
      if (jm < 1) { jm = 12; jy -= 1; }
      if (jm > 12) { jm = 1; jy += 1; }
      return { jy, jm };
    });
  };

  const pickDay = (jd: number) => {
    onChange(buildIso(view.jy, view.jm, jd, withTime, hh, mm));
    if (!withTime) setOpen(false);
  };

  const setTime = (nextHh: number, nextMm: number) => {
    if (!parsed) {
      onChange(buildIso(todayJ.jy, todayJ.jm, todayJ.jd, true, nextHh, nextMm));
      return;
    }
    onChange(buildIso(parsed.jy, parsed.jm, parsed.jd, true, nextHh, nextMm));
  };

  const reset = () => onChange('');

  const display = parsed
    ? `${weekdayFa(parsed.jy, parsed.jm, parsed.jd)} ${toFaDigits(`${parsed.jy}/${pad2(parsed.jm)}/${pad2(parsed.jd)}`)}${withTime ? ` — ساعت ${toFaDigits(`${pad2(hh)}:${pad2(mm)}`)}` : ''}`
    : '';

  const dim = daysInJalaliMonth(view.jy, view.jm);
  const offset = firstWeekdayOffset(view.jy, view.jm);

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      {/* ─── دکمهٔ بازکننده ─── */}
      <div className="flex items-stretch gap-1.5">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="dialog"
          aria-expanded={open}
          className={`flex-1 min-w-0 flex items-center gap-2 bg-gray-50/50 border-2 rounded-xl py-2.5 px-3 text-sm transition-all text-right ${open ? 'border-teal-400 bg-white ring-2 ring-teal-100' : 'border-gray-100 hover:border-teal-200'}`}
        >
          <CalendarDays size={17} className="text-teal-600 shrink-0" />
          {display
            ? <span className="font-bold text-gray-800 truncate">{display}</span>
            : <span className="text-gray-400">{placeholder}</span>}
        </button>
        {value && (
          <button type="button" onClick={reset} aria-label="پاک کردن" title="پاک کردن"
            className="w-10 shrink-0 flex items-center justify-center rounded-xl border-2 border-gray-100 text-gray-400 hover:text-red-500 hover:border-red-200 transition-colors">
            <X size={16} />
          </button>
        )}
      </div>

      {/* ─── تقویم بازشونده ─── */}
      {open && (
        <div role="dialog" aria-label="انتخاب تاریخ" className="mt-2 rounded-2xl border border-teal-100 bg-white shadow-xl shadow-teal-900/5 p-3 select-none">
          {/* سربرگ ماه/سال + ناوبری */}
          <div className="flex items-center justify-between mb-2">
            <button type="button" onClick={() => navMonth(1)} aria-label="ماه قبل" className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-teal-50 text-teal-700 transition-colors">
              <ChevronRight size={17} />
            </button>
            <p className="text-sm font-black text-teal-900">{MONTHS[view.jm - 1]} <span className="tabular-nums">{toFaDigits(view.jy)}</span></p>
            <button type="button" onClick={() => navMonth(-1)} aria-label="ماه بعد" className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-teal-50 text-teal-700 transition-colors">
              <ChevronLeft size={17} />
            </button>
          </div>

          {/* ردیف روزهای هفته (شروع از شنبه) */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {WEEKDAYS.map((w) => (
              <span key={w} className="text-center text-[10px] font-black text-gray-400 py-1">{w}</span>
            ))}
          </div>

          {/* خانه‌های روزها */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: offset }).map((_, i) => <span key={`b${i}`} />)}
            {Array.from({ length: dim }, (_, i) => i + 1).map((jd) => {
              const isSelected = parsed?.jy === view.jy && parsed?.jm === view.jm && parsed?.jd === jd;
              const isToday = todayJ.jy === view.jy && todayJ.jm === view.jm && todayJ.jd === jd;
              return (
                <button
                  key={jd}
                  type="button"
                  onClick={() => pickDay(jd)}
                  aria-pressed={isSelected}
                  className={`h-9 rounded-xl text-[12px] font-bold transition-all tabular-nums
                    ${isSelected
                      ? 'bg-teal-600 text-white shadow-md shadow-teal-600/30 scale-105'
                      : isToday
                        ? 'text-teal-700 ring-2 ring-teal-300 bg-teal-50/60 hover:bg-teal-100'
                        : 'text-gray-600 hover:bg-teal-50 hover:text-teal-800'}`}
                >
                  {toFaDigits(jd)}
                </button>
              );
            })}
          </div>

          {/* انتخاب ساعت/دقیقه برای datetime */}
          {withTime && (
            <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2">
              <Clock3 size={15} className="text-teal-600 shrink-0" />
              <span className="text-[11px] font-bold text-gray-500">ساعت:</span>
              <select value={hh} onChange={(e) => setTime(Number(e.target.value), mm)} aria-label="ساعت"
                className="w-14 border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-center tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white" dir="ltr">
                {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{pad2(h)}</option>)}
              </select>
              <span className="text-gray-400 font-black">:</span>
              <select value={mm} onChange={(e) => setTime(hh, Number(e.target.value))} aria-label="دقیقه"
                className="w-14 border border-gray-200 rounded-lg px-2 py-1.5 text-xs text-center tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white" dir="ltr">
                {Array.from({ length: 60 }, (_, m) => <option key={m} value={m}>{pad2(m)}</option>)}
              </select>
              <button type="button" onClick={() => setOpen(false)} className="mr-auto text-[10px] font-black text-white bg-teal-600 hover:bg-teal-700 rounded-lg px-3 py-1.5 transition-colors">
                تأیید
              </button>
            </div>
          )}

          {/* میانبرها */}
          {!withTime && (
            <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between">
              <button type="button" onClick={() => { onChange(buildIso(todayJ.jy, todayJ.jm, todayJ.jd, false, 0, 0)); setOpen(false); }}
                className="text-[10px] font-black text-teal-700 hover:bg-teal-50 rounded-lg px-2.5 py-1.5 transition-colors">
                امروز
              </button>
              <button type="button" onClick={() => { setView({ jy: todayJ.jy, jm: todayJ.jm }); }}
                className="text-[10px] font-bold text-gray-400 hover:text-teal-700 rounded-lg px-2.5 py-1.5 transition-colors">
                برو به ماه جاری
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
