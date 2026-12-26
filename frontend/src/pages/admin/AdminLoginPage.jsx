import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { BrandLogo } from '../../components/BrandLogo';
import { extractApiError } from '../../utils/formatters';

export function AdminLoginPage() {
  const { login } = useAuth();
  const { settings } = useSite();
  const navigate = useNavigate();
  const [errorMsg, setErrorMsg] = useState('');

  useDocumentTitle(`Admin Login — ${settings.site_name || 'Agency.nv'}`);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    setErrorMsg('');
    try {
      const user = await login(values.email, values.password);
      if (user.role !== 'admin') {
        setErrorMsg('This account does not have administrator privileges.');
        return;
      }
      navigate('/admin');
    } catch (err) {
      setErrorMsg(extractApiError(err, 'Invalid email or password.'));
    }
  };

  return (
    <div className="hero-gradient-bg flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-[32px] border border-white/90 bg-white/95 p-8 shadow-[0_28px_60px_-28px_rgba(39,134,232,0.22)] backdrop-blur-xl sm:p-10">
        <div className="text-center">
          <Link to="/" className="inline-flex justify-center">
            <BrandLogo name={settings.site_name || 'Agency.nv'} logoUrl={settings.logo_url} />
          </Link>
          <h1 className="mt-5 font-display text-[24px] font-semibold text-[#101828]">
            Admin Sign In
          </h1>
          <p className="mt-1.5 text-[14px] text-[#737B87]">
            Manage services, portfolio, insights, messages, and bookings.
          </p>
        </div>

        {errorMsg && (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[13.5px] text-red-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-7 space-y-5">
          <div>
            <label className="mb-1.5 block text-[13.5px] font-medium text-[#344054]">Email</label>
            <input
              type="email"
              {...register('email', { required: 'Email is required' })}
              placeholder="Enter your email"
              className="w-full rounded-xl border border-[#E5EAF0] bg-[#F8FAFC] px-4 py-3 text-[14.5px] outline-none focus:border-[#2786E8] focus:bg-white"
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-[13.5px] font-medium text-[#344054]">Password</label>
            <input
              type="password"
              {...register('password', { required: 'Password is required' })}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#E5EAF0] bg-[#F8FAFC] px-4 py-3 text-[14.5px] outline-none focus:border-[#2786E8] focus:bg-white"
            />
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#2786E8] px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_12px_28px_-10px_rgba(39,134,232,0.55)] transition hover:bg-[#1B6BC4] disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link to="/" className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#737B87] hover:text-[#2786E8]">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
