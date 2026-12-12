import { redirect } from 'next/navigation';
import ProductsClient from './ProductsClient';

/**
 * /products?category=<slug> — آدرس‌های قدیمی فیلتر دسته با query-param به صفحهٔ اختصاصی دسته هدایت می‌شوند
 * تا صفحهٔ کانونیکال دسته /category/<slug> ایندکس شود و محتوای تکراری نداشته باشیم.
 */
export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const cat = sp?.category;
  if (typeof cat === 'string' && cat.trim()) {
    redirect(`/category/${encodeURIComponent(cat.trim())}`);
  }
  return <ProductsClient />;
}
