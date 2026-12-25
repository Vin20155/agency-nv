import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ServiceIcon } from '../components/ServiceIcon';
import { SectionReveal } from '../components/SectionReveal';
import { parseListField } from '../utils/formatters';

export function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useDocumentTitle('Services — Agency.nv', 'Digital agency services for every stage of growth.');

  useEffect(() => {
    api
      .get('/services')
      .then((res) => setServices(res.data?.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white pt-28 pb-24 sm:pt-36">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex rounded-full bg-[#EAF4FF] px-3.5 py-1 text-[12.5px] font-semibold text-[#2786E8]">
            Services
          </span>
          <h1 className="mt-4 font-display text-[38px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#101828] sm:text-[50px]">
            Services for every stage of growth
          </h1>
          <p className="mt-4 text-[16.5px] leading-relaxed text-[#737B87]">
            Explore how we partner with founders, product leaders, and enterprises to ship measurable digital outcomes.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-72 animate-pulse rounded-3xl border border-[#E5EAF0] bg-[#F8FAFC]" />
              ))
            : services.map((service, idx) => (
                <SectionReveal key={service.id} delay={idx * 0.05}>
                  <div className="flex h-full flex-col rounded-3xl border border-[#E5EAF0] bg-white p-7 transition hover:-translate-y-1 hover:border-[#65A9ED] hover:shadow-[0_20px_44px_-24px_rgba(39,134,232,0.2)]">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF4FF] text-[#2786E8]">
                      <ServiceIcon name={service.icon} className="h-6 w-6" />
                    </div>
                    <h2 className="mt-5 font-display text-[22px] font-semibold text-[#101828]">
                      {service.title}
                    </h2>
                    <p className="mt-3 flex-1 text-[14.5px] leading-relaxed text-[#737B87]">
                      {service.short_description}
                    </p>
                    <ul className="mt-5 space-y-2 border-t border-[#E5EAF0] pt-5">
                      {parseListField(service.features).map((feat) => (
                        <li key={feat} className="flex items-center gap-2 text-[13.5px] text-[#344054]">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2786E8]" />
                          {feat}
                        </li>
                      ))}
                    </ul>
                    <Link
                      to={`/services/${service.slug}`}
                      className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#2786E8] hover:gap-2.5"
                    >
                      View Details
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </SectionReveal>
              ))}
        </div>
      </div>
    </div>
  );
}
