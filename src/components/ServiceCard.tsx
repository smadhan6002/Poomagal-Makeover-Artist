import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { ServiceItem } from '@/types/database';

interface ServiceCardProps {
  service: ServiceItem;
  onViewDetails: (service: ServiceItem) => void;
}

export function ServiceCard({ service, onViewDetails }: ServiceCardProps) {
  return (
    <article
      id={service.slug}
      className="luxury-card group flex flex-col overflow-hidden rounded-2xl transition-all duration-300"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#EBD9D7]/35">
        {service.image_url ? (
          <img
            src={service.image_url}
            alt={service.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F8F5F0] to-[#EBD9D7]/60 px-6 text-center">
            <Sparkles className="h-7 w-7 text-[#C5A16B]" />
            <span className="mt-3 font-serif text-xl text-[#302520]">{service.title}</span>
          </div>
        )}

        {service.category?.name && (
          <span className="absolute left-4 top-4 rounded-full bg-[#F8F5F0]/92 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#302520] backdrop-blur-sm">
            {service.category.name}
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-2.5 sm:gap-4">
          <h3 className="min-w-0 break-words font-serif text-2xl font-medium text-[#302520]">
            {service.title}
          </h3>
          {service.price_label && (
            <span className="shrink-0 rounded-full border border-[#C5A16B]/50 bg-[#F8F5F0] px-3 py-1 text-xs font-medium text-[#302520]">
              {service.price_label}
            </span>
          )}
        </div>

        <p className="mt-3 flex-1 text-sm leading-relaxed text-[#302520]/75 line-clamp-3">
          {service.short_description || service.description}
        </p>

        {service.duration_note && (
          <p className="mt-3 text-xs text-[#B98278]">{service.duration_note}</p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5D9CD]/70 pt-5">
          <button
            type="button"
            onClick={() => onViewDetails(service)}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium uppercase tracking-[0.16em] text-[#302520] hover:text-[#B98278]"
          >
            <span>View Details</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#C5A16B]" />
          </button>

          <Link
            to={`/book?service=${encodeURIComponent(service.title)}`}
            className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#302520] px-5 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#F8F5F0] hover:bg-[#B98278]"
          >
            Book Appointment
          </Link>
        </div>
      </div>
    </article>
  );
}
