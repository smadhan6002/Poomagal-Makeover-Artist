import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Phone, Sparkles } from 'lucide-react';
import { PageHero } from '@/components/PageHero';
import { SeoHead } from '@/components/SeoHead';
import { ServiceCard } from '@/components/ServiceCard';
import { ServiceDetailModal } from '@/components/ServiceDetailModal';
import { useSiteData } from '@/hooks/useSiteData';
import { cn, formatPhoneHref } from '@/lib/utils';
import { fetchPublishedCategories, fetchPublishedServices } from '@/services/publicService';
import type { ServiceCategory, ServiceItem } from '@/types/database';

export function ServicesPage() {
  const { settings } = useSiteData();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    void Promise.all([fetchPublishedServices(), fetchPublishedCategories()])
      .then(([loadedServices, loadedCategories]) => {
        setServices(loadedServices);
        setCategories(loadedCategories);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const filteredServices = useMemo(() => {
    if (selectedCategoryId === 'all') return services;
    return services.filter((service) => service.category_id === selectedCategoryId);
  }, [services, selectedCategoryId]);

  return (
    <>
      <SeoHead
        title={`Makeup Services in Coimbatore | ${settings.business_name}`}
        description="Explore bridal, engagement, reception, and occasion makeup services in Coimbatore by Poomagal Makeover Artist."
        canonicalPath="/services"
      />

      <PageHero
        eyebrow="Services & Artistry"
        title="Makeup Services in Coimbatore"
        subtitle="Tailored looks crafted with skin-first preparation, refined techniques, and attention to lighting and ceremony attire."
      />

      <section className="py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {categories.length > 0 && services.length > 0 && (
            <div className="mb-12 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedCategoryId('all')}
                className={cn(
                  'rounded-full px-5 py-2 text-xs font-medium uppercase tracking-[0.15em]',
                  selectedCategoryId === 'all'
                    ? 'bg-[#302520] text-[#F8F5F0]'
                    : 'border border-[#E5D9CD] bg-white text-[#302520]/80 hover:border-[#C5A16B]'
                )}
              >
                All Services
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategoryId(cat.id)}
                  className={cn(
                    'rounded-full px-5 py-2 text-xs font-medium uppercase tracking-[0.15em]',
                    selectedCategoryId === cat.id
                      ? 'bg-[#302520] text-[#F8F5F0]'
                      : 'border border-[#E5D9CD] bg-white text-[#302520]/80 hover:border-[#C5A16B]'
                  )}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-96 animate-pulse rounded-2xl border border-[#E5D9CD] bg-[#E5D9CD]/40"
                />
              ))}
            </div>
          ) : filteredServices.length > 0 ? (
            <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filteredServices.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  onViewDetails={setSelectedService}
                />
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-3xl rounded-2xl border border-[#E5D9CD] bg-white p-8 text-center shadow-sm sm:p-12">
              <Sparkles className="mx-auto h-8 w-8 text-[#C5A16B]" />
              <h2 className="mt-4 font-serif text-3xl font-medium text-[#302520]">
                Services Being Finalized for Public Listing
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#302520]/75 sm:text-base">
                Confirmed service descriptions and package pricing are published once approved in
                our studio dashboard. Please reach out for personalized Bridal, Engagement,
                Reception, Party, HD, Photoshoot, or Traditional makeup consultations.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <Link
                  to="/book"
                  className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#F8F5F0] hover:bg-[#B98278]"
                >
                  <span>Request Appointment</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={formatPhoneHref(settings.contact_number)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#C5A16B] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#302520] hover:bg-[#EBD9D7]/35"
                >
                  <Phone className="h-3.5 w-3.5 text-[#C5A16B]" />
                  <span>Call {settings.contact_number}</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </section>

      <ServiceDetailModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
      />
    </>
  );
}
