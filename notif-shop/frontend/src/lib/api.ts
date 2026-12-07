// ─────────────────────────────────────────────────────────────────────────────
// کلاینت API فرانت به بک‌اند FastAPI (سرویس وب Notif Shop API v2)
//
// نکته مهم: مبنای آدرس `/api/v1` است؛ next.config.ts این مسیر را به بک‌اند پروکسی می‌کند
// (پیش‌فرض http://localhost:8000 — در سرور واقعی با متغیر API_INTERNAL_URL).
// بنابراین مرورگر کاربر هرگز مستقیم به آدرس بک‌اند نیاز ندارد.
// ─────────────────────────────────────────────────────────────────────────────

import type { Product as FrontendProduct, BlogPost as FrontendBlogPost } from '@/data';

export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? '/api/v1';

// ─── انواع (همگام با اسکیماهای بک‌اند) ───
export interface ApiCategory {
  id: number;
  name: string;
  slug: string;
  icon?: string | null;
  product_count: number;
}

export interface ApiProduct {
  id: number;
  name: string;
  slug: string;
  price: number;
  original_price?: number | null;
  discount?: number | null;
  stock: number;
  badge?: string | null;
  rating: number;
  reviews_count: number;
  brand?: string | null;
  image?: string | null;
  is_active: boolean;
  is_featured: boolean;
  is_new: boolean;
  category?: ApiCategory | null;
}

export interface PaginatedProducts {
  items: ApiProduct[];
  total: number;
  page: number;
  pages: number;
}

export interface ApiBanner {
  id: number;
  title: string;
  subtitle?: string | null;
  image: string;
  link?: string | null;
  placement: string;
  sort_order: number;
  is_active: boolean;
}

export interface ApiBlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt?: string | null;
  content?: string | null;
  image?: string | null;
  category?: string | null;
  read_time?: string | null;
  views: number;
  is_published: boolean;
  created_at?: string;
}

export interface ApiDashboardStats {
  total_sales_today: number;
  new_orders_today: number;
  total_visitors: number;
  new_customers: number;
  total_products: number;
  total_orders: number;
  low_stock_count: number;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: { id: number; email: string; full_name: string; role: string; is_admin: boolean };
}

// ─── ابزار fetch ───
class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

function adminToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('admin_token');
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  auth: 'auto' | 'none' = 'auto',
): Promise<T> {
  const headers = new Headers(init.headers ?? {});
  if (!headers.has('Content-Type') && init.body) headers.set('Content-Type', 'application/json');
  if (auth === 'auto') {
    const token = adminToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers, cache: 'no-store' });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      if (body?.detail) detail = typeof body.detail === 'string' ? body.detail : JSON.stringify(body.detail);
    } catch { /* بدنه JSON نیست */ }
    throw new ApiError(res.status, detail);
  }
  return res.json() as Promise<T>;
}

// ─── endpointها ───
export const api = {
  // عمومی
  getProducts: (params = '') => apiFetch<PaginatedProducts>(`/products${params}`),
  getProduct: (idOrSlug: string) => apiFetch<ApiProduct>(`/products/${idOrSlug}`),
  getCategories: () => apiFetch<ApiCategory[]>('/categories'),
  getActiveBanners: (placement = 'hero') =>
    apiFetch<ApiBanner[]>(`/banners/active?placement=${encodeURIComponent(placement)}`, {}, 'none'),
  trackBannerClick: (id: number) => apiFetch(`/banners/${id}/click`, { method: 'POST' }, 'none'),
  getBlogPosts: (publishedOnly = true) =>
    apiFetch<ApiBlogPost[]>(`/blog/posts?published_only=${publishedOnly}`, {}, 'none'),
  getDashboardStats: () => apiFetch<ApiDashboardStats>('/dashboard/stats'),

  // احراز هویت
  login: (email: string, password: string) =>
    apiFetch<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }, 'none'),

  // سفارش (چک‌اوت)
  createOrder: (payload: {
    customer_name: string;
    customer_phone: string;
    customer_address?: string;
    items: Array<{ product_id?: number; price: number; quantity: number }>;
  }) =>
    apiFetch('/orders', { method: 'POST', body: JSON.stringify(payload) }, 'none'),
};

// ─── Mapper: خروجی API → شکل داده‌ی فرانت ───
export function mapApiProduct(p: ApiProduct): FrontendProduct {
  return {
    id: p.id,
    name: p.name,
    category: p.category?.name ?? '',
    price: p.price,
    originalPrice: p.original_price ?? undefined,
    rating: p.rating,
    reviews: p.reviews_count,
    image: p.image ?? '/images/hero-mobile.jpg',
    badge: p.badge ?? undefined,
    discount: p.discount ?? undefined,
  };
}

export function mapApiBlogPost(p: ApiBlogPost): FrontendBlogPost {
  return {
    id: p.id,
    title: p.title,
    excerpt: p.excerpt ?? '',
    image: p.image ?? '/images/faq-tech.jpg',
    date: p.created_at ? new Date(p.created_at).toLocaleDateString('fa-IR') : '',
    category: p.category ?? 'عمومی',
    readTime: p.read_time ?? '۵ دقیقه',
    content: p.content ?? '',
  };
}

export { ApiError };
