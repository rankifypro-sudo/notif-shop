import type { NextConfig } from 'next';

// آدرس بک‌اند نوتیف (Django + DRF). در production با متغیر محیطی API_INTERNAL_URL تنظیم می‌شود.
const API_INTERNAL_URL = process.env.API_INTERNAL_URL ?? 'http://localhost:8000';

const isDev = process.env.NODE_ENV === 'development';

// سیاست امنیتی محتوا — در production سخت‌گیرانه؛ در dev, 'unsafe-eval' برای HMR لازم است
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data: https://fonts.gstatic.com",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()' },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // هدرهای امنیتی روی همهٔ مسیرها (API پروکسی‌شده هم شاملش می‌شود)
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  // فرانت هرگز مستقیم به بک‌اند وصل نمی‌شود؛ درخواست‌ها از همین دامنه پروکسی می‌شوند.
  async rewrites() {
    return [
      { source: '/api/v1/:path*', destination: `${API_INTERNAL_URL}/api/v1/:path*` },
      { source: '/uploads/:path*', destination: `${API_INTERNAL_URL}/uploads/:path*` },
    ];
  },
};

export default nextConfig;
