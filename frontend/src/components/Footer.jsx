import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ArrowUpRight } from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { useRainScene } from '../context/RainSceneContext';

export function Footer() {
  const { settings, socialLinks } = useSite();
  const { paused, loading, togglePaused } = useRainScene();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/15 bg-[#0b1318]/75 text-white backdrop-blur-2xl">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-2 text-[22px] font-semibold tracking-[-0.04em] text-white">
              <svg viewBox="0 0 24 28" fill="none" className="h-[22px] w-[18px]" aria-hidden="true">
                <path d="M12 2C9 7 3 13 3 18a9 9 0 0018 0c0-5-6-11-9-16Z" stroke="currentColor" strokeWidth="1.5" />
              </svg>
              <span>{(settings.site_name || 'Agency.nv').toLowerCase()}</span>
            </Link>
            <p className="mt-4 max-w-sm text-[14.5px] leading-relaxed text-white/70">
              {settings.footer_description}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {socialLinks.map((link) => (
                <a
                  key={link.id || link.platform}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-[12.5px] font-medium text-white/85 transition hover:border-white/45 hover:bg-white/12 hover:text-white"
                >
                  {link.platform}
                  <ArrowUpRight className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-white/45">
                Company
              </h3>
              <ul className="mt-4 space-y-3 text-[14px] text-white/75">
                <li><Link to="/" className="transition hover:text-white">Home</Link></li>
                <li><Link to="/#about" className="transition hover:text-white">About Us</Link></li>
                <li><Link to="/work" className="transition hover:text-white">Our Work</Link></li>
                <li><Link to="/insights" className="transition hover:text-white">Insights</Link></li>
                <li><Link to="/contact" className="transition hover:text-white">Contact Us</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-white/45">
                Services
              </h3>
              <ul className="mt-4 space-y-3 text-[14px] text-white/75">
                <li><Link to="/services/startups" className="transition hover:text-white">Startups & MVPs</Link></li>
                <li><Link to="/services/web-development" className="transition hover:text-white">Web Development</Link></li>
                <li><Link to="/services/mobile-applications" className="transition hover:text-white">Mobile Applications</Link></li>
                <li><Link to="/services/ui-ux-design" className="transition hover:text-white">UI/UX Design</Link></li>
                <li><Link to="/services/digital-transformation" className="transition hover:text-white">Digital Transformation</Link></li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-[12px] font-semibold uppercase tracking-wider text-white/45">
                Contact
              </h3>
              <ul className="mt-4 space-y-3 text-[14px] text-white/75">
                <li className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                  <a href={`mailto:${settings.contact_email}`} className="transition hover:text-white">
                    {settings.contact_email}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                  <span>{settings.contact_phone}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                  <span>{settings.address}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-7 text-[13px] text-white/65 sm:flex-row">
          <p>© {year} {settings.site_name || 'Agency.nv'}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/book-call" className="transition hover:text-white">Book a Discovery Call</Link>
            <button
              type="button"
              onClick={togglePaused}
              aria-pressed={paused}
              className="inline-flex items-center gap-2.5 text-[13.5px] font-medium text-white/85 transition hover:text-white"
            >
              <span>{loading ? 'Opening window' : paused ? 'Resume rain' : 'Pause rain'}</span>
              <span className="grid h-7 w-7 place-items-center rounded-full border border-white/40 text-[11px]" aria-hidden="true">
                {paused ? '▷' : 'Ⅱ'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
