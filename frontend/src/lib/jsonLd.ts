/**
 * سریالایز امن JSON-LD برای قرار دادن داخل <script>.
 * `<` به  \\u003c تبدیل می‌شود تا رشته‌هایی مثل «</script>» نتوانند
 * تگ اسکریپت را زودتر ببندند (XSS از راه JSON-LD).
 */
export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
