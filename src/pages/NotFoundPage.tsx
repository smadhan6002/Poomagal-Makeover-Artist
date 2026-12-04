import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SeoHead } from '@/components/SeoHead';

export function NotFoundPage() {
  return (
    <>
      <SeoHead title="Page Not Found | Poomagal Makeover Artist" noIndex />
      <section className="flex min-h-[65vh] items-center justify-center px-4 py-20 text-center">
        <div className="max-w-lg space-y-5">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#B98278]">
            404 — Page Not Found
          </p>
          <h1 className="font-serif text-4xl font-medium text-[#302520] sm:text-5xl">
            This page could not be found.
          </h1>
          <p className="text-sm leading-relaxed text-[#302520]/75">
            The page you requested may have moved or is unavailable. Return to the homepage to
            explore our services, portfolio, or request an appointment.
          </p>
          <div className="pt-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-7 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#F8F5F0] hover:bg-[#B98278]"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Return Home</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
