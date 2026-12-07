// Shared blog store for the admin dashboard.
// Used by the blog list page and the blog editor so they can share draft/published posts.
// NOTE: this is client-side demo state (in-memory) — it will be replaced by the
// FastAPI backend (see backend/app/api/v1/endpoints/blog.py) in a later step.

export interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  status: string;
  views: number;
  date: string;
  seoScore: number;
  image: string;
  imageAlt: string;
  tags: string[];
  focusKeyword: string;
  metaTitle: string;
  metaDesc: string;
}

const seed: Post[] = [
  { id: 1, title: 'راهنمای خرید بهترین گوشی موبایل در سال ۱۴۰۴', slug: 'best-phone-guide', excerpt: 'بهترین گوشی‌ها رو بشناسید', content: '<p>متن کامل</p>', category: 'راهنمای خرید', status: 'published', views: 2340, date: '۱۴۰۴/۰۶/۱۵', seoScore: 85, image: '', imageAlt: '', tags: ['آیفون','سامسونگ'], focusKeyword: 'خرید گوشی', metaTitle: 'خرید گوشی موبایل | نوتیف', metaDesc: 'بهترین گوشی‌ها با قیمت مناسب' },
  { id: 2, title: 'مقایسه ایرپاد پرو ۲ با گلکسی بادز ۳', slug: 'airpods-vs-buds', excerpt: 'کدوم هندزفری بهتره؟', content: '<p>مقایسه</p>', category: 'مقایسه', status: 'published', views: 1850, date: '۱۴۰۴/۰۶/۱۰', seoScore: 72, image: '', imageAlt: '', tags: ['هندزفری'], focusKeyword: '', metaTitle: '', metaDesc: '' },
  { id: 3, title: 'چرا پاوربانک برای سفر ضروری است؟', slug: 'powerbank-travel', excerpt: '', content: '', category: 'معرفی', status: 'draft', views: 0, date: '۱۴۰۴/۰۶/۰۸', seoScore: 35, image: '', imageAlt: '', tags: [], focusKeyword: '', metaTitle: '', metaDesc: '' },
  { id: 4, title: 'بهترین قاب‌های محافظ آیفون ۱۵', slug: 'iphone-cases', excerpt: '', content: '', category: 'لوازم جانبی', status: 'published', views: 1120, date: '۱۴۰۴/۰۶/۰۱', seoScore: 68, image: '', imageAlt: '', tags: ['قاب'], focusKeyword: '', metaTitle: '', metaDesc: '' },
];

let blogStore: Post[] = [...seed];

export function getBlogStore(): Post[] {
  return blogStore;
}

export function setBlogStore(posts: Post[]): void {
  blogStore = posts;
}
