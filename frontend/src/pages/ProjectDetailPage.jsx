import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Calendar, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { resolveMediaUrl } from '../utils/media';
import { formatDate, parseListField } from '../utils/formatters';

export function ProjectDetailPage() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useDocumentTitle(project ? `${project.title} — Agency.nv` : 'Project — Agency.nv', project?.summary);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/portfolios/${slug}`)
      .then((res) => setProject(res.data?.data))
      .catch(() => setProject(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center pt-28">
        <div className="h-9 w-9 animate-spin rounded-full border-3 border-[#EAF4FF] border-t-[#2786E8]" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-4 pb-24 pt-36 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#101828]">Project not found</h1>
        <Link to="/work" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2786E8] px-6 py-3 text-sm font-semibold text-white">
          <ArrowLeft className="h-4 w-4" />
          Back to Portfolio
        </Link>
      </div>
    );
  }

  const techs = parseListField(project.technologies);

  const inferProjectType = () => {
    const text = `${project.category?.name || ''} ${project.industry || ''} ${project.title || ''}`.toLowerCase();
    if (text.includes('mobile') || text.includes('flutter') || text.includes('dart')) return 'Mobile Application';
    if (text.includes('e-commerce') || text.includes('ecommerce') || text.includes('commerce')) return 'E-commerce Platform';
    if (text.includes('ui') || text.includes('ux') || text.includes('design')) return 'UI/UX Design';
    if (text.includes('mvp') || text.includes('startup')) return 'Startup MVP';
    if (text.includes('corporate') || text.includes('business website')) return 'Business / Corporate Website';
    if (text.includes('maintenance') || text.includes('support')) return 'Maintenance & Support';
    if (text.includes('transformation') || text.includes('network') || text.includes('pos') || text.includes('erp')) return 'Digital Transformation';
    return 'Custom Web Application';
  };

  const bookingType = inferProjectType();
  const bookingParams = new URLSearchParams({
    project: project.title,
    type: bookingType,
  });
  if (project.category?.name) bookingParams.set('category', project.category.name);
  if (techs.length > 0) bookingParams.set('tech', techs.slice(0, 5).join(', '));

  return (
    <div className="bg-white pt-28 pb-24 sm:pt-36">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/work"
          className="inline-flex items-center gap-2 text-[14px] font-medium text-[#737B87] transition hover:text-[#2786E8]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Our Work
        </Link>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {project.industry && (
            <span className="rounded-full bg-[#EAF4FF] px-3.5 py-1 text-[12.5px] font-semibold text-[#2786E8]">
              {project.industry}
            </span>
          )}
          {project.completed_at && (
            <span className="inline-flex items-center gap-1.5 text-[13px] text-[#737B87]">
              <Calendar className="h-3.5 w-3.5" />
              Completed {formatDate(project.completed_at)}
            </span>
          )}
        </div>

        <h1 className="mt-4 font-display text-[36px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#101828] sm:text-[48px]">
          {project.title}
        </h1>
        <p className="mt-4 max-w-3xl text-[17px] leading-relaxed text-[#525A66]">
          {project.summary}
        </p>

        {project.thumbnail && (
          <div className="mt-10 overflow-hidden rounded-[32px] border border-[#E5EAF0] shadow-[0_24px_56px_-28px_rgba(16,24,40,0.2)]">
            <img
              src={resolveMediaUrl(project.thumbnail)}
              alt={project.title}
              className="max-h-[480px] w-full object-cover"
            />
          </div>
        )}

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-8">
            {project.description && (
              <div>
                <h2 className="font-display text-[22px] font-semibold text-[#101828]">Project Overview</h2>
                <p className="mt-3 text-[15.5px] leading-[1.8] text-[#525A66]">{project.description}</p>
              </div>
            )}
            {project.challenge && (
              <div className="rounded-3xl border border-[#E5EAF0] bg-[#F8FBFF] p-6">
                <h3 className="font-display text-[18px] font-semibold text-[#101828]">The Challenge</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#525A66]">{project.challenge}</p>
              </div>
            )}
            {project.solution && (
              <div className="rounded-3xl border border-[#E5EAF0] bg-white p-6">
                <h3 className="font-display text-[18px] font-semibold text-[#101828]">Our Solution</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-[#525A66]">{project.solution}</p>
              </div>
            )}
            {project.results && (
              <div className="rounded-3xl border border-[#DCEBFC] bg-[#EAF4FF]/60 p-6">
                <div className="flex items-center gap-2 font-display text-[18px] font-semibold text-[#101828]">
                  <CheckCircle2 className="h-5 w-5 text-[#2786E8]" />
                  Outcomes & Impact
                </div>
                <p className="mt-2 text-[15px] leading-relaxed text-[#344054]">{project.results}</p>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4">
            <div className="sticky top-28 rounded-3xl border border-[#E5EAF0] bg-[#F8FBFF] p-6">
              <div className="space-y-5">
                {project.client_name && (
                  <div>
                    <div className="text-[12px] font-semibold uppercase tracking-wider text-[#737B87]">Client</div>
                    <div className="mt-1 text-[15px] font-medium text-[#101828]">{project.client_name}</div>
                  </div>
                )}
                {project.category?.name && (
                  <div>
                    <div className="text-[12px] font-semibold uppercase tracking-wider text-[#737B87]">Category</div>
                    <div className="mt-1 text-[15px] font-medium text-[#101828]">{project.category.name}</div>
                  </div>
                )}
                {techs.length > 0 && (
                  <div>
                    <div className="text-[12px] font-semibold uppercase tracking-wider text-[#737B87]">Technologies</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {techs.map((t) => (
                        <span
                          key={t}
                          className="rounded-full border border-[#DCEBFC] bg-white px-3 py-1 text-[12.5px] font-medium text-[#2786E8]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-7 space-y-3 border-t border-[#E5EAF0] pt-6">
                {project.live_url && (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#101828] bg-white px-5 py-2.5 text-[14px] font-semibold text-[#101828] transition hover:border-[#2786E8] hover:text-[#2786E8]"
                  >
                    {project.live_url.includes('github.com') ? 'View on GitHub' : 'Visit Live Site'}
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
                <Link
                  to={`/book-call?${bookingParams.toString()}`}
                  state={{
                    project: {
                      title: project.title,
                      slug: project.slug,
                      category: project.category?.name || '',
                      industry: project.industry || '',
                      technologies: techs,
                      project_type: bookingType,
                      summary: project.summary || '',
                    },
                  }}
                  className="inline-flex w-full items-center justify-center rounded-full bg-[#2786E8] px-5 py-2.5 text-[14px] font-semibold text-white transition hover:bg-[#1B6BC4]"
                >
                  Build Something Similar
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
