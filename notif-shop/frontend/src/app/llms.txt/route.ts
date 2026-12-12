/**
 * /llms.txt — راهنمای ماشینی فروشگاه برای موتورهای پاسخ‌گو (GEO).
 * محتوا از «سئو تکنیکال» قابل تغییر است؛ اگر خالی باشد پیش‌فرض سرو می‌شود.
 */
import { DEFAULT_LLMS_TXT } from '@/lib/seoDefaults';

export const dynamic = 'force-dynamic';

const API = process.env.API_INTERNAL_URL ?? 'http://localhost:8000';

async function fetchCustomLlms(): Promise<string> {
  try {
    const r = await fetch(`${API}/api/v1/seo/public`, { cache: 'no-store' });
    if (!r.ok) return '';
    const data = (await r.json()) as { llms_txt?: string };
    return (data.llms_txt ?? '').trim();
  } catch {
    return '';
  }
}

export async function GET() {
  const custom = await fetchCustomLlms();
  const body = custom ? `${custom}\n` : DEFAULT_LLMS_TXT;
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  });
}
