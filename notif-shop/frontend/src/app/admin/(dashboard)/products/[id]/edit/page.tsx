"use client";

import { useParams, useRouter } from 'next/navigation';
import ProductForm from '@/components/admin/ProductForm';
import { ArrowRight } from 'lucide-react';

export default function EditProductPage() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params?.id);

  if (!Number.isFinite(id) || id <= 0) {
    return (
      <div className="p-16 flex flex-col items-center gap-4 text-gray-400">
        <p className="font-bold">شناسهٔ محصول نامعتبر است</p>
        <button onClick={() => router.push('/admin/products')} className="flex items-center gap-2 text-teal-700 font-bold">
          <ArrowRight size={16} /> بازگشت به محصولات
        </button>
      </div>
    );
  }

  return <ProductForm mode="edit" productId={id} />;
}
