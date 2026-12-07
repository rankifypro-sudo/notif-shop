import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import PromoBanner from './components/PromoBanner';
import TopBar from './components/TopBar';
import Header from './components/Header';
import Footer from './components/Footer';
import MobileNav from './components/MobileNav';
import HomePage from './pages/HomePage';
import ContactPage from './pages/ContactPage';
import AboutPage from './pages/AboutPage';
import BlogPage from './pages/BlogPage';

// Dashboard imports
import AdminLoginPage from './dashboard/pages/AdminLoginPage';
import Sidebar from './dashboard/components/Sidebar';
import DashHeader from './dashboard/components/DashHeader';
import Overview from './dashboard/pages/Overview';
import BannersPage from './dashboard/pages/BannersPage';
import ProductsPage from './dashboard/pages/ProductsPage';
import BlogManagePage from './dashboard/pages/BlogManagePage';
import ProductFormPage from './dashboard/pages/ProductFormPage';
import CategoriesPage from './dashboard/pages/CategoriesPage';
import TagsPage from './dashboard/pages/TagsPage';
import OrdersPage from './dashboard/pages/OrdersPage';
import BlogPostFormPage from './dashboard/pages/BlogPostFormPage';
import BlogCategoriesPage from './dashboard/pages/BlogCategoriesPage';
import BlogTagsPage from './dashboard/pages/BlogTagsPage';
import PromosPage from './dashboard/pages/PromosPage';
import UsersPage from './dashboard/pages/UsersPage';
import SettingsPage from './dashboard/pages/SettingsPage';
import AnalyticsPage from './dashboard/pages/AnalyticsPage';
import CRMPage from './dashboard/pages/CRMPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-screen font-[Vazirmatn] bg-[radial-gradient(circle_at_top_right,rgba(204,235,231,0.7),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(230,245,243,0.9),transparent_30%),linear-gradient(180deg,#f3f7f6_0%,#edf3f1_45%,#e9f0ee_100%)]"
      dir="rtl"
    >
      <PromoBanner />
      <TopBar />
      <Header />
      {children}
      <Footer />
      <MobileNav />
    </div>
  );
}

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

function AdminLayout({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <div className="flex min-h-screen bg-gray-50/80 font-[Vazirmatn]" dir="rtl">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <DashHeader title={title} />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

// Admin route guard
function RequireAdmin({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('admin_token');
  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>

        {/* ─── صفحه لاگین ادمین (عمومی، بدون guard) ─── */}
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* ─── صفحات ادمین (محافظت‌شده) ─── */}
        <Route path="/admin" element={
          <RequireAdmin>
            <AdminLayout title="داشبورد"><Overview /></AdminLayout>
          </RequireAdmin>
        } />
        <Route path="/admin/products" element={
          <RequireAdmin>
            <AdminLayout title="محصولات"><ProductsPage /></AdminLayout>
          </RequireAdmin>
        } />
        <Route path="/admin/products/new" element={
          <RequireAdmin>
            <AdminLayout title="محصول جدید"><ProductFormPage /></AdminLayout>
          </RequireAdmin>
        } />
        <Route path="/admin/categories" element={
          <RequireAdmin>
            <AdminLayout title="دسته‌بندی‌ها"><CategoriesPage /></AdminLayout>
          </RequireAdmin>
        } />
        <Route path="/admin/tags" element={
          <RequireAdmin>
            <AdminLayout title="برچسب‌ها"><TagsPage /></AdminLayout>
          </RequireAdmin>
        } />
        <Route path="/admin/banners" element={
          <RequireAdmin>
            <AdminLayout title="مدیریت بنرها"><BannersPage /></AdminLayout>
          </RequireAdmin>
        } />
        <Route path="/admin/blog" element={
          <RequireAdmin>
            <AdminLayout title="نوشته‌ها"><BlogManagePage /></AdminLayout>
          </RequireAdmin>
        } />
        <Route path="/admin/blog/new" element={
          <RequireAdmin>
            <AdminLayout title="نوشته جدید"><BlogPostFormPage /></AdminLayout>
          </RequireAdmin>
        } />
        <Route path="/admin/blog/edit/:id" element={
          <RequireAdmin>
            <AdminLayout title="ویرایش نوشته"><BlogPostFormPage /></AdminLayout>
          </RequireAdmin>
        } />
        <Route path="/admin/blog/categories" element={
          <RequireAdmin>
            <AdminLayout title="دسته‌بندی نوشته‌ها"><BlogCategoriesPage /></AdminLayout>
          </RequireAdmin>
        } />
        <Route path="/admin/blog/tags" element={
          <RequireAdmin>
            <AdminLayout title="برچسب نوشته‌ها"><BlogTagsPage /></AdminLayout>
          </RequireAdmin>
        } />
        <Route path="/admin/orders" element={
          <RequireAdmin>
            <AdminLayout title="سفارشات"><OrdersPage /></AdminLayout>
          </RequireAdmin>
        } />
        <Route path="/admin/promos" element={
          <RequireAdmin>
            <AdminLayout title="پروموشن"><PromosPage /></AdminLayout>
          </RequireAdmin>
        } />
        <Route path="/admin/analytics" element={
          <RequireAdmin>
            <AdminLayout title="تحلیل و گزارشات"><AnalyticsPage /></AdminLayout>
          </RequireAdmin>
        } />
        <Route path="/admin/crm" element={
          <RequireAdmin>
            <AdminLayout title="CRM"><CRMPage /></AdminLayout>
          </RequireAdmin>
        } />
        <Route path="/admin/users" element={
          <RequireAdmin>
            <AdminLayout title="کاربران"><UsersPage /></AdminLayout>
          </RequireAdmin>
        } />
        <Route path="/admin/settings" element={
          <RequireAdmin>
            <AdminLayout title="تنظیمات"><SettingsPage /></AdminLayout>
          </RequireAdmin>
        } />

        {/* ─── صفحات فروشگاه ─── */}
        <Route path="/" element={<StoreLayout><HomePage /></StoreLayout>} />
        <Route path="/contact" element={<StoreLayout><ContactPage /></StoreLayout>} />
        <Route path="/about" element={<StoreLayout><AboutPage /></StoreLayout>} />
        <Route path="/blog" element={<StoreLayout><BlogPage /></StoreLayout>} />

        {/* fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
