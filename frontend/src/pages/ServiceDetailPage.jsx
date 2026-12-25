import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import api from '../services/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ServiceIcon } from '../components/ServiceIcon';
import { parseListField } from '../utils/formatters';

export function ServiceDetailPage() {
  const { slug } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useDocumentTitle(
    service ? `${service.title} — Agency.nv` : 'Service Details — Agency.nv',
    service?.short_description
  );

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get(`/services/${slug}`)
      .then((res) => setService(res.data?.data))
      .catch(() => setError('Service not found.'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center pt-28">
        <div className="h-9 w-9 animate-spin rounded-full border-3 border-[#EAF4FF] border-t-[#2786E8]" />
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="mx-auto max-w-3xl px-4 pb-24 pt-36 text-center">
        <h1 className="font-display text-3xl font-semibold text-[#101828]">Service not found</h1>
        <p className="mt-3 text-[#737B87]">The requested service could not be located.</p>
        <Link to="/services" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2786E8] px-6 py-3 text-sm font-semibold text-white">
          <ArrowLeft className="h-4 w-4" />
          Back to Services
        </Link>
      </div>
    );
  }

  const features = parseListField(service.features);
  const deliverables = parseListField(service.deliverables);

  return (
    <div className="bg-white pt-28 pb-24 sm:pt-36">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/services"
          className="inline-flex items-center gap-2 text-[14px] font-medium text-[#737B87] transition hover:text-[#2786E8]"
        >
          <ArrowLeft className="h-4 w-4" />
          All Services
        </Link>

        <div className="service-card-highlight mt-6 rounded-[32px] border border-[#DCEBFC] p-8 sm:p-12">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF4FF] text-[#2786E8] ring-4 ring-white">
            <ServiceIcon name={service.icon} className="h-7 w-7" />
          </div>
          <h1 className="mt-6 font-display text-[36px] font-semibold tracking-[-0.03em] text-[#101828] sm:text-[48px]">
            {service.title}
          </h1>
          <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[#525A66]">
            {service.short_description}
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-[24px] font-semibold text-[#101828]">Overview</h2>
            <div className="mt-4 space-y-4 text-[15.5px] leading-[1.8] text-[#525A66]">
              {(service.description || service.short_description)
                .split('\n\n')
                .map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
            </div>

            {features.length > 0 && (
              <div className="mt-10">
                <h2 className="font-display text-[22px] font-semibold text-[#101828]">What’s Included</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {features.map((feat) => (
                    <div
                      key={feat}
                      className="flex items-center gap-3 rounded-2xl border border-[#E5EAF0] bg-[#F8FBFF] px-4 py-3.5 text-[14.5px] font-medium text-[#101828]"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2786E8]" />
                      {feat}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-[#E5EAF0] bg-[#F8FBFF] p-7">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[#2786E8]">
                <Sparkles className="h-4 w-4" />
                Key Deliverables
              </div>
              <ul className="mt-4 space-y-3">
                {(deliverables.length > 0 ? deliverables : features).map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-[14.5px] text-[#344054]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2786E8]" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-8 border-t border-[#E5EAF0] pt-6">
                <h3 className="font-display text-[18px] font-semibold text-[#101828]">
                  Ready to discuss {service.title}?
                </h3>
                <p className="mt-1.5 text-[13.5px] text-[#737B87]">
                  Book a 30-minute discovery call to align on scope, timeline, and goals.
                </p>
                <Link
                  to="/book-call"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2786E8] px-6 py-3 text-[14px] font-semibold text-white transition hover:bg-[#1B6BC4]"
                >
                  Book a Discovery Call
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
