import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useLanguage } from '../context/LanguageContext';
import { resolveMediaUrl } from '../utils/media';

function DropMark() {
  return (
    <svg viewBox="0 0 24 28" fill="none" className="h-[26px] w-[20px] shrink-0" aria-hidden="true">
      <path d="M12 2C9 7 3 13 3 18a9 9 0 0018 0c0-5-6-11-9-16Z" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function Navbar() {
  const { settings } = useSite();
  const { lang, setLang, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { label: t.nav.about, hash: 'about', to: '/#about' },
    { label: t.nav.work, hash: 'work', to: '/work' },
    { label: t.nav.insights, hash: 'insights', to: '/insights' },
    { label: t.nav.contact, hash: 'contact', to: '/contact' },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const handleNavClick = (event, item) => {
    if (item.hash === 'about') {
      event.preventDefault();
      if (location.pathname !== '/') {
        navigate('/#about');
        setTimeout(() => {
          document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
      }
      setMobileOpen(false);
    }
  };

  const siteName = settings.site_name || 'Agency.nv';

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/15 bg-[#0f191e]/75 backdrop-blur-xl'
          : 'border-b border-white/15 bg-[#10191a]/20 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8 lg:px-10">
        {/* Left: Rain Atlas Drop + Agency.nv */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-[24px] font-semibold tracking-[-0.04em] text-white transition hover:opacity-90"
        >
          {settings.logo_url ? (
            <img
              src={resolveMediaUrl(settings.logo_url)}
              alt={siteName}
              className="h-8 w-auto object-contain"
            />
          ) : (
            <>
              <DropMark />
              <span className="font-display leading-none">{siteName.toLowerCase()}</span>
            </>
          )}
        </Link>

        {/* Center: Clean minimal navigation */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {navItems.map((item) => {
            const isActive =
              (item.to === '/work' && location.pathname.startsWith('/work')) ||
              (item.to === '/insights' && location.pathname.startsWith('/insights')) ||
              (item.to === '/contact' && location.pathname.startsWith('/contact'));

            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={(e) => handleNavClick(e, item)}
                className={`text-[15px] font-medium transition-colors ${
                  isActive ? 'text-white' : 'text-white/75 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: EN/KH Switch + Book Call pill */}
        <div className="hidden items-center gap-3 md:flex">
          <div className="inline-flex items-center rounded-full border border-white/20 bg-white/10 p-0.5 text-[11.5px] font-semibold backdrop-blur-md">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`rounded-full px-2.5 py-1 transition ${
                lang === 'en' ? 'bg-white text-[#102024]' : 'text-white/75 hover:text-white'
              }`}
              aria-label="Switch to English"
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('kh')}
              className={`rounded-full px-2.5 py-1 transition ${
                lang === 'kh' ? 'bg-white text-[#102024]' : 'text-white/75 hover:text-white'
              }`}
              aria-label="Switch to Khmer"
            >
              KH
            </button>
          </div>

          <Link
            to="/book-call"
            className="inline-flex h-[42px] items-center justify-center rounded-full bg-[#f4f5ec] px-5 text-[14px] font-semibold text-[#102024] transition hover:-translate-y-0.5 hover:bg-white"
          >
            {t.nav.bookCall}
          </Link>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'kh' : 'en')}
            className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur-md"
            aria-label="Toggle language"
          >
            {lang === 'en' ? 'KH' : 'EN'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mx-3 mb-3 overflow-hidden rounded-2xl border border-white/20 bg-[#12232b]/92 p-4 backdrop-blur-2xl md:hidden"
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={(e) => handleNavClick(e, item)}
                  className="rounded-xl px-4 py-3 text-[15px] font-medium text-white/90 transition hover:bg-white/10 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/services"
                className="rounded-xl px-4 py-3 text-[15px] font-medium text-white/90 transition hover:bg-white/10 hover:text-white"
              >
                {t.nav.services}
              </Link>
            </div>
            <div className="mt-3 border-t border-white/15 pt-3">
              <Link
                to="/book-call"
                className="ra-btn-accent flex w-full items-center justify-center rounded-full px-5 py-3 text-[14.5px] font-semibold"
              >
                {t.nav.bookCall}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
