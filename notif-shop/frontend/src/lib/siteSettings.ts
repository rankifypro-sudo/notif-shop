/**
 * آیا ادمین «پنهان‌سازی کل سایت از موتورهای جستجو» (noindex/nofollow) را فعال کرده؟
 *
 * سمت‌سرور خوانده می‌شود (کش حداکثر ~۶۰ ثانیه) و شکست اتصال ⇒ false (ایندکس مجاز)
 * — یعنی خرابی بک‌اند هرگز به‌طور ناگهانی سایت را deindex نمی‌کند.
 */
const API = process.env.API_INTERNAL_URL ?? 'http://localhost:8000';

export async function getSiteNoIndex(): Promise<boolean> {
  try {
    const r = await fetch(`${API}/api/v1/settings/public`, { next: { revalidate: 60 } });
    if (!r.ok) return false;
    const data = (await r.json()) as { site_noindex?: unknown };
    const v = data?.site_noindex;
    return v === true || v === 1 || String(v).trim().toLowerCase() === 'true';
  } catch {
    return false;
  }
}
