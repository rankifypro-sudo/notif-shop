import { Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import DashHeader from './components/DashHeader';
import Overview from './pages/Overview';
import BannersPage from './pages/BannersPage';
import ProductsPage from './pages/ProductsPage';
import BlogManagePage from './pages/BlogManagePage';

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="p-6 flex items-center justify-center min-h-[60vh]">
      <div className="text-center">
        <div className="w-20 h-20 bg-teal-50 rounded-3xl flex items-center justify-center mx-auto mb-4">
          <span className="text-4xl">🚧</span>
        </div>
        <h3 className="text-xl font-black text-gray-700">{title}</h3>
        <p className="text-gray-400 mt-2">این صفحه در حال توسعه است</p>
      </div>
    </div>
  );
}

export default function DashboardLayout() {
  return (
    <div className="flex min-h-screen bg-gray-50/80 font-[Vazirmatn]" dir="rtl">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Routes>
          <Route path="/" element={<><DashHeader title="داشبورد" /><Overview /></>} />
          <Route path="/products" element={<><DashHeader title="محصولات" /><ProductsPage /></>} />
          <Route path="/banners" element={<><DashHeader title="مدیریت بنرها" /><BannersPage /></>} />
          <Route path="/blog" element={<><DashHeader title="وبلاگ" /><BlogManagePage /></>} />
          <Route path="/orders" element={<><DashHeader title="سفارشات" /><PlaceholderPage title="مدیریت سفارشات" /></>} />
          <Route path="/analytics" element={<><DashHeader title="تحلیل فروش" /><PlaceholderPage title="تحلیل و گزارشات" /></>} />
          <Route path="/discounts" element={<><DashHeader title="تخفیف‌ها" /><PlaceholderPage title="مدیریت تخفیف‌ها" /></>} />
          <Route path="/users" element={<><DashHeader title="کاربران" /><PlaceholderPage title="مدیریت کاربران" /></>} />
          <Route path="/settings" element={<><DashHeader title="تنظیمات" /><PlaceholderPage title="تنظیمات سیستم" /></>} />
        </Routes>
      </div>
    </div>
  );
}
