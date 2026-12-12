/**
 * /robots.txt — اگر ادمین در «سئو تکنیکال» متن سفارشی ثبت کرده باشد همان سرو می‌شود،
 * وگرنه پیش‌فرض پروژه. (دینامیک — تغییر پنل حداکثر ظرف چند ثانیه اعمال می‌شود)
 */
import { DEFAULT_ROBOTS_TXT } from '@/lib/seoDefaults';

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
  const custom = await fetchCustomRobots();
  const body = custom ? `${custom}\n` : DEFAULT_ROBOTS_TXT;
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  });
}
