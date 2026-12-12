import PromoBanner from '@/components/PromoBanner';
import TopBar from '@/components/TopBar';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileNav from '@/components/MobileNav';
import NotifBot from '@/components/NotifBot';
import VisitorTracker from '@/components/VisitorTracker';

// Store chrome (announcement bar + header + footer + mobile nav),
// shared by every public storefront page.
export default function StoreLayout({ children }: { children: React.ReactNode }) {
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
      <NotifBot />
      <VisitorTracker />
    </div>
  );
}
