/**
 * /robots.txt — وقتی «پنهان‌سازی سایت از موتورهای جستجو» در تنظیمات ادمین فعال باشد:
 *   User-agent: * / Disallow: /   (و نقشهٔ سایت خالی می‌شود)
 * در غیر این صورت متن سفارشی «سئو تکنیکال» یا پیش‌فرض پروژه سرو می‌شود.
 * دینامیک — تغییر پنل حداکثر ظرف چند دقیقه اعمال می‌شود.
 */
import { DEFAULT_ROBOTS_TXT } from '@/lib/seoDefaults';
import { getSiteNoIndex } from '@/lib/siteSettings';

export const dynamic = 'force-dynamic';

const API = process.env.API_INTERNAL_URL ?? 'http://localhost:8000';

async function fetchCustomRobots(): Promise<string> {
  try {
    const r = await fetch(`${API}/api/v1/seo/public`, { cache: 'no-store' });
    if (!r.ok) return '';
    const data = (await r.json()) as { robots_txt?: string };
    return (data.robots_txt ?? '').trim();
  } catch {
    return '';
  }
}

export async function GET() {
  if (await getSiteNoIndex()) {
    return new Response('User-agent: *\nDisallow: /\n', {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'public, max-age=60, s-maxage=60',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    });
  }
  const custom = await fetchCustomRobots();
  const body = custom ? `${custom}\n` : DEFAULT_ROBOTS_TXT;
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  });
}
