import { Routes, Route, useLocation } from 'react-router-dom';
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

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <div
      className="min-h-screen font-[Vazirmatn] bg-[radial-gradient(circle_at_top_right,rgba(204,235,231,0.7),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(230,245,243,0.9),transparent_30%),linear-gradient(180deg,#f3f7f6_0%,#edf3f1_45%,#e9f0ee_100%)]"
      dir="rtl"
    >
      <ScrollToTop />

      {/* Cinematic Promo Banner */}
      <PromoBanner />

      {/* Top Bar */}
      <TopBar />

      {/* Header */}
      <Header />

      {/* Page Content */}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/blog" element={<BlogPage />} />
      </Routes>

      {/* Footer */}
      <Footer />

      {/* Mobile Bottom Navigation */}
      <MobileNav />
    </div>
  );
}
