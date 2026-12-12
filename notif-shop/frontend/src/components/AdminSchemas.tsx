/**
 * اسکیماهای JSON-LD که ادمین در «سئو تکنیکال» برای یک بخش تعریف کرده را رندر می‌کند.
 * سمت‌سرور است و فقط اسکیماهای فعال را inject می‌کند (کش ۵ دقیقه).
 */
import { jsonLdScript } from '@/lib/jsonLd';

const API = process.env.API_INTERNAL_URL ?? 'http://localhost:8000';

interface PublicSchema {
  id: string;
  name: string;
  location: string;
  json: unknown;
  is_active: boolean;
}

async function fetchSchemas(location: string): Promise<PublicSchema[]> {
  try {
    const r = await fetch(`${API}/api/v1/seo/public`, { next: { revalidate: 300 } });
    if (!r.ok) return [];
    const data = (await r.json()) as { schemas?: PublicSchema[] };
    return (data.schemas ?? []).filter((s) => s.is_active && s.location === location);
  } catch {
    return [];
  }
}

export default async function AdminSchemas({ location }: { location: string }) {
  const schemas = await fetchSchemas(location);
  if (schemas.length === 0) return null;
  return (
    <>
      {schemas.map((s) => (
        <script
          key={s.id}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(s.json) }}
        />
      ))}
    </>
  );
}
