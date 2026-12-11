import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'علاقه‌مندی‌ها',
  description: 'محصولات علاقه‌مندی شما در فروشگاه نوتیف',
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
