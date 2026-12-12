// ─────────────────────────────────────────────────────────────────────────────
// کلاینت API فرانت به بک‌اند Django + DRF (سرویس وب Notif Shop API v3)
//
// نکته مهم: مبنای آدرس `/api/v1` است؛ next.config.ts این مسیر را به بک‌اند پروکسی می‌کند
// (پیش‌فرض http://localhost:8000 — در سرور واقعی با متغیر API_INTERNAL_URL).
// بنابراین مرورگر کاربر هرگز مستقیم به آدرس بک‌اند نیاز ندارد.
// ─────────────────────────────────────────────────────────────────────────────

import type { Product as FrontendProduct, BlogPost as FrontendBlogPost } from '@/data';

export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? '/api/v1';

// ─── انواع (همگام با اسکیماهای بک‌اند) ───
export interface ApiProductSpec {
  name: string;
  value: string;
}

export interface ApiCategory {
  id: number;
  name: string;
  slug: string;
  icon?: string | null;
  product_count: number;
  meta_title?: string | null;
  meta_description?: string | null;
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
  status?: 'draft' | 'published' | string;
  rating: number;
  reviews_count: number;
  likes?: number;
  brand?: string | null;
  image?: string | null;
  is_active: boolean;
  is_featured: boolean;
  is_new: boolean;
  category?: ApiCategory | null;
  description?: string | null;
  full_description?: string | null;
  specs?: ApiProductSpec[] | null;
  sku?: string | null;
  weight?: number | null;
  attributes?: Array<{ id: number; name: string; options: unknown[] }> | null;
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
  alt_text?: string | null;
  description?: string | null;
  clicks?: number;
  impressions?: number;
}

export interface ApiBlogPost {
  id: number;
  title: string;
  slug?: string | null;
  excerpt?: string | null;
  content?: string | null;
  image?: string | null;
  category?: string | null;
  read_time?: string | null;
  views: number;
  is_published: boolean;
  created_at?: string;
}

export interface ApiBlogCategory {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
}

export interface ApiDashboardStats {
  total_sales_today: number;
  new_orders_today: number;
  total_visitors: number;
  visitors_30d?: number;
  new_customers: number;
  total_products: number;
  total_orders: number;
  low_stock_count: number;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: { id: number; email?: string | null; full_name: string; role: string; is_admin: boolean; phone?: string | null };
}

export interface CustomerUser {
  id: number;
  email?: string | null;
  full_name: string;
  first_name?: string;
  last_name?: string;
  role: string;
  is_admin: boolean;
  phone?: string | null;
  phone_verified?: boolean;
  is_active?: boolean;
}

export interface RequestOtpResponse {
  message: string;
  expires_in: number;
  dev_code?: string;
}



// ─── انواع سفارشات / پروموشن / CRM / کاربران / داشبورد ───
export interface ApiOrderItem { id: number; product_id?: number | null; product_name?: string | null; product_image?: string | null; price: number; quantity: number; }
export interface ApiOrder { id: number; order_number: string; customer_name: string; customer_phone: string; customer_address?: string | null; customer_postal_code?: string | null; shipping_method?: string | null; shipping_cost?: number | null; payment_method?: string | null; total_amount: number; status: string; items: ApiOrderItem[]; created_at?: string; tipax_order_id?: string | null; tipax_trace_code?: string | null; tipax_sync_error?: string | null; }
export interface ApiPromo { id: number; title: string; subtitle?: string | null; tag?: string | null; cta_text?: string | null; cta_link?: string | null; image?: string | null; image_alt?: string | null; is_active: boolean; sort_order: number; bg_gradient: string; title_color: string; enter_effect: string; show_timer: boolean; timer_hours: number; duration: number; }
export interface ApiCustomerNote { id: number; customer_id: number; text: string; author: string; created_at?: string | null; }
export interface ApiCustomer { id: number; name: string; email?: string | null; phone?: string | null; address?: string | null; city?: string | null; tags?: string[] | null; status: string; source?: string | null; total_orders: number; total_spent: number; last_order?: string | null; score: number; created_at?: string; }
export interface ApiUser { id: number; full_name: string; email: string; phone?: string | null; role: string; is_active: boolean; is_admin: boolean; created_at?: string; }
export interface ApiSalesPoint { month: string; sales: number; orders: number; }
export interface ApiCategorySales { name: string; value: number; amount: number; }
export interface ApiTopProduct { name: string; sales: number; revenue: number; image?: string | null; }

// ─── ابزار fetch ───
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

function adminToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('admin_token');
}

// ─── تنظیمات سایت ───
export interface SiteSettingsPublic {
  contact_image?: string | null;
  contact_phone?: string | null;
  contact_email?: string | null;
  contact_address?: string | null;
  contact_hours?: string | null;
  contact_map_link?: string | null;
  contact_map_embed?: string | null;
  about_banner_image?: string | null;
  about_banner_title?: string | null;
  about_banner_subtitle?: string | null;
  sms_enabled?: boolean;
  site_logo?: string | null;
  global_discount_percent?: number | string | null;
  global_discount_enabled?: boolean;
  global_discount_start?: string | null;
  global_discount_end?: string | null;
  notif_time_enabled?: boolean;
  notif_time_title?: string | null;
  notif_time_end?: string | null;
  // پنهان‌سازی کل سایت از موتورهای جستجو (noindex/nofollow)
  site_noindex?: boolean;
  card_number?: string | null;
  card_holder?: string | null;
  card_bank?: string | null;
  card_sheba?: string | null;
  card_instructions?: string | null;
  torobpay_enabled?: boolean;
  online_payment_enabled?: boolean;
  cod_payment_enabled?: boolean;
  card_payment_enabled?: boolean;
  sep_configured?: boolean;
  shop_name?: string | null;
  shop_desc?: string | null;
  shop_phone?: string | null;
  shop_email?: string | null;
  shop_address?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  seo_keywords?: string | null;
  google_analytics_id?: string | null;
  google_tag_manager_id?: string | null;
  social_instagram?: string | null;
  social_telegram?: string | null;
  social_whatsapp?: string | null;
  free_shipping_min?: number | string | null;
  default_shipping_cost?: number | string | null;
  local_delivery_enabled?: boolean;
  national_shipping_enabled?: boolean;
  tipax_enabled?: boolean;
}

// ─── نوتیف بات ───
export interface NotifbotSettings {
  notifbot_enabled?: boolean;
  notifbot_bot_name?: string | null;
  notifbot_title?: string | null;
  notifbot_subtitle?: string | null;
  notifbot_color?: string | null;
  notifbot_welcome?: string | null;
  notifbot_icon?: string | null;
  notifbot_position?: string | null;
  notifbot_offset_x?: number | string | null;
  notifbot_offset_y?: number | string | null;
  notifbot_hide_mobile?: boolean;
  notifbot_exclude?: string | null;
  notifbot_tip_enabled?: boolean;
  notifbot_phone?: string | null;
  notifbot_whatsapp?: string | null;
  notifbot_store_name?: string | null;
  notifbot_address?: string | null;
  notifbot_hours_text?: string | null;
  notifbot_map_url?: string | null;
  notifbot_extra_rules?: string | null;
  notifbot_kb_manual?: string | null;
  notifbot_include_products?: boolean;
  notifbot_include_blog?: boolean;
  notifbot_llm_enabled?: boolean;
  notifbot_api_key?: string | null;
  notifbot_base_url?: string | null;
  notifbot_model?: string | null;
  notifbot_temperature?: number | string | null;
  notifbot_daily_cap?: number | string | null;
  notifbot_live_enabled?: boolean;
  notifbot_tg_token?: string | null;
  notifbot_tg_admins?: string | null;
  notifbot_tg_secret?: string | null;
  notifbot_live_mode?: string | null;
  notifbot_live_auto_min?: number | string | null;
  notifbot_live_offline_msg?: string | null;
  notifbot_bale_enabled?: boolean;
  notifbot_bale_token?: string | null;
  notifbot_bale_admins?: string | null;
  notifbot_bale_webhook_secret?: string | null;
  notifbot_bale_live_enabled?: boolean;
  notifbot_bale_notify_enabled?: boolean;
  notifbot_bale_notify_chat?: string | null;
  notifbot_log_enabled?: boolean;
  notifbot_log_days?: number | string | null;
  notifbot_rate_per_min?: number | string | null;
}

export interface SiteSettingsAdmin extends SiteSettingsPublic, NotifbotSettings {
  sms_driver?: string | null;
  smsir_api_key?: string | null;
  smsir_line_number?: string | null;
  smsir_template_id?: string | null;
  online_payment_enabled?: boolean;
  cod_payment_enabled?: boolean;
  card_payment_enabled?: boolean;
  sep_terminal_id?: string | null;
  sep_environment?: 'test' | 'live' | string | null;
  torobpay_token?: string | null;
  torobpay_sheba?: string | null;
  tipax_environment?: 'test' | 'live' | string | null;
  tipax_username?: string | null;
  tipax_api_key?: string | null;
  tipax_password?: string | null;
  tipax_origin_city_id?: string | null;
  tipax_origin_address?: string | null;
  tipax_origin_postal_code?: string | null;
  tipax_sender_name?: string | null;
  tipax_sender_mobile?: string | null;
  tipax_weight?: number | string | null;
  tipax_length?: number | string | null;
  tipax_width?: number | string | null;
  tipax_height?: number | string | null;
  tipax_pack_type?: number | string | null;
  tipax_payment_type?: number | string | null;
  tipax_pickup_type?: number | string | null;
  tipax_distribution_type?: number | string | null;
  tipax_service_id?: number | string | null;
}

// ─── سئوی تکنیکال (پنل مدیریت) ───
export type SeoSchemaLocation = 'website' | 'product' | 'category' | 'blog' | 'blog_post';

export interface SeoSchemaEntry {
  id: string;
  name: string;
  location: SeoSchemaLocation;
  json: Record<string, unknown> | unknown[];
  is_active: boolean;
}

export interface TechnicalSeoSettings {
  robots_txt: string;
  llms_txt: string;
  schemas: SeoSchemaEntry[];
  /** یک مسیر در هر سطر، مثل /landing/spring */
  sitemap_extra: string;
}


export interface NotifbotLead {
  id: number;
  name: string;
  phone: string;
  note: string;
  status: string;
  created_at: string;
}

export interface NotifbotChatLog {
  id: number;
  session_id: string;
  user_msg?: string | null;
  bot_msg?: string | null;
  intent: string;
  engine: string;
  created_at: string;
}

export interface NotifbotStats {
  chunks: number;
  posts: number;
  llm_ready: boolean;
  bale_bot: boolean;
  bale_live: boolean;
  bale_notify: boolean;
  live_enabled: boolean;
  live_online: boolean;
  leads_new: number;
  chats_24h: number;
}

export interface ApiNotificationItem {
  id: string;
  type: 'order' | 'stock' | 'lead' | string;
  title: string;
  body: string;
  at: string;
  href?: string;
}

export interface ApiNotifications {
  items: ApiNotificationItem[];
  unread_count: number;
  last_seen: string | null;
}

export interface BaleTestResult {
  ok: boolean;
  error?: string;
  token_set?: boolean;
  username?: string;
  name?: string;
  webhook_url?: string;
  bot_enabled?: boolean;
  live_enabled?: boolean;
  notify_enabled?: boolean;
}

// ─── توکن حساب مشتری (جدا از توکن پنل ادمین) ───
export const CUSTOMER_TOKEN_KEY = 'notif_customer_token';
export function customerToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(CUSTOMER_TOKEN_KEY);
}
export function setCustomerToken(token: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
  window.dispatchEvent(new Event('notif-customer-changed'));
}
export function clearCustomerToken() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CUSTOMER_TOKEN_KEY);
  window.dispatchEvent(new Event('notif-customer-changed'));
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
  auth: 'auto' | 'none' = 'auto',
): Promise<T> {
  const headers = new Headers(init.headers ?? {});
  if (!headers.has('Content-Type') && init.body && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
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
      else if (typeof body?.error === 'string') detail = body.error;
    } catch { /* بدنه JSON نیست */ }
    throw new ApiError(res.status, detail);
  }
  return res.json() as Promise<T>;
}

export interface ApiProductReview {
  id: number;
  product_id: number;
  author_name: string;
  text: string;
  rating?: number | null;
  created_at?: string | null;
}

export interface AnalyticsTopPage {
  path: string;
  views: number;
  visitors: number;
  avg_dwell_ms: number;
}

export interface AnalyticsOverview {
  range_days: number;
  visitors: number;
  pageviews: number;
  today_visitors: number;
  avg_dwell_ms: number;
  top_pages: AnalyticsTopPage[];
}

export interface SalesSeriesBucket {
  label: string;
  sales: number;
  orders: number;
  profit: number;
  aov: number;
  visitors: number;
}

export interface SalesSeries {
  granularity: 'day' | 'week' | 'month' | 'year' | string;
  buckets: SalesSeriesBucket[];
}

export interface SalesCompareBlock {
  label: string;
  sales: number;
  orders: number;
  profit: number;
  aov: number;
}

export interface SalesCompare {
  current_month: SalesCompareBlock;
  prev_month: SalesCompareBlock;
  same_month_last_year: SalesCompareBlock;
  mom: { sales_growth: number | null; orders_growth: number | null; profit_growth: number | null };
  yoy: { sales_growth: number | null; orders_growth: number | null; profit_growth: number | null };
}

export interface AdminDiscountCode {
  id: number;
  code: string;
  description: string;
  discount_type: 'percent' | 'amount';
  discount_value: number;
  min_total: number;
  max_uses: number | null;
  used_count: number;
  is_active: boolean;
  expires_at: string | null;
  starts_at: string | null;
  customer_id: number | null;
  customer_name: string | null;
  created_at?: string;
}

export interface DiscountCodePayload {
  code: string;
  description: string;
  discount_type: 'percent' | 'amount';
  discount_value: number;
  min_total: number;
  max_uses: number | null;
  is_active: boolean;
  expires_at: string | null;
  starts_at: string | null;
  customer_id: number | null;
}

export interface ValidateDiscountResponse {
  id: number;
  code: string;
  description: string;
  discount_type: 'percent' | 'amount';
  discount_value: number;
  min_total: number;
  is_active: boolean;
  discount_amount: number;
  final_total: number;
}

export interface ApiMyOrderItem {
  id: number;
  product_id?: number | null;
  product_name?: string;
  product_image?: string | null;
  price: number;
  quantity: number;
}

export interface ApiMyOrder {
  id: number;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  total_amount: number;
  discount_code?: string | null;
  discount_amount?: number;
  status: 'pending' | 'processing' | 'delivered' | 'cancelled' | string;
  items: ApiMyOrderItem[];
  created_at?: string;
}

export interface ApiOrderResponse {
  id: number;
  order_number: string;
  total_amount: number;
  discount_code?: string | null;
  discount_amount?: number;
  status: string;
}

async function customerFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers ?? {});
  if (!headers.has('Content-Type') && init.body && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  const token = customerToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers, cache: 'no-store' });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      if (body?.detail) detail = typeof body.detail === 'string' ? body.detail : JSON.stringify(body.detail);
      else if (typeof body?.error === 'string') detail = body.error;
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
  createProduct: (payload: Record<string, unknown>) =>
    apiFetch<ApiProduct>('/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id: number, payload: Record<string, unknown>) =>
    apiFetch<ApiProduct>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteProduct: (id: number) =>
    apiFetch<{ message: string }>(`/products/${id}`, { method: 'DELETE' }),
  getCategories: () => apiFetch<ApiCategory[]>('/categories'),
  getActiveBanners: (placement = 'hero') =>
    apiFetch<ApiBanner[]>(`/banners/active?placement=${encodeURIComponent(placement)}`, {}, 'none'),
  trackBannerClick: (id: number) => apiFetch(`/banners/${id}/click`, { method: 'POST' }, 'none'),
  getBlogPosts: (publishedOnly = true) =>
    apiFetch<ApiBlogPost[]>(`/blog/posts?published_only=${publishedOnly}`, {}, publishedOnly ? 'none' : 'auto'),
  // لیست کامل (شامل پیش‌نویس) برای پنل ادمین — با توکن ادمین
  getAdminBlogPosts: () =>
    apiFetch<ApiBlogPost[]>('/blog/posts?published_only=false'),
  getBlogPost: (slug: string) =>
    apiFetch<ApiBlogPost>(`/blog/posts/slug/${encodeURIComponent(slug)}`, {}, 'none'),
  getBlogPostById: (id: number | string) =>
    apiFetch<ApiBlogPost>(`/blog/posts/${id}`, {}, 'none'),
  getBlogCategories: () =>
    apiFetch<ApiBlogCategory[]>('/blog/categories', {}, 'none'),
  getDashboardStats: () => apiFetch<ApiDashboardStats>('/dashboard/stats'),
  getAnalyticsOverview: (days = 30) => apiFetch<AnalyticsOverview>(`/analytics/overview?days=${days}`),
  getSalesSeries: (granularity: 'day' | 'week' | 'month' | 'year') => apiFetch<SalesSeries>(`/analytics/sales-series?granularity=${granularity}`),
  getSalesCompare: () => apiFetch<SalesCompare>('/analytics/compare'),
  trackPageView: (path: string, session: string) =>
    apiFetch('/analytics/track', { method: 'POST', body: JSON.stringify({ path, session }) }, 'none'),
  // لایک و نظرات محصول
  likeProduct: (id: number) => apiFetch<{ likes: number }>(`/products/${id}/like`, { method: 'POST' }, 'none'),
  unlikeProduct: (id: number) => apiFetch<{ likes: number }>(`/products/${id}/like`, { method: 'DELETE' }, 'none'),
  getProductReviews: (id: number) => apiFetch<ApiProductReview[]>(`/products/${id}/reviews`, {}, 'none'),
  createProductReview: (id: number, payload: { author_name?: string; text: string; rating?: number | null }) =>
    apiFetch<ApiProductReview>(`/products/${id}/reviews`, { method: 'POST', body: JSON.stringify(payload) }, 'none'),

  // احراز هویت ادمین
  login: (email: string, password: string) =>
    apiFetch<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }, 'none'),

  // حساب مشتری (ورود/ثبت‌نام با کد تایید موبایل)
  requestOtp: (phone: string, purpose: 'login' | 'register') =>
    apiFetch<RequestOtpResponse>('/auth/request-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, purpose }),
    }, 'none'),
  registerCustomer: (payload: { phone: string; code: string; first_name: string; last_name: string }) =>
    apiFetch<LoginResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }, 'none'),
  loginWithOtp: (phone: string, code: string) =>
    apiFetch<LoginResponse>('/auth/login-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, code, purpose: 'login' }),
    }, 'none'),
  getMe: () => customerFetch<CustomerUser>('/auth/me'),
  updateMe: (payload: { first_name: string; last_name: string }) =>
    customerFetch<CustomerUser>('/auth/me/update', { method: 'PUT', body: JSON.stringify(payload) }),
  logoutCustomer: () => customerFetch<{ message: string }>('/auth/logout', { method: 'POST' }),

  // علاقه‌مندی‌ها (مشتری)
  getFavorites: () => customerFetch<ApiProduct[]>('/users/favorites'),
  addFavorite: (productId: number) =>
    customerFetch<{ message: string; product_id: number; favorited: boolean }>('/users/favorites', {
      method: 'POST',
      body: JSON.stringify({ product_id: productId }),
    }),
  removeFavorite: (productId: number) =>
    customerFetch<{ message: string; product_id: number; favorited: boolean }>(`/users/favorites/${productId}`, {
      method: 'DELETE',
    }),

  // کد تخفیف
  validateDiscount: (code: string, total: number, phone?: string) =>
    apiFetch<ValidateDiscountResponse>('/promos/codes/validate', { method: 'POST', body: JSON.stringify({ code, total, phone: phone ?? '' }) }, 'none'),

  // سفارش‌های مشتری
  getMyOrders: () => customerFetch<ApiMyOrder[]>('/orders/mine'),
  cancelMyOrder: (orderId: number) =>
    customerFetch<ApiMyOrder>(`/orders/mine/${orderId}/cancel`, { method: 'POST' }),

  // سفارشات (مدیریت)
  getOrders: (params = '') => apiFetch<ApiOrder[]>(`/orders${params}`),
  updateOrderStatus: (id: number, status: string) =>
    apiFetch<ApiOrder>(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  // بنرها (مدیریت)
  getBanners: () => apiFetch<ApiBanner[]>('/banners'),
  createBanner: (p: Record<string, unknown>) => apiFetch<ApiBanner>('/banners', { method: 'POST', body: JSON.stringify(p) }),
  updateBanner: (id: number, p: Record<string, unknown>) => apiFetch<ApiBanner>(`/banners/${id}`, { method: 'PUT', body: JSON.stringify(p) }),
  toggleBanner: (id: number) => apiFetch<ApiBanner>(`/banners/${id}/toggle`, { method: 'PATCH' }),
  deleteBanner: (id: number) => apiFetch(`/banners/${id}`, { method: 'DELETE' }),

  // تنظیمات سایت (عمومی)
  getPublicSettings: () => apiFetch<SiteSettingsPublic>('/settings/public', {}, 'none'),
  // تنظیمات سایت (ادمین)
  getAdminSettings: () => apiFetch<SiteSettingsAdmin>('/settings/admin'),
  saveAdminSettings: (p: Partial<SiteSettingsAdmin>) =>
    apiFetch<{ message: string; settings: SiteSettingsAdmin }>('/settings/admin', { method: 'PUT', body: JSON.stringify(p) }),
  // سئوی تکنیکال — robots.txt، llms.txt، اسکیماهای پویا، مسیرهای اضافهٔ نقشهٔ سایت
  getTechnicalSeo: () => apiFetch<TechnicalSeoSettings>('/seo/technical'),
  saveTechnicalSeo: (payload: TechnicalSeoSettings) =>
    apiFetch<TechnicalSeoSettings & { message: string }>('/seo/technical', { method: 'PUT', body: JSON.stringify(payload) }),
  getSeoSitemapData: () =>
    apiFetch<{ products: Array<{ slug: string; lastmod?: string | null }>; posts: Array<{ slug: string; lastmod?: string | null }>; categories: Array<{ slug: string }> }>('/seo/sitemap-data', {}, 'none'),
  getCategoryBySlug: (slug: string) => apiFetch<ApiCategory>(`/categories/${encodeURIComponent(slug)}`, {}, 'none'),
  getNotifications: () => apiFetch<ApiNotifications>('/dashboard/notifications'),
  markNotificationsSeen: () => apiFetch<{ ok: boolean; last_seen: string }>('/dashboard/notifications/seen', { method: 'POST' }),

  // «فروشندهٔ بی‌نظیر» (نوتیف بات) — مدیریت
  notifbotStats: () => apiFetch<NotifbotStats>('/notifbot/admin/stats'),
  notifbotResync: () => apiFetch<{ message: string; chunks?: number; products?: number; blog?: number }>('/notifbot/admin/resync', { method: 'POST' }),
  notifbotTestLlm: () => apiFetch<{ ok: boolean; error?: string | null }>('/notifbot/admin/llm/test', { method: 'POST' }),
  notifbotSetTelegramWebhook: (url?: string) =>
    apiFetch<{ ok: boolean; username?: string; error?: string }>('/notifbot/admin/tg/set-webhook', { method: 'POST', body: JSON.stringify(url ? { url } : {}) }),
  notifbotTestBale: () => apiFetch<BaleTestResult>('/notifbot/admin/bale/test'),
  notifbotSetBaleWebhook: (url?: string) =>
    apiFetch<{ ok: boolean; username?: string; error?: string }>('/notifbot/admin/bale/set-webhook', { method: 'POST', body: JSON.stringify(url ? { url } : {}) }),
  notifbotChatLogs: (limit = 20) => apiFetch<{ logs: NotifbotChatLog[] }>(`/notifbot/admin/chat-logs?limit=${limit}`),
  notifbotLeads: () => apiFetch<{ leads: NotifbotLead[] }>('/notifbot/admin/leads'),
  notifbotLeadDone: (id: number) => apiFetch<{ ok: boolean }>(`/notifbot/admin/leads/${id}/done`, { method: 'POST' }),

  // پروموشن‌ها (مدیریت)
  getPromos: () => apiFetch<ApiPromo[]>('/promos'),
  getActivePromos: () => apiFetch<ApiPromo[]>('/promos/active', {}, 'none'),
  createPromo: (p: Record<string, unknown>) => apiFetch<ApiPromo>('/promos', { method: 'POST', body: JSON.stringify(p) }),
  updatePromo: (id: number, p: Record<string, unknown>) => apiFetch<ApiPromo>(`/promos/${id}`, { method: 'PUT', body: JSON.stringify(p) }),
  togglePromo: (id: number) => apiFetch<ApiPromo>(`/promos/${id}/toggle`, { method: 'PATCH' }),
  deletePromo: (id: number) => apiFetch(`/promos/${id}`, { method: 'DELETE' }),
  // کدهای تخفیف (مدیریت)
  getDiscountCodes: () => apiFetch<AdminDiscountCode[]>('/promos/codes'),
  createDiscountCode: (p: DiscountCodePayload) => apiFetch<AdminDiscountCode>('/promos/codes', { method: 'POST', body: JSON.stringify(p) }),
  updateDiscountCode: (id: number, p: DiscountCodePayload) => apiFetch<AdminDiscountCode>(`/promos/codes/${id}`, { method: 'PUT', body: JSON.stringify(p) }),
  toggleDiscountCode: (id: number) => apiFetch<AdminDiscountCode>(`/promos/codes/${id}/toggle`, { method: 'PATCH' }),
  deleteDiscountCode: (id: number) => apiFetch(`/promos/codes/${id}`, { method: 'DELETE' }),

  // CRM (مدیریت)
  getCustomers: (params = '') => apiFetch<ApiCustomer[]>(`/crm/customers${params}`),
  createCustomer: (p: Record<string, unknown>) => apiFetch<ApiCustomer>('/crm/customers', { method: 'POST', body: JSON.stringify(p) }),
  updateCustomer: (id: number, p: Record<string, unknown>) => apiFetch<ApiCustomer>(`/crm/customers/${id}`, { method: 'PUT', body: JSON.stringify(p) }),
  deleteCustomer: (id: number) => apiFetch(`/crm/customers/${id}`, { method: 'DELETE' }),
  getCrmStats: () => apiFetch<{ total: number; active: number; vip: number; inactive: number; total_spent_sum: number }>('/crm/stats'),
  syncCrmFromOrders: () => apiFetch<{ phones: number; created: number; updated: number }>('/crm/sync-orders', { method: 'POST' }),
  getCustomerNotes: (id: number) => apiFetch<ApiCustomerNote[]>(`/crm/customers/${id}/notes`),
  addCustomerNote: (id: number, text: string) =>
    apiFetch<ApiCustomerNote>(`/crm/customers/${id}/notes`, { method: 'POST', body: JSON.stringify({ text, author: 'ادمین' }) }),

  // کاربران (مدیریت)
  getUsers: () => apiFetch<ApiUser[]>('/users'),
  createUser: (p: Record<string, unknown>) => apiFetch<ApiUser>('/users', { method: 'POST', body: JSON.stringify(p) }),
  updateUser: (id: number, p: Record<string, unknown>) => apiFetch<ApiUser>(`/users/${id}`, { method: 'PUT', body: JSON.stringify(p) }),
  toggleUser: (id: number) => apiFetch<{ id: number; is_active: boolean }>(`/users/${id}/toggle`, { method: 'PATCH' }),
  deleteUser: (id: number) => apiFetch(`/users/${id}`, { method: 'DELETE' }),

  // داشبورد
  getSalesChart: () => apiFetch<ApiSalesPoint[]>('/dashboard/sales-chart'),
  getCategorySales: () => apiFetch<ApiCategorySales[]>('/dashboard/category-sales'),
  getTopProducts: () => apiFetch<ApiTopProduct[]>('/dashboard/top-products'),

  // سفارش (چک‌اوت)
  // تیپاکس (ای‌تیپاکس) — تست اتصال، شهرهای مقصد، ثبت سفارش (ادمین)
  tipaxTest: () =>
    apiFetch<{ ok: boolean; error?: string; credit?: number | string | null; environment?: string }>('/orders/tipax/test', { method: 'POST', body: '{}' }),
  tipaxCities: () =>
    apiFetch<{ cities: Array<{ id: number; title: string; state: string }>; error?: string }>('/orders/tipax/cities'),
  tipaxRegisterOrder: (orderId: number, destinationCityId: number) =>
    apiFetch<{ ok: boolean; error?: string; tipax_order_id?: string; tipax_trace_code?: string; message?: string }>(
      `/orders/${orderId}/tipax-register`,
      { method: 'POST', body: JSON.stringify({ destination_city_id: destinationCityId }) },
    ),

  createOrder: (payload: {
    customer_name: string;
    customer_phone: string;
    customer_address?: string;
    customer_postal_code?: string;
    shipping_method?: 'courier' | 'post' | 'tipax';
    payment_method?: 'online' | 'torobpay' | 'card' | 'cod';
    discount_code?: string;
    items: Array<{ product_id?: number; price: number; quantity: number }>;
  }) =>
    apiFetch<ApiOrderResponse>('/orders', { method: 'POST', body: JSON.stringify(payload) }, 'none'),
};

// ─── Mapper: خروجی API → شکل داده‌ی فرانت ───
export function mapApiProduct(p: ApiProduct): FrontendProduct {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category?.name ?? '',
    price: p.price,
    originalPrice: p.original_price ?? undefined,
    rating: p.rating,
    reviews: p.reviews_count,
    likes: p.likes ?? 0,
    image: p.image ?? '/images/hero-mobile.jpg',
    badge: p.badge ?? undefined,
    discount: p.discount ?? undefined,
    categorySlug: p.category?.slug ?? undefined,
    brand: p.brand ?? undefined,
  };
}

export function mapApiBlogPost(p: ApiBlogPost): FrontendBlogPost {
  return {
    id: p.id,
    slug: p.slug ?? undefined,
    title: p.title,
    excerpt: p.excerpt ?? '',
    image: p.image ?? '/images/faq-tech.jpg',
    date: p.created_at ? new Date(p.created_at).toLocaleDateString('fa-IR') : '',
    category: p.category ?? 'عمومی',
    views: p.views ?? 0,
    readTime: p.read_time ?? '۵ دقیقه',
    content: p.content ?? '',
  };
}


// آپلود تصویر (بنر/محصول/تنظیمات) — FormData؛ توکن ادمین از localStorage
export async function uploadGallery(files: File[]): Promise<string[]> {
  const fd = new FormData();
  files.forEach((f) => fd.append('files', f));
  const token = adminToken();
  const res = await fetch(`${API_BASE}/products/upload/gallery`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: fd,
  });
  if (!res.ok) throw new ApiError(res.status, 'آپلود گالری ناموفق بود');
  const data = await res.json();
  return (data.urls ?? []) as string[];
}

export async function uploadLogo(file: File): Promise<string> {
  const fd = new FormData();
  fd.append('file', file);
  const token = adminToken();
  const res = await fetch(`${API_BASE}/settings/upload-logo`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: fd,
  });
  if (!res.ok) throw new ApiError(res.status, 'آپلود لوگو ناموفق بود');
  return (await res.json()).url as string;
}

export async function uploadImage(file: File, kind: 'products' | 'banners' | 'settings'): Promise<string> {
  const fd = new FormData();
  fd.append('file', file);
  const token = adminToken();
  const url = kind === 'settings' ? `${API_BASE}/settings/upload-image` : `${API_BASE}/${kind}/upload/image`;
  const res = await fetch(url, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: fd,
  });
  if (!res.ok) throw new ApiError(res.status, 'آپلود تصویر ناموفق بود');
  return (await res.json()).url as string;
}


// ─── Mapper: سفارش API → ردیف غنی جدول ادمین (با حفظ شکل دمو) ───
export interface DemoOrderItem { name: string; qty: number; price: number; image: string }
export interface DemoOrderNote { date: string; text: string; type: string }
export interface DemoOrder {
  id: string; numericId?: number; customer: string; phone: string; product: string;
  amount: number; status: string; date: string; avatar: string;
  paymentMethod: string; shippingMethod: string; shippingMethodRaw?: string; address: string;
  tipaxOrderId?: string; tipaxTraceCode?: string; tipaxSyncError?: string;
  items: DemoOrderItem[]; notes: DemoOrderNote[];
}
export function mapApiOrder(o: ApiOrder): DemoOrder {
  const items: DemoOrderItem[] = (o.items ?? []).map((i) => ({
    name: i.product_name ?? `محصول #${i.product_id ?? '—'}`,
    qty: i.quantity,
    price: i.price,
    image: i.product_image ?? '/images/hero-mobile.jpg',
  }));
  const names = items.map((i) => i.name);
  const d = o.created_at ? new Date(o.created_at).toLocaleDateString('fa-IR') : '';
  return {
    id: `#${o.order_number}`,
    numericId: o.id,
    customer: o.customer_name,
    phone: o.customer_phone,
    product: names.length ? names.join('، ') : '—',
    amount: o.total_amount,
    status: o.status,
    date: d,
    avatar: (o.customer_name ?? '?').trim().charAt(0) || '?',
    paymentMethod: ({ online: 'درگاه پرداخت', torobpay: 'ترب پی (اقساطی)', card: 'کارت به کارت', cod: 'پرداخت در محل' } as Record<string, string>)[o.payment_method ?? ''] ?? '—',
    shippingMethod: ({ courier: 'پیک در رشت', post: 'پست سراسری', tipax: 'تیپاکس' } as Record<string, string>)[o.shipping_method ?? ''] ?? '—',
    shippingMethodRaw: o.shipping_method ?? '',
    address: `${o.customer_address ?? '—'}${o.customer_postal_code ? ` — کد پستی: ${o.customer_postal_code}` : ''}`,
    items,
    notes: [],
    tipaxOrderId: o.tipax_order_id || undefined,
    tipaxTraceCode: o.tipax_trace_code || undefined,
    tipaxSyncError: o.tipax_sync_error || undefined,
  };
}

// ─── Mapper بنر ───
export interface UIBanner {
  id: number; title: string; subtitle: string; img: string; link: string;
  alt: string; description: string; placement: string; sort_order: number;
  status: 'active' | 'inactive'; clicks: number; impressions: number;
}
export const mapApiBanner = (b: ApiBanner): UIBanner => ({
  id: b.id, title: b.title, subtitle: b.subtitle ?? '', img: b.image, link: b.link ?? '',
  alt: b.alt_text ?? '', description: b.description ?? '',
  placement: b.placement, sort_order: b.sort_order,
  status: b.is_active ? 'active' : 'inactive',
  clicks: b.clicks ?? 0, impressions: b.impressions ?? 0,
});
export const bannerToPayload = (b: UIBanner) => ({
  title: b.title, subtitle: b.subtitle || null, image: b.img, link: b.link || null,
  alt_text: b.alt || null, description: b.description || null,
  placement: b.placement, sort_order: b.sort_order, is_active: b.status === 'active',
});

// ─── Mapper پروموشن ───
export interface UIPromo {
  id: number; title: string; subtitle: string; tag: string; cta: string; ctaLink: string;
  image: string; imageAlt: string; isActive: boolean; sortOrder: number;
  bgGradient: string; titleColor: string; enterEffect: string;
  showTimer: boolean; timerHours: number; duration: number;
}
export const mapApiPromo = (p: ApiPromo): UIPromo => ({
  id: p.id, title: p.title, subtitle: p.subtitle ?? '', tag: p.tag ?? '',
  cta: p.cta_text ?? '', ctaLink: p.cta_link ?? '', image: p.image ?? '', imageAlt: p.image_alt ?? '',
  isActive: p.is_active, sortOrder: p.sort_order,
  bgGradient: p.bg_gradient, titleColor: p.title_color, enterEffect: p.enter_effect,
  showTimer: p.show_timer, timerHours: p.timer_hours, duration: p.duration,
});
export const promoToPayload = (p: UIPromo) => ({
  title: p.title, subtitle: p.subtitle || null, tag: p.tag || null,
  cta_text: p.cta || null, cta_link: p.ctaLink || null, image: p.image || null, image_alt: p.imageAlt || null,
  is_active: p.isActive, sort_order: p.sortOrder,
  bg_gradient: p.bgGradient, title_color: p.titleColor, enter_effect: p.enterEffect,
  show_timer: p.showTimer, timer_hours: p.timerHours, duration: p.duration,
});

// ─── Mapper مشتری CRM ───
export interface UICustomerNote { date: string; text: string; author: string }
export interface UICustomer {
  id: number; name: string; email: string; phone: string; tags: string[];
  status: string; totalOrders: number; totalSpent: number; lastOrder: string;
  joinDate: string; source: string; score: number;
  notes: UICustomerNote[]; address: string; city: string;
}
export const mapApiCustomer = (c: ApiCustomer): UICustomer => ({
  id: c.id, name: c.name, email: c.email ?? '', phone: c.phone ?? '',
  tags: c.tags ?? [], status: c.status,
  totalOrders: c.total_orders, totalSpent: c.total_spent,
  lastOrder: c.last_order ?? '—',
  joinDate: c.created_at ? new Date(c.created_at).toLocaleDateString('fa-IR') : '—',
  source: c.source ?? '—', score: c.score, notes: [],
  address: c.address ?? '', city: c.city ?? '',
});

// ─── Mapper کاربر ───
export interface UIUser {
  id: number; name: string; email: string; phone: string; role: string;
  isActive: boolean; joinDate: string; lastLogin: string; avatar: string;
}
export const mapApiUser = (u: ApiUser): UIUser => ({
  id: u.id, name: u.full_name, email: u.email, phone: u.phone ?? '—',
  role: u.role, isActive: u.is_active,
  joinDate: u.created_at ? new Date(u.created_at).toLocaleDateString('fa-IR') : '—',
  lastLogin: '—', avatar: (u.full_name ?? '?').trim().charAt(0) || '?',
});
