import AdminSchemas from '@/components/AdminSchemas';

// چیدمان مستقل بخش وبلاگ — برای inject اسکیماهای تعریف‌شده در «سئو تکنیکال»
export default function BlogSectionLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AdminSchemas location="blog" />
      {children}
    </>
  );
}
