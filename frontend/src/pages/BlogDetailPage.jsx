import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock } from 'lucide-react';
import api from '../services/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { resolveMediaUrl } from '../utils/media';
import { formatDate } from '../utils/formatters';

export function BlogDetailPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useDocumentTitle(post ? `${post.title} — Agency.nv` : 'Article — Agency.nv', post?.excerpt);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/blog/${slug}`)
      .then((res) => setPost(res.data?.data))
      .catch(() => setPost(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center pt-28">
        <div className="h-9 w-9 animate-spin rounded-full border-3 border-[#EAF4FF] border-t-[#2786E8]" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="mx-auto max-w-3xl px-4 pb-24 pt-36 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#101828]">Article not found</h1>
        <Link to="/insights" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2786E8] px-6 py-3 text-sm font-semibold text-white">
          <ArrowLeft className="h-4 w-4" />
          Back to Insights
        </Link>
      </div>
    );
  }

  return (
    <article className="bg-white pt-28 pb-24 sm:pt-36">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/insights"
          className="inline-flex items-center gap-2 text-[14px] font-medium text-[#737B87] transition hover:text-[#2786E8]"
        >
          <ArrowLeft className="h-4 w-4" />
          All Insights
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-3 text-[13px] text-[#737B87]">
          <span className="rounded-full bg-[#EAF4FF] px-3.5 py-1 font-semibold text-[#2786E8]">
            {post.category?.name || 'Insights'}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(post.published_at || post.created_at)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {post.read_time || 5} min read
          </span>
        </div>

        <h1 className="mt-4 font-display text-[34px] font-semibold leading-[1.15] tracking-[-0.025em] text-[#101828] sm:text-[44px]">
          {post.title}
        </h1>
        <p className="mt-4 text-[18px] leading-relaxed text-[#525A66]">{post.excerpt}</p>

        {post.featured_image && (
          <div className="mt-8 overflow-hidden rounded-[28px] border border-[#E5EAF0]">
            <img
              src={resolveMediaUrl(post.featured_image)}
              alt={post.title}
              className="max-h-[420px] w-full object-cover"
            />
          </div>
        )}

        <div className="mt-10 space-y-5 text-[16.5px] leading-[1.85] text-[#344054]">
          {(post.content || '').split('\n\n').map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-14 rounded-3xl border border-[#DCEBFC] bg-[#F4F9FF] p-8 text-center">
          <h2 className="font-display text-[22px] font-semibold text-[#101828]">
            Want to apply these ideas to your product?
          </h2>
          <p className="mt-2 text-[14.5px] text-[#737B87]">
            Let’s talk through your roadmap on a friendly discovery call.
          </p>
          <Link
            to="/book-call"
            className="mt-5 inline-flex items-center rounded-full bg-[#2786E8] px-6 py-3 text-[14px] font-semibold text-white transition hover:bg-[#1B6BC4]"
          >
            Book a Discovery Call
          </Link>
        </div>
      </div>
    </article>
  );
}
