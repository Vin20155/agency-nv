import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, Clock, Search } from 'lucide-react';
import api from '../services/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { resolveMediaUrl } from '../utils/media';
import { formatDate } from '../utils/formatters';

export function InsightsPage() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useDocumentTitle('Insights — Agency.nv', 'Articles on product strategy, UI/UX design, and engineering.');

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ per_page: '12' });
    if (activeCategory) params.set('category', activeCategory);
    if (search.trim()) params.set('search', search.trim());

    api
      .get(`/blog?${params.toString()}`)
      .then((res) => {
        setPosts(res.data?.data?.data || []);
        setCategories(res.data?.categories || []);
      })
      .finally(() => setLoading(false));
  }, [activeCategory, search]);

  return (
    <div className="bg-white pt-28 pb-24 sm:pt-36">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex rounded-full bg-[#EAF4FF] px-3.5 py-1 text-[12.5px] font-semibold text-[#2786E8]">
            Insights & Blog
          </span>
          <h1 className="mt-4 font-display text-[38px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#101828] sm:text-[50px]">
            Insights that move ideas forward.
          </h1>
          <p className="mt-4 text-[16.5px] leading-relaxed text-[#737B87]">
            Practical perspectives from our engineers, designers, and product strategists.
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory('')}
              className={`rounded-full px-4 py-2 text-[13.5px] font-medium transition ${
                activeCategory === ''
                  ? 'bg-[#2786E8] text-white'
                  : 'border border-[#E5EAF0] bg-white text-[#525A66] hover:border-[#2786E8]'
              }`}
            >
              All Topics
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.slug)}
                className={`rounded-full px-4 py-2 text-[13.5px] font-medium transition ${
                  activeCategory === cat.slug
                    ? 'bg-[#2786E8] text-white'
                    : 'border border-[#E5EAF0] bg-white text-[#525A66] hover:border-[#2786E8]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#737B87]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search articles..."
              className="w-full rounded-full border border-[#E5EAF0] bg-[#F8FAFC] py-2 pl-10 pr-4 text-[14px] text-[#101828] outline-none transition focus:border-[#2786E8] focus:bg-white"
            />
          </div>
        </div>

        <div className="mt-10 grid gap-7 md:grid-cols-3">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-96 animate-pulse rounded-3xl border border-[#E5EAF0] bg-[#F8FAFC]" />
            ))
          ) : posts.length === 0 ? (
            <div className="col-span-full rounded-3xl border border-dashed border-[#E5EAF0] py-16 text-center text-[#737B87]">
              No articles found.
            </div>
          ) : (
            posts.map((post) => (
              <article
                key={post.id}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#E5EAF0] bg-white transition hover:-translate-y-1 hover:shadow-[0_20px_42px_-24px_rgba(16,24,40,0.14)]"
              >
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
                  <div className="flex items-center justify-between text-[12.5px] text-[#737B87]">
                    <span className="rounded-full bg-[#EAF4FF] px-3 py-0.5 font-semibold text-[#2786E8]">
                      {post.category?.name || 'Insights'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(post.published_at || post.created_at)}
                    </span>
                  </div>
                  <h2 className="mt-4 font-display text-[19px] font-semibold leading-snug text-[#101828] group-hover:text-[#2786E8]">
                    <Link to={`/insights/${post.slug}`}>{post.title}</Link>
                  </h2>
                  <p className="mt-2.5 flex-1 text-[14px] leading-relaxed text-[#737B87]">
                    {post.excerpt}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-[#E5EAF0] pt-4">
                    <Link
                      to={`/insights/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#2786E8]"
                    >
                      Read More
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <span className="inline-flex items-center gap-1 text-[12px] text-[#737B87]">
                      <Clock className="h-3.5 w-3.5" />
                      {post.read_time || 5} min
                    </span>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
