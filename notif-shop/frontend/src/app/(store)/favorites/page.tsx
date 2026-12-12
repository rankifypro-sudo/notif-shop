import FavoritesClient from './FavoritesClient';

// ISR — هر ۵ دقیقه بازسازی می‌شود تا «پنهان‌سازی از موتورهای جستجو» بدون rebuild اعمال شود
export const revalidate = 300;

export default function Page() {
  return <FavoritesClient />;
}
