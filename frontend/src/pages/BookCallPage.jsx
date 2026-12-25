import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { CalendarCheck, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { extractApiError } from '../utils/formatters';

const PROJECT_TYPES = [
  'Startup MVP',
  'Business / Corporate Website',
  'E-commerce Platform',
  'Custom Web Application',
  'Mobile Application',
  'UI/UX Design',
  'Digital Transformation',
  'Maintenance & Support',
];

const TIME_SLOTS = ['09:00 AM', '10:00 AM', '11:30 AM', '02:00 PM', '03:30 PM', '04:30 PM'];

export function BookCallPage() {
  const [confirmation, setConfirmation] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useDocumentTitle('Book a Discovery Call — Agency.nv', 'Schedule a 30-minute discovery call with our team.');

  const today = new Date().toISOString().split('T')[0];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      project_type: PROJECT_TYPES[0],
      preferred_time: TIME_SLOTS[1],
    },
  });

  const onSubmit = async (values) => {
    setErrorMsg('');
    setConfirmation(null);
    try {
      const { data } = await api.post('/bookings', values);
      setConfirmation(data.data);
      reset({ project_type: PROJECT_TYPES[0], preferred_time: TIME_SLOTS[1] });
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Unable to submit booking. Please check your details.'));
    }
  };

  return (
    <div className="hero-gradient-bg min-h-screen pt-28 pb-24 sm:pt-36">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex rounded-full bg-white/90 px-4 py-1 text-[12.5px] font-semibold text-[#2786E8] shadow-sm">
            Free 30-Minute Session
          </span>
          <h1 className="mt-4 font-display text-[36px] font-semibold leading-[1.12] tracking-[-0.03em] text-[#101828] sm:text-[48px]">
            Book a Discovery Call
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[16px] text-[#5B6472]">
            Share your idea and preferred slot. We’ll review your goals ahead of time and confirm your booking.
          </p>
        </div>

        <div className="mt-10 rounded-[32px] border border-white/90 bg-white/95 p-7 shadow-[0_28px_60px_-28px_rgba(39,134,232,0.2)] backdrop-blur-xl sm:p-10">
          {confirmation ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h2 className="mt-5 font-display text-[26px] font-semibold text-[#101828]">
                Discovery call requested!
              </h2>
              <p className="mx-auto mt-2 max-w-md text-[15px] text-[#737B87]">
                Your request for <strong>{confirmation.project_type}</strong> on{' '}
                <strong>{confirmation.preferred_date}</strong> at <strong>{confirmation.preferred_time}</strong> has been saved with status{' '}
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                  Pending
                </span>.
              </p>
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                className="mt-7 rounded-full border border-[#E5EAF0] px-6 py-2.5 text-[14px] font-semibold text-[#101828] transition hover:border-[#2786E8] hover:text-[#2786E8]"
              >
                Book Another Call
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Honeypot field for spam bots */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                {...register('website')}
                className="hidden"
              />
              {errorMsg && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-[14px] text-red-700">
                  {errorMsg}
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[13.5px] font-medium text-[#344054]">Full Name *</label>
                  <input
                    type="text"
                    {...register('full_name', { required: 'Full name is required' })}
                    placeholder="Jordan Taylor"
                    className="w-full rounded-xl border border-[#E5EAF0] bg-[#F8FAFC] px-4 py-3 text-[14.5px] outline-none focus:border-[#2786E8] focus:bg-white"
                  />
                  {errors.full_name && <p className="mt-1 text-xs text-red-600">{errors.full_name.message}</p>}
                </div>
                <div>
                  <label className="mb-1.5 block text-[13.5px] font-medium text-[#344054]">Work Email *</label>
                  <input
                    type="email"
                    {...register('email', { required: 'Email is required' })}
                    placeholder="jordan@company.com"
                    className="w-full rounded-xl border border-[#E5EAF0] bg-[#F8FAFC] px-4 py-3 text-[14.5px] outline-none focus:border-[#2786E8] focus:bg-white"
                  />
                  {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[13.5px] font-medium text-[#344054]">Company Name</label>
                  <input
                    type="text"
                    {...register('company_name')}
                    placeholder="Acme Corp"
                    className="w-full rounded-xl border border-[#E5EAF0] bg-[#F8FAFC] px-4 py-3 text-[14.5px] outline-none focus:border-[#2786E8] focus:bg-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[13.5px] font-medium text-[#344054]">Project Type *</label>
                  <select
                    {...register('project_type', { required: true })}
                    className="w-full rounded-xl border border-[#E5EAF0] bg-[#F8FAFC] px-4 py-3 text-[14.5px] outline-none focus:border-[#2786E8] focus:bg-white"
                  >
                    {PROJECT_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[13.5px] font-medium text-[#344054]">Preferred Date *</label>
                  <input
                    type="date"
                    min={today}
                    {...register('preferred_date', { required: 'Please choose a date' })}
                    className="w-full rounded-xl border border-[#E5EAF0] bg-[#F8FAFC] px-4 py-3 text-[14.5px] outline-none focus:border-[#2786E8] focus:bg-white"
                  />
                  {errors.preferred_date && <p className="mt-1 text-xs text-red-600">{errors.preferred_date.message}</p>}
                </div>
                <div>
                  <label className="mb-1.5 block text-[13.5px] font-medium text-[#344054]">Preferred Time *</label>
                  <select
                    {...register('preferred_time', { required: true })}
                    className="w-full rounded-xl border border-[#E5EAF0] bg-[#F8FAFC] px-4 py-3 text-[14.5px] outline-none focus:border-[#2786E8] focus:bg-white"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[13.5px] font-medium text-[#344054]">Project Description *</label>
                <textarea
                  rows={4}
                  {...register('project_description', {
                    required: 'Please tell us briefly about your project',
                    minLength: { value: 10, message: 'Please enter at least 10 characters.' },
                  })}
                  placeholder="Share your goals, key features, or target launch window..."
                  className="w-full rounded-xl border border-[#E5EAF0] bg-[#F8FAFC] px-4 py-3 text-[14.5px] outline-none focus:border-[#2786E8] focus:bg-white"
                />
                {errors.project_description && (
                  <p className="mt-1 text-xs text-red-600">{errors.project_description.message}</p>
                )}
              </div>

              <div className="flex flex-col items-start justify-between gap-4 border-t border-[#E5EAF0] pt-6 sm:flex-row sm:items-center">
                <div className="flex flex-wrap gap-4 text-[12.5px] text-[#737B87]">
                  <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4 text-[#2786E8]" /> 30-min call</span>
                  <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-[#2786E8]" /> No obligation</span>
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2786E8] px-8 py-3.5 text-[15px] font-semibold text-white shadow-[0_12px_28px_-10px_rgba(39,134,232,0.55)] transition hover:bg-[#1B6BC4] disabled:opacity-60 sm:w-auto"
                >
                  <CalendarCheck className="h-4 w-4" />
                  {isSubmitting ? 'Submitting...' : 'Request Discovery Call'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
