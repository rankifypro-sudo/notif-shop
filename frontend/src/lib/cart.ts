// سبد خرید — ذخیره در localStorage + رویداد تغییر برای همگام‌سازی badge هدر
'use client';

export interface CartItem {
  id: number;
  slug?: string;
  categorySlug?: string;
  brand?: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

const CART_KEY = 'notif_cart';
const CART_EVENT = 'notif-cart-changed';

export function readCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CART_KEY);
    const items = raw ? (JSON.parse(raw) as CartItem[]) : [];
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

export function writeCart(items: CartItem[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event(CART_EVENT));
}

export function addToCart(item: Omit<CartItem, 'quantity'>, quantity = 1) {
  const items = readCart();
  const idx = items.findIndex((i) => i.id === item.id);
  if (idx >= 0) {
    items[idx] = { ...items[idx], quantity: Math.min(99, items[idx].quantity + quantity) };
  } else {
    items.push({ ...item, quantity: Math.max(1, quantity) });
  }
  writeCart(items);
}

export function removeFromCart(id: number) {
  writeCart(readCart().filter((i) => i.id !== id));
}

export function setCartQty(id: number, quantity: number) {
  const items = readCart()
    .map((i) => (i.id === id ? { ...i, quantity: Math.max(0, quantity) } : i))
    .filter((i) => i.quantity > 0);
  writeCart(items);
}

export function clearCart() {
  writeCart([]);
}

export function cartCount(items: CartItem[] = readCart()) {
  return items.reduce((sum, i) => sum + i.quantity, 0);
}

export function cartTotal(items: CartItem[] = readCart()) {
  return items.reduce((sum, i) => sum + i.quantity * i.price, 0);
}

/** اشتراک در تغییرات سبد (همان تب و تب‌های دیگر) */
export function subscribeCart(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => cb();
  window.addEventListener(CART_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(CART_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}
