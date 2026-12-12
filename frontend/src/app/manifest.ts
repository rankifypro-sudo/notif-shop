import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'فروشگاه نوتیف — موبایل و لوازم جانبی',
    short_name: 'نوتیف',
    description: 'خرید گوشی موبایل، هندزفری، قاب و لوازم جانبی اورجینال با ضمانت اصالت در رشت',
    start_url: '/',
    display: 'standalone',
    background_color: '#008B72',
    theme_color: '#008B72',
    dir: 'rtl',
    lang: 'fa',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
    ],
  };
}
