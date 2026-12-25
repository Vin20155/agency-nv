import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import api from '../services/api';
import { useSite } from '../context/SiteContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { extractApiError } from '../utils/formatters';

export function ContactPage() {
  const { settings } = useSite();
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useDocumentTitle('Contact Us — Agency.nv', 'Get in touch with Agency.nv to discuss your next digital project.');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const { data } = await api.post('/contact', values);
      setSuccessMsg(data.message || 'Your message has been sent successfully!');
      reset();
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Could not send your message. Please check your inputs.'));
    }
  };

  return (
    <div className="bg-white pt-28 pb-24 sm:pt-36">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-flex rounded-full bg-[#EAF4FF] px-3.5 py-1 text-[12.5px] font-semibold text-[#2786E8]">
              Contact Us
            </span>
            <h1 className="mt-4 font-display text-[38px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#101828] sm:text-[46px]">
              Let’s start a conversation.
            </h1>
            <p className="mt-4 text-[16px] leading-relaxed text-[#737B87]">
              Have a question about our services, pricing, or timeline? Send us a note and our team will respond promptly.
            </p>

            <div className="mt-10 space-y-5">
              <div className="flex items-start gap-4 rounded-2xl border border-[#E5EAF0] bg-[#F8FBFF] p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4FF] text-[#2786E8]">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[13px] font-medium text-[#737B87]">Email</div>
                  <div className="text-[15px] font-semibold text-[#101828]">{settings.contact_email}</div>
                </div>
              </div>
              <div className="flex items-start gap-4 rounded-2xl border border-[#E5EAF0] bg-[#F8FBFF] p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4FF] text-[#2786E8]">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[13px] font-medium text-[#737B87]">Phone</div>
                  <div className="text-[15px] font-semibold text-[#101828]">{settings.contact_phone}</div>
                </div>
              </div>
              <div className="flex items-start gap-4 rounded-2xl border border-[#E5EAF0] bg-[#F8FBFF] p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4FF] text-[#2786E8]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-[13px] font-medium text-[#737B87]">Studio</div>
                  <div className="text-[15px] font-semibold text-[#101828]">{settings.address}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-[32px] border border-[#E5EAF0] bg-white p-7 shadow-[0_20px_50px_-30px_rgba(16,24,40,0.14)] sm:p-10">
              {successMsg && (
                <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-[14px] text-emerald-800">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <span>{successMsg}</span>
                </div>
              )}
              {errorMsg && (
                <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-[14px] text-red-700">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* Honeypot field for spam bots */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  {...register('website')}
                  className="hidden"
                />
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[13.5px] font-medium text-[#344054]">Full Name *</label>
                    <input
                      type="text"
                      {...register('full_name', { required: 'Full name is required' })}
                      placeholder="Alex Morgan"
                      className="w-full rounded-xl border border-[#E5EAF0] bg-[#F8FAFC] px-4 py-3 text-[14.5px] outline-none transition focus:border-[#2786E8] focus:bg-white"
                    />
                    {errors.full_name && <p className="mt-1 text-xs text-red-600">{errors.full_name.message}</p>}
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[13.5px] font-medium text-[#344054]">Email Address *</label>
                    <input
                      type="email"
                      {...register('email', { required: 'Valid email is required' })}
                      placeholder="alex@company.com"
                      className="w-full rounded-xl border border-[#E5EAF0] bg-[#F8FAFC] px-4 py-3 text-[14.5px] outline-none transition focus:border-[#2786E8] focus:bg-white"
                    />
                    {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-[13.5px] font-medium text-[#344054]">Phone Number</label>
                    <input
                      type="text"
                      {...register('phone')}
                      placeholder="+1 (415) 555-0100"
                      className="w-full rounded-xl border border-[#E5EAF0] bg-[#F8FAFC] px-4 py-3 text-[14.5px] outline-none transition focus:border-[#2786E8] focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[13.5px] font-medium text-[#344054]">Subject *</label>
                    <input
                      type="text"
                      {...register('subject', { required: 'Subject is required' })}
                      placeholder="Website Redesign Inquiry"
                      className="w-full rounded-xl border border-[#E5EAF0] bg-[#F8FAFC] px-4 py-3 text-[14.5px] outline-none transition focus:border-[#2786E8] focus:bg-white"
                    />
                    {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject.message}</p>}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[13.5px] font-medium text-[#344054]">Message *</label>
                  <textarea
                    rows={5}
                    {...register('message', {
                      required: 'Message is required',
                      minLength: { value: 10, message: 'Please share at least 10 characters.' },
                    })}
                    placeholder="Tell us about your project, timeline, and goals..."
                    className="w-full rounded-xl border border-[#E5EAF0] bg-[#F8FAFC] px-4 py-3 text-[14.5px] outline-none transition focus:border-[#2786E8] focus:bg-white"
                  />
                  {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2786E8] px-7 py-3.5 text-[15px] font-semibold text-white shadow-[0_12px_28px_-10px_rgba(39,134,232,0.55)] transition hover:bg-[#1B6BC4] disabled:opacity-60 sm:w-auto"
                >
                  <Send className="h-4 w-4" />
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
