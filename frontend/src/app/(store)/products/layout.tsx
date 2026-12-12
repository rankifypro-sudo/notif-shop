import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: { default: 'محصولات', template: '%s | نوتیف' },
  description: 'خرید گوشی موبایل، هندزفری، قاب، پاوربانک و لوازم جانبی اورجینال با ضمانت اصالت در نوتیف',
  alternates: { canonical: 'https://notif-shop.ir/products' },
  openGraph: {
    title: 'محصولات | نوتیف',
    description: 'خرید گوشی موبایل، هندزفری، قاب، پاوربانک و لوازم جانبی اورجینال با ضمانت اصالت در نوتیف',
    url: 'https://notif-shop.ir/products',
    images: ['https://notif-shop.ir/images/og-cover.jpg'],
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
