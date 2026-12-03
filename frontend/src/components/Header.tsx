import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { User, MessageCircle, LayoutDashboard, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Header({
  isLoggedIn,
  onLogout,
}: {
  activePage?: string;
  setActivePage?: (page: string) => void;
  openCheckout?: () => void;
  isLoggedIn: boolean;
  onLogin?: () => void;
  onLogout: () => void;
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isRootPath = location.pathname === '/' || location.pathname === '';

  const sectionNavItems = [
    { id: 'hero', label: 'Beranda' },
    { id: 'about', label: 'Tentang Kami' },
    { id: 'pilihan-berbagi', label: 'Pilihan Berbagi' },
    { id: 'laporan', label: 'Laporan' },
    { id: 'struktur-organisasi', label: 'Struktur' },
    { id: 'kontak', label: 'Kontak' },
  ];

  const scrollToSection = (sectionId: string) => {
    setActiveSection(sectionId);
    setIsMobileMenuOpen(false);
    if (!isRootPath) {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return;
    }
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
      if (!isRootPath) return;

      const offset = 120;
      let current = 'hero';
      for (const item of sectionNavItems) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= offset) {
          current = item.id;
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isRootPath]);

  return (
    <>
      <header
      className={`w-full sticky top-0 z-50 transition-all duration-200 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs'
          : 'bg-white border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo Brand Link */}
          <Link
            to="/"
            className="flex items-center gap-2.5 cursor-pointer flex-shrink-0"
          >
            <img
              src="/images/logo.jpg"
              alt="Semarang Infak"
              className="h-9 sm:h-11 w-auto object-contain rounded-full shadow-xs"
            />
            <span className="md:hidden text-sm sm:text-base font-medium tracking-tight text-slate-800">
              Amaliah
            </span>
          </Link>

          {/* Desktop Nav - Sesuai Section Landing Page */}
          <nav className="hidden md:flex items-center gap-5 lg:gap-6 flex-shrink-0">
            {sectionNavItems.map((item) => {
              const isActive = isRootPath && activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className={`text-sm transition-colors cursor-pointer ${
                    isActive
                      ? 'text-emerald-700 font-semibold'
                      : 'text-slate-600 font-medium hover:text-emerald-700'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}

            <div className="w-px h-6 bg-slate-200 mx-2"></div>

            {isRootPath && (
              !isLoggedIn ? (
                <Link
                  to="/login"
                  className="text-sm md:text-base font-semibold bg-emerald-600 text-white px-6 py-2.5 rounded-full hover:bg-emerald-700 active:scale-95 transition-all shadow-xs"
                >
                  Masuk
                </Link>
              ) : (
                <Link
                  to="/dashboard"
                  className="text-xs sm:text-sm font-semibold bg-emerald-600 text-white px-5 py-2.5 rounded-full hover:bg-emerald-700 active:scale-95 transition-all shadow-xs flex items-center gap-2"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
              )
            )}

            {isLoggedIn && (
              <div className="flex items-center gap-3">
                <NavLink
                  to="/profile"
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-all ${
                      isActive
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`
                  }
                  title="Profil Akun"
                >
                  <User className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Akun Saya</span>
                </NavLink>
                <button
                  onClick={onLogout}
                  className="text-xs sm:text-sm font-medium text-slate-500 hover:text-rose-500 transition-colors cursor-pointer"
                >
                  Keluar
                </button>
              </div>
            )}
          </nav>

          {/* Mobile Right Controls (Hamburger Menu) */}
          <div className="flex md:hidden flex-1 items-center justify-end">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              className="p-2 rounded-xl text-slate-700 hover:text-emerald-700 hover:bg-slate-100 transition-colors cursor-pointer flex-shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>

    {/* Full-Height Smooth Mobile Sidebar */}
    <AnimatePresence>
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm touch-none"
          />

          {/* Full-Height Slide-Over Sidebar */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-0 right-0 h-[100dvh] w-72 max-w-[82vw] bg-white border-l border-slate-200 flex flex-col justify-between z-10 will-change-transform"
          >
            {/* Sidebar Header (Close Button Only) */}
            <div className="px-4 h-14 flex items-center justify-end shrink-0">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Tutup menu"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sidebar Nav Items */}
            <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-1">
              {sectionNavItems.map((item) => {
                const isActive = isRootPath && activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-emerald-50 text-emerald-700 font-semibold'
                        : 'text-slate-600 font-medium hover:bg-slate-50 hover:text-slate-800'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}

              <div className="my-3 border-t border-slate-200/80" />

              <Link
                to="/advisor"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>Konsultasi Amaliah AI</span>
              </Link>
            </nav>

            {/* Sidebar Bottom Actions */}
            <div className="p-4 border-t border-slate-200/80 space-y-2 shrink-0 bg-slate-50/50">
              {isLoggedIn ? (
                <>
                  <Link
                    to="/dashboard"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>Dashboard</span>
                  </Link>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/profile"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="py-2 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5"
                    >
                      <User className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Akun Saya</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        onLogout();
                      }}
                      className="py-2 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-rose-600 cursor-pointer"
                    >
                      Keluar
                    </button>
                  </div>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center transition-colors"
                >
                  Masuk ke Akun
                </Link>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
    </>
  );
}
