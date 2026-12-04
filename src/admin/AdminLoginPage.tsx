import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, ArrowLeft, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { SeoHead } from '@/components/SeoHead';
import { useAuth } from '@/hooks/useAuth';
import { isSupabaseConfigured } from '@/lib/supabase';
import { adminLoginSchema, type AdminLoginValues } from '@/lib/validation';
import { signInAdmin } from '@/services/adminService';

export function AdminLoginPage() {
  const { admin, isLoading: authLoading, refreshAuth } = useAuth();
  const navigate = useNavigate();
  const [loginError, setLoginError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AdminLoginValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { email: '', password: '' },
  });

  if (!authLoading && admin) {
    return <Navigate to="/admin" replace />;
  }

  const onSubmit = async (values: AdminLoginValues) => {
    setLoginError('');
    if (!isSupabaseConfigured) {
      setLoginError('Supabase environment variables are not configured.');
      return;
    }

    try {
      await signInAdmin(values.email, values.password);
      await refreshAuth();
      navigate('/admin', { replace: true });
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Unable to sign in.');
    }
  };

  return (
    <>
      <SeoHead title="Studio Admin Login | Poomagal Makeover Artist" noIndex />
      <div className="flex min-h-screen flex-col justify-center bg-[#F8F5F0] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="text-center space-y-3">
            <div className="flex justify-center">
              <BrandLogo />
            </div>
            <h1 className="font-serif text-3xl font-medium text-[#302520]">
              Studio Admin Portal
            </h1>
            <p className="text-xs uppercase tracking-[0.2em] text-[#B98278]">
              Authorized Access Only
            </p>
          </div>

          <div className="luxury-card rounded-2xl p-6 sm:p-8 space-y-6">
            {!isSupabaseConfigured && (
              <div className="rounded-xl border border-[#C5A16B]/60 bg-[#F8F5F0] p-4 text-xs leading-relaxed text-[#302520]">
                <p className="font-semibold flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#C5A16B]" />
                  <span>Supabase Configuration Required</span>
                </p>
                <p className="mt-2 text-[#302520]/80">
                  Admin authentication uses Supabase Auth and the{' '}
                  <code className="rounded bg-white px-1 py-0.5">admin_users</code> table. Configure{' '}
                  <code className="rounded bg-white px-1 py-0.5">VITE_SUPABASE_URL</code> and{' '}
                  <code className="rounded bg-white px-1 py-0.5">
                    VITE_SUPABASE_PUBLISHABLE_KEY
                  </code>{' '}
                  in <code className="rounded bg-white px-1 py-0.5">.env</code>, run{' '}
                  <code className="rounded bg-white px-1 py-0.5">supabase/schema.sql</code>, and
                  provision your admin account in Supabase Authentication +{' '}
                  <code className="rounded bg-white px-1 py-0.5">admin_users</code>.
                </p>
              </div>
            )}

            {loginError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-xs font-medium uppercase tracking-[0.14em] text-[#302520]"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  placeholder="admin@yourdomain.com"
                  {...register('email')}
                  className="mt-2 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-4 py-3 text-sm text-[#302520] focus:border-[#C5A16B] focus:bg-white focus:outline-none"
                />
                {errors.email && (
                  <p className="mt-1.5 text-xs text-rose-700">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-medium uppercase tracking-[0.14em] text-[#302520]"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  {...register('password')}
                  className="mt-2 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-4 py-3 text-sm text-[#302520] focus:border-[#C5A16B] focus:bg-white focus:outline-none"
                />
                {errors.password && (
                  <p className="mt-1.5 text-xs text-rose-700">{errors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !isSupabaseConfigured}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#302520] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#F8F5F0] hover:bg-[#B98278] disabled:cursor-not-allowed disabled:opacity-55"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5" />
                    <span>Sign In to Dashboard</span>
                  </>
                )}
              </button>
            </form>

            <p className="border-t border-[#E5D9CD] pt-4 text-center text-[11px] leading-relaxed text-[#302520]/65">
              Public admin registration is disabled. Admin accounts are provisioned manually via
              Supabase Authentication and the <code className="font-mono">admin_users</code> table.
            </p>
          </div>

          <div className="text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#302520]/75 hover:text-[#B98278]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Return to Website</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
