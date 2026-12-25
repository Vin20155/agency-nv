import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Star,
  Sparkles,
  Target,
  Compass,
  Layers,
  Clock,
  Calendar,
} from 'lucide-react';
import api from '../services/api';
import { useSite } from '../context/SiteContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { AvatarBadge } from '../components/AvatarBadge';
import { BrandMark } from '../components/BrandMark';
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
  const [services, setServices] = useState([]);
  const [activeServiceId, setActiveServiceId] = useState(null);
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

  return (
    <div className="bg-white">
      {/* SECTION 2 & 3: HERO + TRUSTED BRANDS */}
      <section className="hero-gradient-bg relative overflow-hidden pt-28 sm:pt-32 lg:pt-36">
        {/* Subtle animated grid overlay */}
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-90" />

        {/* Soft blurred ambient glows */}
        <motion.div
          animate={{ y: [0, -14, 0], opacity: [0.45, 0.65, 0.45] }}
          transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -right-24 -top-20 h-[440px] w-[440px] rounded-full bg-[#65A9ED]/35 blur-[100px]"
        />
        <motion.div
          animate={{ y: [0, 12, 0], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -left-24 bottom-8 h-[320px] w-[320px] rounded-full bg-[#93C5FD]/30 blur-[90px]"
        />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          {/* Asymmetric Two-Column Hero matching reference */}
          <div className="grid items-center gap-12 pb-16 pt-8 lg:grid-cols-12 lg:gap-8 lg:pb-24 lg:pt-12">
            {/* Left column (lower on desktop) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="order-2 lg:order-1 lg:col-span-5 lg:mt-40"
            >
              <p className="max-w-sm text-[17px] leading-[1.65] text-[#5B6472] sm:text-[18px]">
                {settings.hero_description ||
                  'From launch to scale, we bring experience-led strategy, lean tech, and just the right structure to get it live.'}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/book-call"
                  className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-b from-[#3A95F2] to-[#2786E8] py-2.5 pl-2.5 pr-6 text-[14.5px] font-semibold text-white shadow-[0_12px_28px_-10px_rgba(39,134,232,0.65)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-10px_rgba(39,134,232,0.75)]"
                >
                  <AvatarBadge size="sm" />
                  <span>Book a Discovery Call</span>
                </Link>
                <a
                  href="#work"
                  className="inline-flex items-center justify-center rounded-full border border-[#101828]/80 bg-white/85 px-6 py-3 text-[14.5px] font-semibold text-[#101828] backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-[#2786E8] hover:text-[#2786E8]"
                >
                  See Our Impact
                </a>
              </div>
            </motion.div>

            {/* Right column headline */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="order-1 lg:order-2 lg:col-span-7 lg:self-start lg:pt-4"
            >
              <h1 className="font-display text-[38px] font-semibold leading-[1.09] tracking-[-0.032em] text-[#101828] sm:text-[50px] lg:text-[58px]">
                We build websites, apps, and platforms —{' '}
                <span className="text-[#2786E8]">user-first, outcome-driven.</span>
              </h1>
            </motion.div>
          </div>

          {/* Trusted Brands Band */}
          <div className="border-t border-[#2786E8]/10 py-10 sm:py-12">
            <p className="text-center text-[14.5px] font-medium text-[#647082]">
              Brands we have work with
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-10 gap-y-6 sm:gap-x-14 lg:justify-between">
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
                <div key={client.id} className="flex items-center justify-center opacity-85 transition hover:opacity-100">
                  <BrandMark client={client} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: SERVICES */}
      <section id="services" className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="grid items-start gap-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF4FF] px-3.5 py-1 text-[12.5px] font-semibold text-[#2786E8]">
                  <Sparkles className="h-3.5 w-3.5" />
                  Our Capabilities
                </span>
                <h2 className="mt-4 font-display text-[34px] font-semibold leading-[1.12] tracking-[-0.025em] text-[#101828] sm:text-[42px]">
                  Services for every stage of growth
                </h2>
                <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-[#737B87]">
                  Whether you are launching a venture from scratch or modernizing an established platform, our team plugs in with senior execution.
                </p>
                <div className="mt-7">
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-[#2786E8] transition hover:gap-3"
                  >
                    Explore all services
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              {/* Reference-inspired spotlight glass card */}
              <div className="lg:col-span-7">
                {activeService && (
                  <motion.div
                    key={activeService.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                    className="service-card-highlight rounded-[28px] border border-[#DCEBFC] p-7 sm:p-9"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EAF4FF] text-[#2786E8] ring-4 ring-white/80">
                          <ServiceIcon name={activeService.icon} className="h-5 w-5" />
                        </div>
                        <h3 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[#101828]">
                          {activeService.title}
                        </h3>
                      </div>
                      <Link
                        to={`/services/${activeService.slug}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#EAF4FF] text-[#2786E8] transition hover:bg-[#2786E8] hover:text-white"
                        aria-label={`View ${activeService.title} details`}
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>

                    <p className="mt-5 text-[15.5px] leading-[1.7] text-[#5B6472]">
                      {activeService.short_description}
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2.5">
                      {parseListField(activeService.features).map((feature) => (
                        <span
                          key={feature}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#D4E6FA] bg-white/90 px-3.5 py-1.5 text-[13px] font-medium text-[#101828]"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#2786E8]" />
                          {feature}
                        </span>
                      ))}
                    </div>

                    <div className="mt-7 flex items-center justify-between border-t border-[#DCEBFC]/80 pt-5">
                      <span className="text-[13px] font-medium text-[#737B87]">
                        Click any service card below to preview
                      </span>
                      <Link
                        to={`/services/${activeService.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#2786E8] px-5 py-2 text-[13.5px] font-semibold text-white transition hover:bg-[#1B6BC4]"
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

          {/* All 6 service cards */}
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="h-56 animate-pulse rounded-3xl border border-[#E5EAF0] bg-[#F8FAFC]" />
                ))
              : services.map((service, idx) => {
                  const isSelected = activeService?.id === service.id;
                  return (
                    <SectionReveal key={service.id} delay={idx * 0.05}>
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setActiveServiceId(service.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') setActiveServiceId(service.id);
                        }}
                        className={`group flex h-full cursor-pointer flex-col rounded-3xl border p-6 transition-all duration-300 ${
                          isSelected
                            ? 'border-[#2786E8]/50 bg-[#F4F9FF] shadow-[0_18px_40px_-24px_rgba(39,134,232,0.35)]'
                            : 'border-[#E5EAF0] bg-white hover:-translate-y-1 hover:border-[#65A9ED]/60 hover:shadow-[0_18px_36px_-22px_rgba(16,24,40,0.12)]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF4FF] text-[#2786E8] transition group-hover:bg-[#2786E8] group-hover:text-white">
                            <ServiceIcon name={service.icon} className="h-5 w-5" />
                          </div>
                          <Link
                            to={`/services/${service.slug}`}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#737B87] transition hover:bg-white hover:text-[#2786E8]"
                            aria-label={`Open ${service.title}`}
                          >
                            <ArrowUpRight className="h-4 w-4" />
                          </Link>
                        </div>

                        <h3 className="mt-5 font-display text-[19px] font-semibold text-[#101828]">
                          {service.title}
                        </h3>
                        <p className="mt-2.5 flex-1 text-[14.5px] leading-relaxed text-[#737B87]">
                          {service.short_description}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-1.5">
                          {parseListField(service.features)
                            .slice(0, 3)
                            .map((feat) => (
                              <span
                                key={feat}
                                className="rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[12px] font-medium text-[#525A66]"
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

      {/* SECTION 5: ABOUT US */}
      <section id="about" className="border-y border-[#E5EAF0] bg-[#F8FBFF] py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <SectionReveal className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF4FF] px-3.5 py-1 text-[12.5px] font-semibold text-[#2786E8]">
                About {settings.site_name || 'Agency.nv'}
              </span>
              <h2 className="mt-4 font-display text-[34px] font-semibold leading-[1.12] tracking-[-0.025em] text-[#101828] sm:text-[42px]">
                Turning ideas into meaningful digital experiences.
              </h2>
              <p className="mt-5 text-[15.5px] leading-[1.7] text-[#5B6472]">
                We are a multidisciplinary product studio combining strategy, interface design, and full-stack engineering. Instead of heavy layers and slow handoffs, you collaborate directly with builders who care about measurable outcomes.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#E5EAF0] bg-white p-5">
                  <Target className="h-5 w-5 text-[#2786E8]" />
                  <h3 className="mt-3 text-[15px] font-semibold text-[#101828]">Mission & Vision</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#737B87]">
                    Help ambitious teams ship calm, resilient software that users genuinely enjoy using.
                  </p>
                </div>
                <div className="rounded-2xl border border-[#E5EAF0] bg-white p-5">
                  <Compass className="h-5 w-5 text-[#2786E8]" />
                  <h3 className="mt-3 text-[15px] font-semibold text-[#101828]">Our Approach</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#737B87]">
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
                  <li key={point} className="flex items-center gap-2 text-[14px] font-medium text-[#344054]">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2786E8]" />
                    {point}
                  </li>
                ))}
              </ul>
            </SectionReveal>

            {/* Abstract Technology Visual */}
            <SectionReveal delay={0.1} className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-[32px] border border-[#DCEBFC] bg-gradient-to-br from-[#EAF4FF] via-white to-[#DCEBFC] p-6 shadow-[0_28px_60px_-30px_rgba(39,134,232,0.28)] sm:p-8">
                <div className="hero-grid absolute inset-0 opacity-70" />
                <div className="relative overflow-hidden rounded-2xl border border-white/80 shadow-lg">
                  <img
                    src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80"
                    alt="Digital agency team collaborating on product strategy"
                    loading="lazy"
                    className="h-[340px] w-full object-cover sm:h-[400px]"
                  />
                </div>
                <div className="relative mt-5 grid grid-cols-3 gap-3">
                  {[
                    { value: '6 wks', label: 'Typical MVP Launch' },
                    { value: '99.9%', label: 'Target Uptime' },
                    { value: '100%', label: 'Code Ownership' },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-white/90 bg-white/85 px-4 py-3 text-center backdrop-blur-sm"
                    >
                      <div className="font-display text-[20px] font-bold text-[#2786E8]">{stat.value}</div>
                      <div className="mt-0.5 text-[11.5px] font-medium text-[#647082]">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </SectionReveal>
          </div>
        </div>
      </section>

      {/* SECTION 6: PORTFOLIO / OUR WORK */}
      <section id="work" className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF4FF] px-3.5 py-1 text-[12.5px] font-semibold text-[#2786E8]">
                  <Layers className="h-3.5 w-3.5" />
                  Selected Portfolio
                </span>
                <h2 className="mt-4 font-display text-[34px] font-semibold leading-[1.12] tracking-[-0.025em] text-[#101828] sm:text-[42px]">
                  Selected work. Real impact.
                </h2>
              </div>
              <Link
                to="/work"
                className="inline-flex items-center gap-2 rounded-full border border-[#E5EAF0] bg-white px-5 py-2.5 text-[14px] font-semibold text-[#101828] transition hover:border-[#2786E8] hover:text-[#2786E8]"
              >
                View All Projects
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </SectionReveal>

          <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="h-96 animate-pulse rounded-3xl border border-[#E5EAF0] bg-[#F8FAFC]" />
                ))
              : portfolios.map((project, idx) => (
                  <SectionReveal key={project.id} delay={idx * 0.05}>
                    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#E5EAF0] bg-white transition-all duration-300 hover:-translate-y-1.5 hover:border-[#65A9ED]/60 hover:shadow-[0_24px_48px_-26px_rgba(16,24,40,0.16)]">
                      <Link to={`/work/${project.slug}`} className="relative block overflow-hidden bg-[#EAF4FF]">
                        {project.thumbnail ? (
                          <img
                            src={resolveMediaUrl(project.thumbnail)}
                            alt={project.title}
                            loading="lazy"
                            className="h-52 w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-52 items-center justify-center bg-gradient-to-br from-[#EAF4FF] to-[#DCEBFC] text-[#2786E8]">
                            <Layers className="h-10 w-10" />
                          </div>
                        )}
                        {project.industry && (
                          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11.5px] font-semibold text-[#101828] shadow-sm backdrop-blur-sm">
                            {project.industry}
                          </span>
                        )}
                      </Link>

                      <div className="flex flex-1 flex-col p-6">
                        <h3 className="font-display text-[19px] font-semibold text-[#101828] transition group-hover:text-[#2786E8]">
                          <Link to={`/work/${project.slug}`}>{project.title}</Link>
                        </h3>
                        <p className="mt-2.5 flex-1 text-[14px] leading-relaxed text-[#737B87]">
                          {project.summary}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {parseListField(project.technologies)
                            .slice(0, 3)
                            .map((tech) => (
                              <span
                                key={tech}
                                className="rounded-full bg-[#EAF4FF] px-2.5 py-0.5 text-[11.5px] font-medium text-[#2786E8]"
                              >
                                {tech}
                              </span>
                            ))}
                        </div>

                        <div className="mt-5 border-t border-[#E5EAF0] pt-4">
                          <Link
                            to={`/work/${project.slug}`}
                            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#101828] transition group-hover:gap-2.5 group-hover:text-[#2786E8]"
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

      {/* SECTION 7: PROCESS */}
      <section className="border-y border-[#E5EAF0] bg-[#F8FBFF] py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionReveal className="text-center">
            <span className="inline-flex items-center rounded-full bg-[#EAF4FF] px-3.5 py-1 text-[12.5px] font-semibold text-[#2786E8]">
              How We Work
            </span>
            <h2 className="mt-4 font-display text-[34px] font-semibold leading-[1.12] tracking-[-0.025em] text-[#101828] sm:text-[42px]">
              From idea to launch.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[15.5px] text-[#737B87]">
              A structured, transparent four-stage delivery process built for momentum and quality.
            </p>
          </SectionReveal>

          <div className="relative mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {/* Desktop connecting line */}
            <div className="pointer-events-none absolute left-10 right-10 top-12 hidden h-px bg-gradient-to-r from-[#2786E8]/20 via-[#2786E8]/50 to-[#2786E8]/20 lg:block" />

            {PROCESS_STEPS.map((step, idx) => (
              <SectionReveal key={step.number} delay={idx * 0.08}>
                <div className="relative flex h-full flex-col rounded-3xl border border-[#E5EAF0] bg-white p-6 shadow-[0_12px_30px_-24px_rgba(16,24,40,0.12)]">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF4FF] font-display text-[17px] font-bold text-[#2786E8]">
                    {step.number}
                  </div>
                  <h3 className="mt-5 font-display text-[20px] font-semibold text-[#101828]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-[14.5px] leading-relaxed text-[#737B87]">
                    {step.description}
                  </p>
                </div>
              </SectionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 8: INSIGHTS / BLOG */}
      <section id="insights" className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center rounded-full bg-[#EAF4FF] px-3.5 py-1 text-[12.5px] font-semibold text-[#2786E8]">
                  Insights & Articles
                </span>
                <h2 className="mt-4 font-display text-[34px] font-semibold leading-[1.12] tracking-[-0.025em] text-[#101828] sm:text-[42px]">
                  Insights that move ideas forward.
                </h2>
              </div>
              <Link
                to="/insights"
                className="inline-flex items-center gap-2 rounded-full border border-[#E5EAF0] bg-white px-5 py-2.5 text-[14px] font-semibold text-[#101828] transition hover:border-[#2786E8] hover:text-[#2786E8]"
              >
                Read All Insights
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </SectionReveal>

          <div className="mt-12 grid gap-7 md:grid-cols-3">
            {posts.map((post, idx) => (
              <SectionReveal key={post.id} delay={idx * 0.06}>
                <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#E5EAF0] bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_42px_-24px_rgba(16,24,40,0.14)]">
                  <Link to={`/insights/${post.slug}`} className="block overflow-hidden bg-[#EAF4FF]">
                    {post.featured_image ? (
                      <img
                        src={resolveMediaUrl(post.featured_image)}
                        alt={post.title}
                        loading="lazy"
                        className="h-48 w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="h-48 w-full bg-gradient-to-br from-[#EAF4FF] to-[#DCEBFC]" />
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2 text-[12.5px] text-[#737B87]">
                      <span className="rounded-full bg-[#EAF4FF] px-3 py-0.5 font-semibold text-[#2786E8]">
                        {post.category?.name || 'Insights'}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(post.published_at || post.created_at)}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-[19px] font-semibold leading-snug text-[#101828] transition group-hover:text-[#2786E8]">
                      <Link to={`/insights/${post.slug}`}>{post.title}</Link>
                    </h3>
                    <p className="mt-2.5 flex-1 text-[14px] leading-relaxed text-[#737B87]">
                      {post.excerpt}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-[#E5EAF0] pt-4">
                      <Link
                        to={`/insights/${post.slug}`}
                        className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#2786E8] transition group-hover:gap-2.5"
                      >
                        Read More
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <span className="inline-flex items-center gap-1 text-[12px] text-[#737B87]">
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

      {/* SECTION 9: TESTIMONIALS */}
      <section className="border-t border-[#E5EAF0] bg-[#F8FBFF] py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionReveal className="text-center">
            <span className="inline-flex items-center rounded-full bg-[#EAF4FF] px-3.5 py-1 text-[12.5px] font-semibold text-[#2786E8]">
              Client Feedback
            </span>
            <h2 className="mt-4 font-display text-[34px] font-semibold leading-[1.12] tracking-[-0.025em] text-[#101828] sm:text-[42px]">
              What our clients say.
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-[14px] text-[#737B87]">
              Sample testimonials shown below can be customized anytime from the admin dashboard.
            </p>
          </SectionReveal>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {testimonials.map((item, idx) => (
              <SectionReveal key={item.id} delay={idx * 0.06}>
                <div className="flex h-full flex-col rounded-3xl border border-[#E5EAF0] bg-white p-7 shadow-[0_14px_34px_-24px_rgba(16,24,40,0.12)]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: item.rating || 5 }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    {item.is_sample && (
                      <span className="rounded-full bg-[#F1F5F9] px-2.5 py-0.5 text-[11px] font-medium text-[#647082]">
                        Sample
                      </span>
                    )}
                  </div>
                  <p className="mt-5 flex-1 text-[15px] leading-[1.7] text-[#344054]">
                    “{item.quote}”
                  </p>
                  <div className="mt-6 flex items-center gap-3.5 border-t border-[#E5EAF0] pt-5">
                    {item.avatar ? (
                      <img
                        src={resolveMediaUrl(item.avatar)}
                        alt={item.client_name}
                        loading="lazy"
                        className="h-11 w-11 rounded-full object-cover ring-2 ring-[#EAF4FF]"
                      />
                    ) : (
                      <AvatarBadge size="md" />
                    )}
                    <div>
                      <div className="text-[14.5px] font-semibold text-[#101828]">{item.client_name}</div>
                      <div className="text-[12.5px] text-[#737B87]">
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

      {/* SECTION 10: CALL TO ACTION */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <SectionReveal>
            <div className="relative overflow-hidden rounded-[36px] bg-gradient-to-br from-[#2786E8] via-[#3A95F2] to-[#65A9ED] px-6 py-16 text-center text-white shadow-[0_32px_70px_-28px_rgba(39,134,232,0.55)] sm:px-12 sm:py-20">
              <div className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/15 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-[#1B6BC4]/35 blur-3xl" />

              <div className="relative mx-auto max-w-2xl">
                <h2 className="font-display text-[32px] font-semibold leading-[1.12] tracking-[-0.025em] sm:text-[44px]">
                  Have an idea? Let’s build something great together.
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-[16px] leading-relaxed text-white/90">
                  Let’s discuss your next digital product and turn your vision into reality with a focused, outcome-driven team.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                  <Link
                    to="/book-call"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[15px] font-semibold text-[#101828] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#EAF4FF]"
                  >
                    Start Your Project
                    <ArrowRight className="h-4 w-4 text-[#2786E8]" />
                  </Link>
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/10 px-7 py-3.5 text-[15px] font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                  >
                    Contact Us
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
