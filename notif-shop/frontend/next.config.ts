import type { NextConfig } from 'next';

// آدرس بک‌اند نوتیف (Django + DRF). در production با متغیر محیطی API_INTERNAL_URL تنظیم می‌شود.
const API_INTERNAL_URL = process.env.API_INTERNAL_URL ?? 'http://localhost:8000';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // فرانت هرگز مستقیم به بک‌اند وصل نمی‌شود؛ درخواست‌ها از همین دامنه پروکسی می‌شوند.
  async rewrites() {
    return [
      { source: '/api/v1/:path*', destination: `${API_INTERNAL_URL}/api/v1/:path*` },
      { source: '/uploads/:path*', destination: `${API_INTERNAL_URL}/uploads/:path*` },
    ];
  },
};

export default nextConfig;
