import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Expand,
  ExternalLink,
  MapPin,
  Phone,
  Quote,
  Sparkles,
  Star,
} from 'lucide-react';
import { ContactFormCard } from '@/components/ContactFormCard';
import { GalleryLightbox } from '@/components/GalleryLightbox';
import { Reveal } from '@/components/Reveal';
import { SectionHeading } from '@/components/SectionHeading';
import { SeoHead } from '@/components/SeoHead';
import { ServiceCard } from '@/components/ServiceCard';
import { ServiceDetailModal } from '@/components/ServiceDetailModal';
import { VERIFIED_BUSINESS_INFO } from '@/config/business';
import { useSiteData } from '@/hooks/useSiteData';
import { formatPhoneHref } from '@/lib/utils';
import {
  fetchApprovedTestimonials,
  fetchPublishedGallery,
  fetchPublishedServices,
} from '@/services/publicService';
import type { GalleryImage, ServiceItem, TestimonialRecord } from '@/types/database';

export function HomePage() {
  const { settings, heroBanners } = useSiteData();
  const [bannerIndex, setBannerIndex] = useState(0);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [portfolioImages, setPortfolioImages] = useState<GalleryImage[]>([]);
  const [isDemoPortfolio, setIsDemoPortfolio] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [testimonials, setTestimonials] = useState<TestimonialRecord[]>([]);

  useEffect(() => {
    void Promise.all([
      fetchPublishedServices(),
      fetchPublishedGallery({ portfolioOnly: true }),
      fetchApprovedTestimonials(),
    ]).then(([loadedServices, galleryRes, loadedTestimonials]) => {
      setServices(loadedServices);
      const featured = galleryRes.images.filter((item) => item.is_featured);
      setPortfolioImages((featured.length > 0 ? featured : galleryRes.images).slice(0, 6));
      setIsDemoPortfolio(galleryRes.isDemoFallback);
      setTestimonials(loadedTestimonials);
    });
  }, []);

  const activeBanner = heroBanners[bannerIndex] || heroBanners[0];

  const featuredServices = services.filter((s) => s.is_featured);
  const displayedServices = (featuredServices.length > 0 ? featuredServices : services).slice(0, 6);

  return (
    <>
      <SeoHead
        canonicalPath="/"
        ogImage={activeBanner?.image_url || '/images/hero-atelier.jpg'}
        includeLocalBusinessSchema
      />

      {/* C. Hero Banner */}
      <section className="relative flex min-h-[520px] w-full items-center overflow-hidden bg-[#E5D9CD]/40 sm:min-h-[600px] lg:min-h-[82vh]">
        <img
          src={activeBanner?.image_url || '/images/hero-atelier.jpg'}
          alt={`${settings.business_name} — ${activeBanner?.heading || 'Bridal & Professional Makeup Artistry'}`}
          className="animate-hero-zoom absolute inset-0 h-full w-full object-cover object-[72%_center] sm:object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#F8F5F0]/90 via-[#F8F5F0]/80 to-[#F8F5F0]/90 sm:bg-gradient-to-r sm:from-[#F8F5F0]/94 sm:via-[#F8F5F0]/75 sm:to-transparent"
        />

        <div
          className={`relative z-10 mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 ${
            heroBanners.length > 1 ? 'pb-22 sm:pb-24' : ''
          }`}
        >
          <div className="max-w-xl min-w-0 space-y-5 sm:space-y-6 animate-fade-up">
            {activeBanner?.eyebrow && (
              <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#C5A16B]/50 bg-[#F8F5F0]/92 px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#302520] sm:px-4 sm:text-[11px] sm:tracking-[0.22em]">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C5A16B]" />
                <span className="break-words">{activeBanner.eyebrow}</span>
              </p>
            )}

            <h1 className="break-words font-serif text-[clamp(2.125rem,5.2vw,3.75rem)] font-medium leading-[1.08] text-[#302520]">
              {activeBanner?.heading || 'Timeless Bridal & Occasion Makeup Artistry'}
            </h1>

            {activeBanner?.subheading && (
              <p className="text-sm leading-relaxed text-[#302520]/82 sm:text-lg">
                {activeBanner.subheading}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2 sm:gap-4">
              <Link
                to={activeBanner?.primary_cta_link || '/services'}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#302520] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#F8F5F0] hover:bg-[#B98278] sm:px-7 sm:py-3.5 sm:tracking-[0.18em]"
              >
                <span>{activeBanner?.primary_cta_label || 'Explore Services'}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to={activeBanner?.secondary_cta_link || '/portfolio'}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#302520]/30 bg-[#F8F5F0]/90 px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#302520] backdrop-blur-sm hover:border-[#C5A16B] hover:bg-white sm:px-7 sm:py-3.5 sm:tracking-[0.18em]"
              >
                <span>{activeBanner?.secondary_cta_label || 'View Portfolio'}</span>
              </Link>
            </div>

            {settings.show_google_rating &&
              settings.google_rating &&
              settings.google_review_count && (
                <div className="pt-2">
                  <a
                    href={settings.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 text-xs text-[#302520]/85 hover:text-[#B98278]"
                  >
                    <span className="inline-flex items-center gap-0.5 text-[#C5A16B]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-[#C5A16B]" />
                      ))}
                    </span>
                    <span>
                      Rated <strong>{Number(settings.google_rating).toFixed(1)}/5</strong> from{' '}
                      {settings.google_review_count} Google reviews in Coimbatore
                    </span>
                  </a>
                </div>
              )}
          </div>
        </div>

        {heroBanners.length > 1 && (
          <div className="absolute bottom-6 right-6 z-10 flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous hero banner"
              onClick={() =>
                setBannerIndex((prev) => (prev - 1 + heroBanners.length) % heroBanners.length)
              }
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#302520]/20 bg-[#F8F5F0]/90 text-[#302520] hover:border-[#C5A16B]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next hero banner"
              onClick={() => setBannerIndex((prev) => (prev + 1) % heroBanners.length)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#302520]/20 bg-[#F8F5F0]/90 text-[#302520] hover:border-[#C5A16B]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </section>

      {/* D. About Section */}
      <section className="py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
            <Reveal className="min-w-0 lg:col-span-5">
              <div className="relative mx-auto max-w-md pb-3 pr-3 sm:pb-4 sm:pr-4 lg:max-w-none">
                <div
                  aria-hidden="true"
                  className="absolute bottom-0 left-3 right-0 top-3 rounded-2xl border border-[#C5A16B]/60 sm:left-4 sm:top-4"
                />
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#E5D9CD] bg-[#EBD9D7]/30 shadow-lg">
                  <img
                    src={settings.about_image_url || '/images/about-craft.jpg'}
                    alt={`${settings.business_name} studio artistry table in Coimbatore`}
                    loading="lazy"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={120} className="min-w-0 lg:col-span-7 space-y-6">
              <SectionHeading
                align="left"
                eyebrow="Our Atelier"
                title={
                  settings.about_heading ||
                  'Refined Bridal & Occasion Artistry in Coimbatore'
                }
              />

              <p className="text-base leading-relaxed text-[#302520]/80">
                {settings.about_intro}
              </p>

              <p className="text-base leading-relaxed text-[#302520]/75">
                {settings.about_philosophy}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-3">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 rounded-full border border-[#302520] px-7 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#302520] hover:bg-[#302520] hover:text-[#F8F5F0]"
                >
                  <span>Discover Our Story</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/book"
                  className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[#B98278] hover:text-[#302520]"
                >
                  <span>Request Consultation</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <div className="hairline-divider mx-auto max-w-5xl" />

      {/* E. Our Services */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Bespoke Artistry"
              title="Our Makeup Services"
              subtitle="Thoughtfully customized looks for brides, families, and special celebrations across Coimbatore."
            />
          </Reveal>

          {displayedServices.length > 0 ? (
            <>
              <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
                {displayedServices.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    onViewDetails={setSelectedService}
                  />
                ))}
              </div>
              <div className="mt-12 text-center">
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C5A16B] bg-white px-8 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#302520] hover:bg-[#302520] hover:text-[#F8F5F0] hover:border-[#302520]"
                >
                  <span>Explore All Services</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </>
          ) : (
            <Reveal delayMs={100}>
              <div className="mx-auto mt-12 max-w-3xl rounded-2xl border border-[#E5D9CD] bg-white p-8 text-center shadow-sm sm:p-12">
                <Sparkles className="mx-auto h-7 w-7 text-[#C5A16B]" />
                <h3 className="mt-4 font-serif text-2xl font-medium text-[#302520] sm:text-3xl">
                  Service Menu Currently Being Curated
                </h3>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#302520]/75 sm:text-base">
                  Our individual bridal, engagement, reception, and occasion makeup packages are
                  published directly once confirmed by our studio. Meanwhile, you are warmly welcome
                  to request a tailored quote for your ceremony date.
                </p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
                  <Link
                    to="/book"
                    className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-7 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#F8F5F0] hover:bg-[#B98278]"
                  >
                    <span>Book Consultation</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-2 rounded-full border border-[#C5A16B] px-7 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#302520] hover:bg-[#EBD9D7]/35"
                  >
                    <span>View Services Page</span>
                  </Link>
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* F. Featured Portfolio */}
      <section className="border-y border-[#E5D9CD] bg-[#EBD9D7]/28 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Editorial Lookbook"
              title="Featured Portfolio"
              subtitle={
                isDemoPortfolio
                  ? 'Illustrative studio concept previews shown below until genuine client photographs are published through the Admin Gallery.'
                  : 'Selected bridal, reception, and traditional transformations crafted at our Coimbatore studio.'
              }
            />
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {portfolioImages.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="luxury-card group relative flex flex-col overflow-hidden rounded-2xl text-left focus:outline-none focus:ring-2 focus:ring-[#C5A16B]"
              >
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#E5D9CD]/40">
                  <img
                    src={item.image_url}
                    alt={item.alt_text || item.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#302520]/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-1.5">
                    <span className="rounded-full bg-[#F8F5F0]/92 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#302520]">
                      {item.category}
                    </span>
                    {item.is_demo && (
                      <span className="rounded-full bg-[#302520]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C5A16B]">
                        Demo Placeholder
                      </span>
                    )}
                  </div>
                  <span className="absolute bottom-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F8F5F0]/95 text-[#302520] opacity-0 shadow transition-all duration-300 group-hover:opacity-100">
                    <Expand className="h-4 w-4" />
                  </span>
                </div>
                <div className="min-w-0 p-5">
                  <h3 className="break-words font-serif text-xl font-medium text-[#302520]">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="mt-1.5 text-xs leading-relaxed text-[#302520]/70 line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-8 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-[#F8F5F0] hover:bg-[#B98278]"
            >
              <span>View Full Portfolio</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* G. Why Choose Us */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="The Poomagal Standard"
              title={settings.why_choose_heading || 'Crafted Around Skin, Light & Tradition'}
            />
          </Reveal>

          <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {settings.why_choose_items.map((item, idx) => (
              <Reveal key={`${item.title}-${idx}`} delayMs={idx * 70}>
                <div className="luxury-card flex h-full flex-col rounded-2xl p-6 sm:p-7">
                  <span className="font-serif text-3xl font-medium text-[#C5A16B]">
                    0{idx + 1}
                  </span>
                  <h3 className="mt-4 font-serif text-2xl font-medium text-[#302520]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#302520]/75">
                    {item.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* H. Customer Testimonials (Strict: real approved testimonials or verified Google listing card only) */}
      <section className="border-t border-[#E5D9CD] bg-white/70 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Client Experiences"
              title="Trusted by Brides in Coimbatore"
              subtitle={
                settings.show_google_rating &&
                settings.google_rating &&
                settings.google_review_count
                  ? `Verified ${Number(settings.google_rating).toFixed(1)} out of 5 rating across ${settings.google_review_count} Google reviews.`
                  : 'Authentic client feedback verified and published by our studio.'
              }
            />
          </Reveal>

          {testimonials.length > 0 ? (
            <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((review) => (
                <article
                  key={review.id}
                  className="luxury-card flex flex-col justify-between rounded-2xl p-7"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-[#C5A16B]">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-[#C5A16B]" />
                        ))}
                      </div>
                      <Quote className="h-5 w-5 text-[#E5D9CD]" />
                    </div>
                    <p className="mt-5 text-sm leading-relaxed text-[#302520]/85 italic">
                      "{review.review_text}"
                    </p>
                  </div>
                  <div className="mt-6 border-t border-[#E5D9CD]/70 pt-4">
                    <p className="font-serif text-lg font-medium text-[#302520]">
                      {review.client_name}
                    </p>
                    <p className="text-xs text-[#B98278]">
                      {[review.occasion, review.source_label].filter(Boolean).join(' • ')}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mx-auto mt-12 max-w-2xl rounded-2xl border border-[#E5D9CD] bg-[#F8F5F0] p-8 text-center sm:p-10">
              {settings.show_google_rating &&
                settings.google_rating &&
                settings.google_review_count && (
                  <div className="inline-flex items-center gap-1.5 text-[#C5A16B]">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star key={idx} className="h-5 w-5 fill-[#C5A16B]" />
                    ))}
                  </div>
                )}
              <h3 className="mt-4 font-serif text-2xl font-medium text-[#302520]">
                {settings.show_google_rating &&
                settings.google_rating &&
                settings.google_review_count
                  ? `${Number(settings.google_rating).toFixed(1)} / 5 Rating across ${settings.google_review_count} Google Reviews`
                  : 'Verified Client Reviews'}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#302520]/75">
                Read authentic client reviews directly on our verified Google Maps listing for{' '}
                {settings.google_listing_name || settings.business_name}. Curated client quotes are
                published here only after explicit client approval.
              </p>
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#302520] px-7 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#F8F5F0] hover:bg-[#B98278]"
              >
                <span>Read Reviews on Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          )}
        </div>
      </section>

      {/* I. Booking CTA */}
      <section className="relative overflow-hidden bg-[#302520] py-20 text-center text-[#F8F5F0] sm:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(197,161,107,0.45), transparent 65%)',
          }}
        />
        <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#C5A16B]">
            Reserve Your Celebration Date
          </p>
          <h2 className="mt-4 font-serif text-3xl font-medium leading-tight sm:text-5xl">
            {settings.booking_cta_heading || "Let's Make Your Special Moments Beautiful."}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#E5D9CD]/85 sm:text-base">
            {settings.booking_cta_subheading ||
              'Submit an appointment request with your event date and occasion details. Our studio will contact you personally to confirm availability.'}
          </p>
          <div className="mt-8">
            <Link
              to="/book"
              className="inline-flex items-center gap-2 rounded-full bg-[#C5A16B] px-9 py-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#302520] hover:bg-[#F8F5F0]"
            >
              <span>Book Your Appointment</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* J. Contact Section */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="Coimbatore Studio"
              title="Visit or Connect With Us"
              subtitle="Located near Central Theatre in Vadakovai, Coimbatore. Call or submit an enquiry below to discuss your event look."
            />
          </Reveal>

          <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-5 space-y-6">
              <div className="luxury-card rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B98278]">
                    Studio Address
                  </p>
                  <h3 className="mt-2 font-serif text-2xl font-medium text-[#302520]">
                    {settings.business_name}
                  </h3>
                  <div className="mt-4 flex items-start gap-3 text-sm leading-relaxed text-[#302520]/80">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A16B]" />
                    <div className="min-w-0">
                      <p className="break-words">{settings.address_line}</p>
                      {settings.google_plus_code && (
                        <p className="mt-1 text-xs font-medium text-[#B98278]">
                          Google Plus Code: {settings.google_plus_code}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#E5D9CD]/70 pt-5 space-y-3 text-sm">
                  <a
                    href={formatPhoneHref(settings.contact_number)}
                    className="flex items-center gap-3 font-medium text-[#302520] hover:text-[#B98278]"
                  >
                    <Phone className="h-4 w-4 text-[#C5A16B]" />
                    <span>{settings.contact_number}</span>
                  </a>

                  {settings.business_hours && (
                    <div className="flex items-start gap-3 text-[#302520]/80">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A16B]" />
                      <span>{settings.business_hours}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-3 pt-1">
                  <a
                    href={formatPhoneHref(settings.contact_number)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#F8F5F0] hover:bg-[#B98278]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>Call Now</span>
                  </a>
                  <a
                    href={settings.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#C5A16B] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#302520] hover:bg-[#EBD9D7]/35"
                  >
                    <span>Get Directions</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#E5D9CD] bg-white shadow-sm">
                <iframe
                  title={`${settings.business_name} Location Map`}
                  src={VERIFIED_BUSINESS_INFO.googleMapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-64 w-full border-0"
                />
              </div>
            </div>

            <div className="min-w-0 lg:col-span-7">
              <ContactFormCard />
            </div>
          </div>
        </div>
      </section>

      <ServiceDetailModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
      />

      <GalleryLightbox
        images={portfolioImages}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </>
  );
}
