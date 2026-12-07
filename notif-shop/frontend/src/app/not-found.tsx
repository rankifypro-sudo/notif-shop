"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// The old SPA redirected unknown routes (*) to "/". Keep the same behaviour.
export default function NotFound() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/');
  }, [router]);
  return (
    <div className="min-h-[60vh] flex items-center justify-center" dir="rtl">
      <a href="/" className="text-teal-600 font-bold">بازگشت به فروشگاه نوتیف</a>
    </div>
  );
}
