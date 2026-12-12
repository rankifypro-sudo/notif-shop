// مدیریت علاقه‌مندی‌های مشتری — کش ساده + رویداد تغییر برای همگام‌سازی کارت‌ها/هدر
'use client';

import { api, customerToken, ApiError } from '@/lib/api';

const FAV_EVENT = 'notif-favorites-changed';

let cache: Set<number> | null = null;
let inflight: Promise<Set<number>> | null = null;

export function favoriteIdsCached(): Set<number> | null {
  return cache;
}

export async function getFavoriteIds(force = false): Promise<Set<number>> {
  if (!customerToken()) return new Set();
  if (cache && !force) return cache;
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const products = await api.getFavorites();
      cache = new Set(products.map((p) => p.id));
    } catch {
      cache = new Set();
    } finally {
      inflight = null;
    }
    return cache!;
  })();
  return inflight;
}

export function invalidateFavorites() {
  cache = null;
  window.dispatchEvent(new Event(FAV_EVENT));
}

/**
 * toggle علاقه‌مندی؛ خروجی:
 * 'added' | 'removed' | 'unauthorized' (کاربر لاگین نیست) | 'error'
 */
export async function toggleFavorite(productId: number): Promise<'added' | 'removed' | 'unauthorized' | 'error'> {
  if (!customerToken()) return 'unauthorized';
  try {
    const ids = await getFavoriteIds();
    if (ids.has(productId)) {
      await api.removeFavorite(productId);
      ids.delete(productId);
      window.dispatchEvent(new Event(FAV_EVENT));
      return 'removed';
    }
    await api.addFavorite(productId);
    ids.add(productId);
    window.dispatchEvent(new Event(FAV_EVENT));
    return 'added';
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) return 'unauthorized';
    return 'error';
  }
}

export function subscribeFavorites(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => cb();
  window.addEventListener(FAV_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(FAV_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}
