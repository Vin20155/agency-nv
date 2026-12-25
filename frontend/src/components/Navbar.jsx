import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { AvatarBadge } from './AvatarBadge';
import { useSite } from '../context/SiteContext';
import { useLanguage } from '../context/LanguageContext';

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

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6 lg:px-8">
      <div
        className={`mx-auto flex max-w-6xl items-center justify-between rounded-full px-5 py-2.5 transition-all duration-300 sm:px-6 ${
          scrolled
            ? 'bg-white/85 shadow-[0_14px_38px_-14px_rgba(16,24,40,0.14)] ring-1 ring-[#E5EAF0]/90 backdrop-blur-xl'
            : 'glass-pill'
        }`}
      >
        <Link to="/" className="flex items-center gap-2 focus:outline-none">
          <BrandLogo name={settings.site_name} logoUrl={settings.logo_url} />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary">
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
                className={`text-[14px] font-medium transition-colors ${
                  isActive ? 'text-[#2786E8]' : 'text-[#525A66] hover:text-[#101828]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Language Switch + CTA */}
        <div className="hidden items-center gap-3 md:flex">
          <div className="inline-flex items-center rounded-full border border-[#D8E2EE] bg-white/90 p-0.5 text-[11.5px] font-semibold">
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`rounded-full px-2.5 py-1 transition ${
                lang === 'en' ? 'bg-[#2786E8] text-white' : 'text-[#525A66] hover:text-[#101828]'
              }`}
              aria-label="Switch to English"
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('kh')}
              className={`rounded-full px-2.5 py-1 transition ${
                lang === 'kh' ? 'bg-[#2786E8] text-white' : 'text-[#525A66] hover:text-[#101828]'
              }`}
              aria-label="Switch to Khmer"
            >
              KH
            </button>
          </div>

          <Link
            to="/book-call"
            className="group inline-flex items-center gap-2.5 rounded-full border border-[#D8E2EE] bg-white py-1.5 pl-1.5 pr-4 text-[13.5px] font-medium text-[#101828] shadow-[0_2px_10px_rgba(16,24,40,0.04)] transition-all hover:border-[#2786E8]/50 hover:shadow-[0_6px_20px_-6px_rgba(39,134,232,0.28)]"
          >
            <AvatarBadge size="sm" />
            <span>{t.nav.bookCall}</span>
          </Link>
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'kh' : 'en')}
            className="rounded-full border border-[#E5EAF0] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#2786E8]"
            aria-label="Toggle language"
          >
            {lang === 'en' ? 'KH' : 'EN'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E5EAF0] bg-white/90 text-[#101828] transition hover:bg-[#EAF4FF]"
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
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="mx-auto mt-3 max-w-5xl overflow-hidden rounded-3xl border border-[#E5EAF0] bg-white/95 p-5 shadow-xl backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={(e) => handleNavClick(e, item)}
                  className="rounded-xl px-4 py-3 text-[15px] font-medium text-[#101828] transition hover:bg-[#EAF4FF] hover:text-[#2786E8]"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/services"
                className="rounded-xl px-4 py-3 text-[15px] font-medium text-[#101828] transition hover:bg-[#EAF4FF] hover:text-[#2786E8]"
              >
                {t.nav.services}
              </Link>
            </div>
            <div className="mt-4 border-t border-[#E5EAF0] pt-4">
              <Link
                to="/book-call"
                className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[#2786E8] px-5 py-3 text-[14px] font-semibold text-white shadow-sm transition hover:bg-[#1B6BC4]"
              >
                <AvatarBadge size="sm" />
                <span>{t.nav.bookCall}</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
