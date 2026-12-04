import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Sparkles, X } from 'lucide-react';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import type { ServiceItem } from '@/types/database';

interface ServiceDetailModalProps {
  service: ServiceItem | null;
  onClose: () => void;
}

export function ServiceDetailModal({ service, onClose }: ServiceDetailModalProps) {
  useBodyScrollLock(Boolean(service));

  useEffect(() => {
    if (!service) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [service, onClose]);

  if (!service || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-modal-title"
      className="fixed inset-0 z-[110] flex items-center justify-center bg-[#302520]/65 p-3 backdrop-blur-sm animate-fade-in sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-2xl border border-[#E5D9CD] bg-[#F8F5F0] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close service details"
          className="absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#302520] shadow hover:bg-[#302520] hover:text-white sm:right-4 sm:top-4"
        >
          <X className="h-5 w-5" />
        </button>

        {service.image_url ? (
          <div className="aspect-[16/9] w-full overflow-hidden bg-[#EBD9D7]/40">
            <img
              src={service.image_url}
              alt={service.title}
              className="h-full w-full object-cover object-center"
            />
          </div>
        ) : (
          <div className="flex h-40 items-center justify-center bg-gradient-to-br from-[#F8F5F0] to-[#EBD9D7]/55 sm:h-44">
            <Sparkles className="h-9 w-9 text-[#C5A16B]" />
          </div>
        )}

        <div className="p-5 sm:p-8">
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            {service.category?.name && (
              <span className="rounded-full bg-[#EBD9D7] px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#302520]">
                {service.category.name}
              </span>
            )}
            {service.price_label && (
              <span className="rounded-full border border-[#C5A16B] px-3 py-1 text-xs font-medium text-[#302520]">
                {service.price_label}
              </span>
            )}
          </div>

          <h3
            id="service-modal-title"
            className="mt-4 break-words font-serif text-2xl font-medium text-[#302520] sm:text-3xl"
          >
            {service.title}
          </h3>

          {service.duration_note && (
            <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[#B98278]">
              {service.duration_note}
            </p>
          )}

          <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-[#302520]/85 sm:text-base">
            {service.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#E5D9CD] pt-6 sm:gap-4">
            <Link
              to={`/book?service=${encodeURIComponent(service.title)}`}
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#302520] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#F8F5F0] hover:bg-[#B98278] sm:px-7"
            >
              Book This Service
            </Link>
            <Link
              to="/contact"
              onClick={onClose}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#C5A16B] bg-white px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#302520] hover:bg-[#EBD9D7]/40 sm:px-7"
            >
              Enquire Now
            </Link>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
