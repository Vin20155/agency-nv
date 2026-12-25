import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Layers, Search } from 'lucide-react';

function GitHubIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}
import api from '../services/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { resolveMediaUrl } from '../utils/media';
import { parseListField } from '../utils/formatters';

export function WorkPage() {
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useDocumentTitle('Portfolios — Ngam Vin | Agency.nv', 'Showcase of web, mobile, AI, enterprise, API, and networking projects.');

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ per_page: '30' });
    if (activeCategory) params.set('category', activeCategory);
    if (search.trim()) params.set('search', search.trim());

    api
      .get(`/portfolios?${params.toString()}`)
      .then((res) => {
        setProjects(res.data?.data?.data || []);
        setCategories(res.data?.categories || []);
      })
      .finally(() => setLoading(false));
  }, [activeCategory, search]);

  return (
    <div className="bg-white">
      {/* eOcambo-inspired Portfolio Showcase Hero */}
      <section className="hero-gradient-bg relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-20">
        <div className="hero-grid pointer-events-none absolute inset-0 opacity-80" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#DCEBFC] bg-white/90 px-4 py-1 text-[12.5px] font-semibold text-[#2786E8] shadow-xs">
                <Layers className="h-3.5 w-3.5" />
                Project Showcase
              </span>
              <h1 className="mt-4 font-display text-[40px] font-semibold leading-[1.08] tracking-[-0.03em] text-[#101828] sm:text-[54px]">
                Our <span className="text-[#2786E8]">Portfolios</span>
              </h1>
              <p className="mt-4 text-[16.5px] leading-relaxed text-[#525A66]">
                A curated collection of real software projects — mobile apps, AI desktop tools, enterprise POS systems, REST APIs, and networking labs built by <strong>Ngam Vin</strong>.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-2xl border border-white/90 bg-white/85 px-5 py-3 text-center backdrop-blur-sm">
                <div className="font-display text-[22px] font-bold text-[#2786E8]">{projects.length || 9}</div>
                <div className="text-[11.5px] font-medium text-[#647082]">Projects</div>
              </div>
              <div className="rounded-2xl border border-white/90 bg-white/85 px-5 py-3 text-center backdrop-blur-sm">
                <div className="font-display text-[22px] font-bold text-[#101828]">{categories.length || 6}</div>
                <div className="text-[11.5px] font-medium text-[#647082]">Categories</div>
              </div>
              <a
                href="https://github.com/Vin20155?tab=repositories"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#101828] px-5 py-3.5 text-[14px] font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#2786E8]"
              >
                <GitHubIcon className="h-4 w-4" />
                GitHub Profile
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar & Showcase Grid */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 border-b border-[#E5EAF0] pb-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveCategory('')}
                className={`rounded-full px-4 py-2 text-[13.5px] font-semibold transition ${
                  activeCategory === ''
                    ? 'bg-[#2786E8] text-white shadow-[0_8px_20px_-8px_rgba(39,134,232,0.7)]'
                    : 'border border-[#E5EAF0] bg-white text-[#525A66] hover:border-[#2786E8] hover:text-[#2786E8]'
                }`}
              >
                All Projects
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.slug)}
                  className={`rounded-full px-4 py-2 text-[13.5px] font-semibold transition ${
                    activeCategory === cat.slug
                      ? 'bg-[#2786E8] text-white shadow-[0_8px_20px_-8px_rgba(39,134,232,0.7)]'
                      : 'border border-[#E5EAF0] bg-white text-[#525A66] hover:border-[#2786E8] hover:text-[#2786E8]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737B87]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects..."
                className="w-full rounded-full border border-[#E5EAF0] bg-[#F8FAFC] py-2 pl-10 pr-4 text-[14px] text-[#101828] outline-none transition focus:border-[#2786E8] focus:bg-white"
              />
            </div>
          </div>

          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-[400px] animate-pulse rounded-[28px] border border-[#E5EAF0] bg-[#F8FAFC]" />
              ))
            ) : projects.length === 0 ? (
              <div className="col-span-full rounded-3xl border border-dashed border-[#E5EAF0] py-20 text-center text-[#737B87]">
                No projects match your current filter.
              </div>
            ) : (
              projects.map((project, idx) => (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.04 }}
                  className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-[#E5EAF0] bg-white shadow-[0_8px_28px_-18px_rgba(16,24,40,0.08)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#65A9ED]/70 hover:shadow-[0_26px_54px_-26px_rgba(39,134,232,0.22)]"
                >
                  {/* Visual Preview Card */}
                  <div className="relative overflow-hidden bg-[#EAF4FF]">
                    {project.thumbnail ? (
                      <img
                        src={resolveMediaUrl(project.thumbnail)}
                        alt={project.title}
                        loading="lazy"
                        className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-56 items-center justify-center bg-gradient-to-br from-[#EAF4FF] to-[#DCEBFC] text-[#2786E8]">
                        <Layers className="h-10 w-10" />
                      </div>
                    )}

                    {/* Top badges */}
                    <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                      {project.category?.name && (
                        <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#101828] shadow-xs backdrop-blur-sm">
                          {project.category.name}
                        </span>
                      )}
                    </div>

                    {/* Hover Overlay Actions */}
                    <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-[#0F172A]/75 via-[#0F172A]/20 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      <Link
                        to={`/work/${project.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[12.5px] font-semibold text-[#101828] transition hover:bg-[#EAF4FF]"
                      >
                        Case Study
                        <ArrowRight className="h-3.5 w-3.5 text-[#2786E8]" />
                      </Link>
                      {project.live_url && (
                        <a
                          href={project.live_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#2786E8] px-4 py-2 text-[12.5px] font-semibold text-white transition hover:bg-[#1B6BC4]"
                        >
                          <GitHubIcon className="h-3.5 w-3.5" />
                          Source
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Card Details */}
                  <div className="flex flex-1 flex-col p-6">
                    {project.industry && (
                      <div className="text-[11.5px] font-semibold uppercase tracking-wider text-[#2786E8]">
                        {project.industry}
                      </div>
                    )}
                    <h2 className="mt-1.5 font-display text-[20px] font-semibold text-[#101828] transition group-hover:text-[#2786E8]">
                      <Link to={`/work/${project.slug}`}>{project.title}</Link>
                    </h2>
                    <p className="mt-2.5 flex-1 text-[14px] leading-relaxed text-[#737B87]">
                      {project.summary}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {parseListField(project.technologies)
                        .slice(0, 4)
                        .map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full bg-[#F1F5F9] px-2.5 py-1 text-[11.5px] font-medium text-[#475467]"
                          >
                            {tech}
                          </span>
                        ))}
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#E5EAF0] pt-4">
                      <Link
                        to={`/work/${project.slug}`}
                        className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#101828] transition hover:text-[#2786E8]"
                      >
                        View Details
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      {project.live_url && (
                        <a
                          href={project.live_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[13px] font-medium text-[#525A66] transition hover:text-[#2786E8]"
                        >
                          <GitHubIcon className="h-3.5 w-3.5" />
                          GitHub
                        </a>
                      )}
                    </div>
                  </div>
                </motion.article>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
