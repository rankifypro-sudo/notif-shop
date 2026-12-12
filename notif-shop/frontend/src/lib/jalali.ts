// تبدیل تاریخ شمسی ↔ میلادی برای ورودی‌های تاریخ در پنل مدیریت
import { toJalaali, toGregorian, isValidJalaaliDate } from 'jalaali-js';

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

export function toFaDigits(s: string | number): string {
  return String(s).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

export function normalizeDigits(s: string): string {
  return s
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
}

/** «1404/09/15» ← Date (محلی) */
export function toShamsi(date: Date): string {
  const j = toJalaali(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const p = (n: number) => String(n).padStart(2, '0');
  return `${j.jy}/${p(j.jm)}/${p(j.jd)}`;
}

/** «1404/09/15» ← ISO «2025-12-06» (ذخیره‌شده در بک‌اند) */
export function isoToShamsi(iso: string): string {
  if (!iso) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return '';
  const [, y, mo, d] = m;
  const j = toJalaali(Number(y), Number(mo), Number(d));
  const p = (n: number) => String(n).padStart(2, '0');
  return `${j.jy}/${p(j.jm)}/${p(j.jd)}`;
}

/** «1404/09/15» → ISO «2025-12-06»؛ در صورت نامعتبر بودن null */
export function shamsiToIso(input: string): string | null {
  const norm = normalizeDigits(input).trim().replace(/[٫.]/g, '/').replace(/-/g, '/');
  const m = /^(\d{3,4})\/(\d{1,2})\/(\d{1,2})$/.exec(norm);
  if (!m) return null;
  const jy = Number(m[1]); const jm = Number(m[2]); const jd = Number(m[3]);
  if (!isValidJalaaliDate(jy, jm, jd)) return null;
  const g = toGregorian(jy, jm, jd);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${g.gy}-${p(g.gm)}-${p(g.gd)}`;
}

/** «1404/09/15 14:30» → ISO datetime محلی؛ نامعتبر → null */
export function shamsiDateTimeToIso(input: string): string | null {
  const norm = normalizeDigits(input).trim();
  const m = /^(\d{3,4})\/(\d{1,2})\/(\d{1,2})(?:[ T](\d{1,2}):(\d{1,2}))?$/.exec(norm.replace(/-/g, '/'));
  if (!m) return null;
  const dateIso = shamsiToIso(`${m[1]}/${m[2]}/${m[3]}`);
  if (!dateIso) return null;
  const hh = String(Math.min(23, Number(m[4] ?? '23'))).padStart(2, '0');
  const mm = String(Math.min(59, Number(m[5] ?? '59'))).padStart(2, '0');
  return `${dateIso}T${hh}:${mm}:00`;
}

/** ISO datetime → «1404/09/15 14:30» برای نمایش */
export function isoToShamsiDateTime(iso: string): string {
  if (!iso) return '';
  const d = isoToShamsi(iso.slice(0, 10));
  const timePart = iso.length >= 16 ? iso.slice(11, 16) : '';
  return timePart ? `${d} ${timePart}` : d;
}

export function todayShamsi(): string {
  return toShamsi(new Date());
}
