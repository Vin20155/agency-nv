import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ArrowUpRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useSite } from '../context/SiteContext';

export function Footer() {
  const { settings, socialLinks } = useSite();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#E5EAF0] bg-[#0F172A] text-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link to="/" className="inline-flex items-center">
              {(() => {
                const name = settings.site_name || 'Agency.nv';
                const parts = name.split('.');
                if (parts.length > 1) {
                  return (
                    <span className="font-display text-[24px] font-bold tracking-[-0.03em]">
                      <span className="text-[#65A9ED]">{parts[0]}.</span>
                      <span className="text-white">{parts.slice(1).join('.')}</span>
                    </span>
                  );
                }
                return (
                  <span className="font-display text-[24px] font-bold tracking-[-0.03em] text-white">
                    {name}
                  </span>
                );
              })()}
            </Link>
            <p className="mt-4 max-w-sm text-[14.5px] leading-relaxed text-slate-300">
              {settings.footer_description}
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              {socialLinks.map((link) => (
                <a
                  key={link.id || link.platform}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-800/70 px-3.5 py-1.5 text-[12.5px] font-medium text-slate-200 transition hover:border-[#65A9ED] hover:text-white"
                >
                  {link.platform}
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#65A9ED]" />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="text-[13px] font-semibold uppercase tracking-wider text-slate-400">
                Company
              </h3>
              <ul className="mt-4 space-y-3 text-[14px] text-slate-300">
                <li>
                  <Link to="/" className="transition hover:text-white">Home</Link>
                </li>
                <li>
                  <Link to="/#about" className="transition hover:text-white">About Us</Link>
                </li>
                <li>
                  <Link to="/work" className="transition hover:text-white">Our Work</Link>
                </li>
                <li>
                  <Link to="/insights" className="transition hover:text-white">Insights</Link>
                </li>
                <li>
                  <Link to="/contact" className="transition hover:text-white">Contact Us</Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[13px] font-semibold uppercase tracking-wider text-slate-400">
                Services
              </h3>
              <ul className="mt-4 space-y-3 text-[14px] text-slate-300">
                <li>
                  <Link to="/services/startups" className="transition hover:text-white">Startups & MVPs</Link>
                </li>
                <li>
                  <Link to="/services/web-development" className="transition hover:text-white">Web Development</Link>
                </li>
                <li>
                  <Link to="/services/mobile-applications" className="transition hover:text-white">Mobile Applications</Link>
                </li>
                <li>
                  <Link to="/services/ui-ux-design" className="transition hover:text-white">UI/UX Design</Link>
                </li>
                <li>
                  <Link to="/services/digital-transformation" className="transition hover:text-white">Digital Transformation</Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="text-[13px] font-semibold uppercase tracking-wider text-slate-400">
                Contact
              </h3>
              <ul className="mt-4 space-y-3 text-[14px] text-slate-300">
                <li className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#65A9ED]" />
                  <a href={`mailto:${settings.contact_email}`} className="transition hover:text-white">
                    {settings.contact_email}
                  </a>
                </li>
                <li className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#65A9ED]" />
                  <span>{settings.contact_phone}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#65A9ED]" />
                  <span>{settings.address}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-8 text-[13px] text-slate-400 sm:flex-row">
          <p>© {year} {settings.site_name || 'Agency.nv'}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/book-call" className="transition hover:text-white">Book a Discovery Call</Link>
            <Link to="/admin/login" className="transition hover:text-[#65A9ED]">Admin Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
