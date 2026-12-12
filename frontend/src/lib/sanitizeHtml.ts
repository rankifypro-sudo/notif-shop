/**
 * پاک‌سازی سمت‌کلاینت HTML پیش از نوشتن در innerHTML (ادیتور بلاگ).
 * تگ‌های خطرناک حذف و ویژگی‌های on* و hrefهای javascript پاک می‌شوند.
 * اگر DOM در دسترس نبود (SSR)، رشتهٔ خالی برمی‌گرداند.
 */
const BLOCKED_TAGS = ['script', 'style', 'iframe', 'object', 'embed', 'form', 'link', 'meta', 'base'];

export function sanitizeHtml(html: string): string {
  if (typeof window === 'undefined' || !html) return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');
  for (const tag of BLOCKED_TAGS) {
    doc.querySelectorAll(tag).forEach((el) => el.remove());
  }
  doc.querySelectorAll('*').forEach((el) => {
    for (const attr of Array.from(el.attributes)) {
      const name = attr.name.toLowerCase();
      // کاراکترهای کنترلی و فاصله‌ها حذف می‌شوند تا «java\tscript:» هم شناسایی شود
      const value = attr.value.replace(/[\u0000-\u001F\s-]+/g, '').toLowerCase();
      if (name.startsWith('on')) {
        el.removeAttribute(attr.name);
        continue;
      }
      if (name === 'href' || name === 'xlink:href') {
        if (/^(javascript|vbscript|data):/.test(value)) el.removeAttribute(attr.name);
        continue;
      }
      if (name === 'src') {
        if (/^(javascript|vbscript):/.test(value)) el.removeAttribute(attr.name);
        continue;
      }
      if (name === 'srcset' && /(javascript|vbscript):/.test(value)) el.removeAttribute(attr.name);
    }
  });
  return doc.body.innerHTML;
}
