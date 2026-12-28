import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Star,
  Target,
  Compass,
  Clock,
  Calendar,
} from 'lucide-react';
import api from '../services/api';
import { useSite } from '../context/SiteContext';
import { useLanguage } from '../context/LanguageContext';
import { useRainScene } from '../context/RainSceneContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { AvatarBadge } from '../components/AvatarBadge';
import { ServiceIcon } from '../components/ServiceIcon';
import { SectionReveal } from '../components/SectionReveal';
import { resolveMediaUrl } from '../utils/media';
import { formatDate, parseListField } from '../utils/formatters';

const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Discover',
    description: 'Understand the business, audience, goals, and technical requirements through focused workshops.',
  },
  {
    number: '02',
    title: 'Design',
    description: 'Create wireframes, clickable prototypes, and clean user interfaces validated before engineering.',
  },
  {
    number: '03',
    title: 'Develop',
    description: 'Build scalable web and mobile applications using React, Laravel, and modern cloud standards.',
  },
  {
    number: '04',
    title: 'Launch & Grow',
    description: 'Deploy seamlessly, monitor performance, maintain reliability, and continuously iterate.',
  },
];

export function HomePage() {
  const { settings } = useSite();
  const { lang, t } = useLanguage();
  const { scenes, selected, previews, paused, loading: rainLoading, chooseScene, togglePaused } = useRainScene();
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [activeServiceId, setActiveServiceId] = useState(null);
  const [quickProjectType, setQuickProjectType] = useState('Custom Web Application');
  const [quickBrief, setQuickBrief] = useState('');
  const [portfolios, setPortfolios] = useState([]);
  const [posts, setPosts] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  useDocumentTitle(
    `${settings.site_name || 'Agency.nv'} — Modern Digital Agency`,
    'We build websites, apps, and platforms — user-first, outcome-driven.'
  );

  useEffect(() => {
    let active = true;
    async function loadHomepageData() {
      try {
        const [srvRes, pfRes, blogRes, testRes, clientRes] = await Promise.all([
          api.get('/services'),
          api.get('/portfolios?per_page=6'),
          api.get('/blog?per_page=3'),
          api.get('/testimonials'),
          api.get('/clients'),
        ]);
        if (!active) return;

        const loadedServices = srvRes.data?.data || [];
        setServices(loadedServices);
        if (loadedServices.length > 0) {
          setActiveServiceId(loadedServices[0].id);
        }
        setPortfolios(pfRes.data?.data?.data || []);
        setPosts(blogRes.data?.data?.data || []);
        setTestimonials(testRes.data?.data || []);
        setClients(clientRes.data?.data || []);
      } catch {
        // Leave graceful empty states if API is temporarily unreachable
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomepageData();
    return () => {
      active = false;
    };
  }, []);

  const activeService = services.find((s) => s.id === activeServiceId) || services[0];

  const handleQuickStart = (e) => {
    e.preventDefault();
    const params = new URLSearchParams({ type: quickProjectType });
    if (quickBrief.trim()) params.set('project', quickBrief.trim());
    navigate(`/book-call?${params.toString()}`);
  };

  return (
    <div className="text-white">
      {/* HERO — Rain Atlas Composition */}
      <section className="relative flex min-h-[100svh] flex-col justify-between pt-[104px] pb-10">
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-between px-5 sm:px-8 lg:px-10">
          {/* Two-column Hero: Giant Headline + Minimal Matte Glass Action Card */}
          <div className="grid items-start gap-10 py-10 lg:grid-cols-12 lg:gap-12 lg:py-16">
            <motion.div
              initial={{ opacity: 0, x: -32 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 xl:col-span-8"
            >
              <h1 className="font-display text-[48px] font-extrabold leading-[0.94] tracking-[-0.055em] text-white drop-shadow-[0_4px_28px_rgba(0,0,0,0.3)] sm:text-[68px] lg:text-[82px] xl:text-[92px]">
                {lang === 'kh' ? (
                  <>
                    {t.hero.headlineStart}
                    <span style={{ color: 'var(--accent)' }}>{t.hero.headlineHighlight}</span>
                  </>
                ) : (
                  <>
                    BUILD YOUR
                    <br />
                    <span style={{ color: 'var(--accent)' }}>DIGITAL EDGE</span>
                  </>
                )}
              </h1>

              <p className="mt-7 max-w-xl text-[17px] leading-[1.65] text-white/85 drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)] sm:text-[18.5px]">
                {lang === 'kh'
                  ? t.hero.description
                  : settings.hero_description || t.hero.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <a
                  href="#work"
                  className="group inline-flex items-center gap-3 border-b border-white/60 pb-2 text-[15.5px] font-semibold text-white transition hover:border-white"
                >
                  <span>{t.hero.seeImpact}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </motion.div>

            {/* Right: Minimal Matte Glass Action Card (inspired by Rain Atlas FocusSession) */}
            <motion.aside
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.85, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="ra-glass w-full rounded-[20px] p-7 sm:p-8 lg:col-span-5 xl:col-span-4"
            >
              <form onSubmit={handleQuickStart} className="flex flex-col">
                <label htmlFor="quick-brief" className="sr-only">
                  Your next project idea
                </label>
                <input
                  id="quick-brief"
                  type="text"
                  value={quickBrief}
                  onChange={(e) => setQuickBrief(e.target.value)}
                  placeholder="Your next project idea"
                  className="w-full border-b border-white/30 bg-transparent pb-4 text-[18px] font-medium text-white placeholder-white/60 outline-none transition focus:border-white"
                />

                <div className="my-8 grid grid-cols-3 divide-x divide-white/15 text-center">
                  <div className="px-2">
                    <div className="font-display text-[30px] font-semibold leading-none tracking-[-0.04em] text-white tabular-nums">
                      {portfolios.length || '—'}
                    </div>
                    <div className="mt-1.5 text-[12px] text-white/65">Projects</div>
                  </div>
                  <div className="px-2">
                    <div className="font-display text-[30px] font-semibold leading-none tracking-[-0.04em] text-white tabular-nums">
                      {services.length || '—'}
                    </div>
                    <div className="mt-1.5 text-[12px] text-white/65">Services</div>
                  </div>
                  <div className="px-2">
                    <div className="font-display text-[30px] font-semibold leading-none tracking-[-0.04em] text-white tabular-nums">
                      {posts.length || '—'}
                    </div>
                    <div className="mt-1.5 text-[12px] text-white/65">Articles</div>
                  </div>
                </div>

                <label htmlFor="quick-project-type" className="sr-only">
                  Project type
                </label>
                <select
                  id="quick-project-type"
                  value={quickProjectType}
                  onChange={(e) => setQuickProjectType(e.target.value)}
                  className="mx-auto mb-6 cursor-pointer rounded-full bg-transparent px-4 py-2 text-center text-[15px] font-medium text-white/90 outline-none transition hover:bg-white/10"
                >
                  {[
                    'Custom Web Application',
                    'Startup MVP',
                    'Business / Corporate Website',
                    'E-commerce Platform',
                    'Mobile Application',
                    'UI/UX Design',
                    'Digital Transformation',
                  ].map((opt) => (
                    <option key={opt} value={opt} className="bg-[#1b2b33] text-white">
                      {opt}
                    </option>
                  ))}
                </select>

                <button
                  type="submit"
                  className="ra-btn-accent flex h-[52px] w-full items-center justify-center rounded-[10px] text-[16px] font-semibold tracking-[-0.01em]"
                >
                  {t.nav.bookCall}
                </button>
              </form>
            </motion.aside>
          </div>

          {/* Bottom of Hero: Atmosphere Picker (Tokyo / Neon / Dusk) */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="pt-4"
          >
            <div className="mb-3.5 flex items-center justify-between gap-4">
              <h2 className="text-[15px] font-semibold tracking-[-0.02em] text-white/90">
                Choose your atmosphere
              </h2>
              <button
                type="button"
                onClick={togglePaused}
                aria-pressed={paused}
                className="inline-flex items-center gap-2.5 text-[13.5px] font-medium text-white/85 transition hover:text-white"
              >
                <span>{rainLoading ? 'Opening window' : paused ? 'Resume rain' : 'Pause rain'}</span>
                <span className="grid h-7 w-7 place-items-center rounded-full border border-white/45 text-[11px]" aria-hidden="true">
                  {paused ? '▷' : 'Ⅱ'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Choose an atmosphere">
              {scenes.map((item, i) => {
                const isSelected = selected === i;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => chooseScene(i)}
                    className={`ra-glass flex items-center gap-4 rounded-[14px] p-3 text-left transition-all duration-200 hover:-translate-y-0.5 ${
                      isSelected
                        ? 'border-[color:var(--accent)] bg-[#f3f0db]/12'
                        : 'border-white/25 hover:bg-[#f3f0db]/10'
                    }`}
                  >
                    <img
                      src={previews[item.id] || item.image}
                      alt={item.name}
                      className="h-14 w-20 shrink-0 rounded-[7px] object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      <strong className="block font-display text-[20px] font-semibold leading-tight tracking-[-0.03em] text-white">
                        {item.name}
                      </strong>
                      <span className="block truncate text-[12.5px] text-white/70">
                        {item.caption}
                      </span>
                    </span>
                    <span className="self-start text-[16px] text-white/65" aria-hidden="true">
                      ↗
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* TRUSTED BRANDS */}
      <section className="border-y border-white/15 bg-[#0c151a]/55 py-10 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <p className="text-center text-[13.5px] font-medium text-white/65">
            {t.hero.trustedBrands}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-12 gap-y-5 lg:justify-between">
            {(clients.length > 0
              ? clients
              : [
                  { id: 1, name: 'Webflow' },
                  { id: 2, name: 'WordPress' },
                  { id: 3, name: 'Umbraco' },
                  { id: 4, name: 'Laravel' },
                  { id: 5, name: 'Shopify' },
                ]
            ).map((client) => (
              <div
                key={client.id}
                className="font-display text-[17px] font-semibold tracking-tight text-white/75 transition hover:text-white"
              >
                {client.logo ? (
                  <img
                    src={resolveMediaUrl(client.logo)}
                    alt={client.name}
                    className="h-7 w-auto object-contain opacity-80 brightness-0 invert transition hover:opacity-100"
                  />
                ) : (
                  client.name
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section id="services" className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <SectionReveal>
            <div className="grid items-start gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[12px] font-semibold text-white/90 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--accent)' }} />
                  {t.sections.capabilitiesBadge}
                </span>
                <h2 className="mt-4 font-display text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] text-white sm:text-[44px]">
                  {t.sections.servicesTitle}
                </h2>
                <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-white/75">
                  {t.sections.servicesSubtitle}
                </p>
                <div className="mt-7">
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-2 text-[14.5px] font-semibold transition hover:gap-3"
                    style={{ color: 'var(--accent)' }}
                  >
                    {t.sections.exploreServices}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Spotlight Matte Glass Service Card */}
              <div className="lg:col-span-7">
                {activeService && (
                  <motion.div
                    key={activeService.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                    className="ra-glass-dark rounded-[24px] p-7 sm:p-9"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div
                          className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-white/10"
                          style={{ color: 'var(--accent)' }}
                        >
                          <ServiceIcon name={activeService.icon} className="h-5 w-5" />
                        </div>
                        <h3 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-white">
                          {activeService.title}
                        </h3>
                      </div>
                      <Link
                        to={`/services/${activeService.slug}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white hover:text-[#102024]"
                        aria-label={`View ${activeService.title} details`}
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>

                    <p className="mt-5 text-[15.5px] leading-[1.7] text-white/80">
                      {activeService.short_description}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                      {parseListField(activeService.features).map((feature) => (
                        <span
                          key={feature}
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-3.5 py-1.5 text-[13px] font-medium text-white/90"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                          {feature}
                        </span>
                      ))}
                    </div>

                    <div className="mt-7 flex items-center justify-between border-t border-white/15 pt-5">
                      <span className="text-[13px] text-white/60">
                        Select any service card below
                      </span>
                      <Link
                        to={`/services/${activeService.slug}`}
                        className="ra-btn-accent inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[13.5px] font-semibold"
                      >
                        Service Details
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          </SectionReveal>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="ra-card h-56 animate-pulse rounded-[20px]" />
                ))
              : services.map((service, idx) => {
                  const isSelected = activeService?.id === service.id;
                  return (
                    <SectionReveal key={service.id} delay={idx * 0.04}>
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setActiveServiceId(service.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') setActiveServiceId(service.id);
                        }}
                        className={`ra-card group flex h-full cursor-pointer flex-col rounded-[20px] p-6 hover:-translate-y-1 ${
                          isSelected ? 'border-[color:var(--accent)] bg-[#f3f0db]/10' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div
                            className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 bg-white/10"
                            style={{ color: 'var(--accent)' }}
                          >
                            <ServiceIcon name={service.icon} className="h-5 w-5" />
                          </div>
                          <Link
                            to={`/services/${service.slug}`}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/60 transition hover:bg-white/15 hover:text-white"
                            aria-label={`Open ${service.title}`}
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </Link>
                        </div>

                        <h3 className="mt-5 font-display text-[19px] font-semibold text-white">
                          {service.title}
                        </h3>
                        <p className="mt-2.5 flex-1 text-[14px] leading-relaxed text-white/70">
                          {service.short_description}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-1.5">
                          {parseListField(service.features)
                            .slice(0, 3)
                            .map((feat) => (
                              <span
                                key={feat}
                                className="rounded-full bg-white/10 px-2.5 py-1 text-[11.5px] font-medium text-white/80"
                              >
                                {feat}
                              </span>
                            ))}
                        </div>
                      </div>
                    </SectionReveal>
                  );
                })}
          </div>
        </div>
      </section>

      {/* ABOUT US */}
      <section id="about" className="border-y border-white/15 bg-[#0b1318]/45 py-20 backdrop-blur-lg sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <SectionReveal className="lg:col-span-6">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[12px] font-semibold text-white/90">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--accent)' }} />
                About {settings.site_name || 'Agency.nv'}
              </span>
              <h2 className="mt-4 font-display text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] text-white sm:text-[44px]">
                Turning ideas into meaningful digital experiences.
              </h2>
              <p className="mt-5 text-[15.5px] leading-[1.7] text-white/75">
                We are a multidisciplinary product studio combining strategy, interface design, and full-stack engineering. Instead of heavy layers and slow handoffs, you collaborate directly with builders who care about measurable outcomes.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="ra-card rounded-[18px] p-5">
                  <Target className="h-5 w-5" style={{ color: 'var(--accent)' }} />
                  <h3 className="mt-3 text-[15px] font-semibold text-white">Mission & Vision</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/70">
                    Help ambitious teams ship calm, resilient software that users genuinely enjoy using.
                  </p>
                </div>
                <div className="ra-card rounded-[18px] p-5">
                  <Compass className="h-5 w-5" style={{ color: 'var(--accent)' }} />
                  <h3 className="mt-3 text-[15px] font-semibold text-white">Our Approach</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/70">
                    Validate early, design in systems, engineer cleanly, and iterate with real metrics.
                  </p>
                </div>
              </div>

              <ul className="mt-7 grid gap-2.5 sm:grid-cols-2">
                {[
                  'Senior-led product squads',
                  'Transparent weekly sprints',
                  'Decoupled, scalable architecture',
                  'Post-launch reliability support',
                ].map((point) => (
                  <li key={point} className="flex items-center gap-2 text-[14px] font-medium text-white/85">
                    <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                    {point}
                  </li>
                ))}
              </ul>
            </SectionReveal>

            <SectionReveal delay={0.1} className="lg:col-span-6">
              <div className="ra-glass rounded-[28px] p-5 sm:p-7">
                <div className="overflow-hidden rounded-[18px] border border-white/20">
                  <img
                    src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80"
                    alt="Digital agency team collaborating on product strategy"
                    loading="lazy"
                    className="h-[320px] w-full object-cover sm:h-[380px]"
                  />
                </div>
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {[
                    { value: '6 wks', label: 'Typical MVP' },
                    { value: '99.9%', label: 'Target Uptime' },
                    { value: '100%', label: 'Code Ownership' },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-white/15 bg-black/25 px-3 py-3 text-center"
                    >
                      <div className="font-display text-[20px] font-bold" style={{ color: 'var(--accent)' }}>
                        {stat.value}
                      </div>
                      <div className="mt-0.5 text-[11.5px] text-white/65">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </SectionReveal>
          </div>
        </div>
      </section>

      {/* PORTFOLIO */}
      <section id="work" className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <SectionReveal>
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[12px] font-semibold text-white/90">
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: 'var(--accent)' }} />
                  {t.sections.portfolioBadge}
                </span>
                <h2 className="mt-4 font-display text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] text-white sm:text-[44px]">
                  {t.sections.portfolioTitle}
                </h2>
              </div>
              <Link
                to="/work"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-[14px] font-semibold text-white backdrop-blur-md transition hover:border-white/50 hover:bg-white/15"
              >
                {t.sections.viewAllProjects}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </SectionReveal>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="ra-card h-96 animate-pulse rounded-[22px]" />
                ))
              : portfolios.map((project, idx) => (
                  <SectionReveal key={project.id} delay={idx * 0.04}>
                    <article className="ra-card group flex h-full flex-col overflow-hidden rounded-[22px] hover:-translate-y-1.5">
                      <Link to={`/work/${project.slug}`} className="relative block overflow-hidden bg-black/30">
                        {project.thumbnail ? (
                          <img
                            src={resolveMediaUrl(project.thumbnail)}
                            alt={project.title}
                            loading="lazy"
                            className="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="h-52 w-full bg-white/5" />
                        )}
                        {project.industry && (
                          <span className="absolute left-4 top-4 rounded-full border border-white/25 bg-[#0c151a]/70 px-3 py-1 text-[11.5px] font-semibold text-white backdrop-blur-md">
                            {project.industry}
                          </span>
                        )}
                      </Link>

                      <div className="flex flex-1 flex-col p-6">
                        <h3 className="font-display text-[19px] font-semibold text-white transition group-hover:opacity-90">
                          <Link to={`/work/${project.slug}`}>{project.title}</Link>
                        </h3>
                        <p className="mt-2.5 flex-1 text-[14px] leading-relaxed text-white/70">
                          {project.summary}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {parseListField(project.technologies)
                            .slice(0, 3)
                            .map((tech) => (
                              <span
                                key={tech}
                                className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11.5px] font-medium text-white/85"
                              >
                                {tech}
                              </span>
                            ))}
                        </div>

                        <div className="mt-5 border-t border-white/15 pt-4">
                          <Link
                            to={`/work/${project.slug}`}
                            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold transition group-hover:gap-2.5"
                            style={{ color: 'var(--accent)' }}
                          >
                            View Project
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  </SectionReveal>
                ))}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="border-y border-white/15 bg-[#0b1318]/45 py-20 backdrop-blur-lg sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <SectionReveal className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[12px] font-semibold text-white/90">
              {t.sections.processBadge}
            </span>
            <h2 className="mt-4 font-display text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] text-white sm:text-[44px]">
              {t.sections.processTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[15.5px] text-white/70">
              A structured, transparent four-stage delivery process built for momentum and quality.
            </p>
          </SectionReveal>

          <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {PROCESS_STEPS.map((step, idx) => (
              <SectionReveal key={step.number} delay={idx * 0.06}>
                <div className="ra-card flex h-full flex-col rounded-[22px] p-6">
                  <div
                    className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 font-display text-[17px] font-bold"
                    style={{ color: 'var(--accent)' }}
                  >
                    {step.number}
                  </div>
                  <h3 className="mt-5 font-display text-[20px] font-semibold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-white/70">
                    {step.description}
                  </p>
                </div>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* INSIGHTS / BLOG */}
      <section id="insights" className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <SectionReveal>
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[12px] font-semibold text-white/90">
                  {t.sections.insightsBadge}
                </span>
                <h2 className="mt-4 font-display text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] text-white sm:text-[44px]">
                  {t.sections.insightsTitle}
                </h2>
              </div>
              <Link
                to="/insights"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-[14px] font-semibold text-white transition hover:border-white/50 hover:bg-white/15"
              >
                {t.sections.readAllInsights}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </SectionReveal>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {posts.map((post, idx) => (
              <SectionReveal key={post.id} delay={idx * 0.05}>
                <article className="ra-card group flex h-full flex-col overflow-hidden rounded-[22px] hover:-translate-y-1">
                  <Link to={`/insights/${post.slug}`} className="block overflow-hidden bg-black/30">
                    {post.featured_image ? (
                      <img
                        src={resolveMediaUrl(post.featured_image)}
                        alt={post.title}
                        loading="lazy"
                        className="h-48 w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="h-48 w-full bg-white/5" />
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2 text-[12.5px] text-white/65">
                      <span className="rounded-full bg-white/12 px-3 py-0.5 font-semibold text-white">
                        {post.category?.name || 'Insights'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(post.published_at || post.created_at)}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-[19px] font-semibold leading-snug text-white">
                      <Link to={`/insights/${post.slug}`}>{post.title}</Link>
                    </h3>
                    <p className="mt-2.5 flex-1 text-[14px] leading-relaxed text-white/70">
                      {post.excerpt}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-white/15 pt-4">
                      <Link
                        to={`/insights/${post.slug}`}
                        className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold transition group-hover:gap-2.5"
                        style={{ color: 'var(--accent)' }}
                      >
                        Read More
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <span className="inline-flex items-center gap-1 text-[12px] text-white/60">
                        <Clock className="h-3.5 w-3.5" />
                        {post.read_time || 5} min read
                      </span>
                    </div>
                  </div>
                </article>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="border-t border-white/15 bg-[#0b1318]/45 py-20 backdrop-blur-lg sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <SectionReveal className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-[12px] font-semibold text-white/90">
              {t.sections.testimonialsBadge}
            </span>
            <h2 className="mt-4 font-display text-[34px] font-semibold leading-[1.1] tracking-[-0.03em] text-white sm:text-[44px]">
              {t.sections.testimonialsTitle}
            </h2>
          </SectionReveal>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {testimonials.map((item, idx) => (
              <SectionReveal key={item.id} delay={idx * 0.05}>
                <div className="ra-card flex h-full flex-col rounded-[22px] p-7">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-amber-300">
                      {Array.from({ length: item.rating || 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    {item.is_sample && (
                      <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/70">
                        Sample
                      </span>
                    )}
                  </div>
                  <p className="mt-5 flex-1 text-[15px] leading-[1.7] text-white/85">
                    “{item.quote}”
                  </p>
                  <div className="mt-6 flex items-center gap-3.5 border-t border-white/15 pt-5">
                    {item.avatar ? (
                      <img
                        src={resolveMediaUrl(item.avatar)}
                        alt={item.client_name}
                        loading="lazy"
                        className="h-11 w-11 rounded-full object-cover ring-2 ring-white/25"
                      />
                    ) : (
                      <AvatarBadge size="md" />
                    )}
                    <div>
                      <div className="text-[14.5px] font-semibold text-white">{item.client_name}</div>
                      <div className="text-[12.5px] text-white/65">
                        {item.role ? `${item.role}, ` : ''}{item.company}
                      </div>
                    </div>
                  </div>
                </div>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-10">
          <SectionReveal>
            <div className="ra-glass rounded-[32px] px-6 py-16 text-center sm:px-12 sm:py-20">
              <div className="mx-auto max-w-2xl">
                <h2 className="font-display text-[32px] font-semibold leading-[1.12] tracking-[-0.03em] text-white sm:text-[46px]">
                  {t.sections.ctaTitle}
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-[16px] leading-relaxed text-white/80">
                  {t.sections.ctaSubtitle}
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                  <Link
                    to="/book-call"
                    className="ra-btn-accent inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[15px] font-semibold"
                  >
                    {t.sections.startProject}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-7 py-3.5 text-[15px] font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                  >
                    {t.nav.contact}
                  </Link>
                </div>
              </div>
            </div>
          </SectionReveal>
        </div>
      </section>
    </div>
  );
}
