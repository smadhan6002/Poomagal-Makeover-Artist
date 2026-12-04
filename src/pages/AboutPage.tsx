import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, MapPin, Phone, Star } from 'lucide-react';
import { PageHero } from '@/components/PageHero';
import { Reveal } from '@/components/Reveal';
import { SectionHeading } from '@/components/SectionHeading';
import { SeoHead } from '@/components/SeoHead';
import { useSiteData } from '@/hooks/useSiteData';
import { formatPhoneHref } from '@/lib/utils';

export function AboutPage() {
  const { settings } = useSiteData();

  return (
    <>
      <SeoHead
        title={`About Us | ${settings.business_name} — Makeup Artist in Coimbatore`}
        description="Learn about Poomagal Makeover Artist in Vadakovai, Coimbatore — our skin-first approach, bridal artistry philosophy, and calm studio consultations."
        canonicalPath="/about"
        ogImage={settings.about_image_url || '/images/about-craft.jpg'}
      />

      <PageHero
        eyebrow="About Poomagal Makeover Artist"
        title={settings.about_heading || 'Refined Bridal & Occasion Artistry in Coimbatore'}
        subtitle="Dedicated to serene preparation, timeless South Indian elegance, and personalized makeup tailored to every bride and celebration."
      />

      <section className="py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
            <Reveal className="min-w-0 lg:col-span-5">
              <div className="relative mx-auto max-w-md pb-3 pl-3 sm:pb-4 sm:pl-4 lg:max-w-none">
                <div
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 right-3 top-3 rounded-2xl border border-[#C5A16B]/60 sm:right-4 sm:top-4"
                />
                <div className="relative aspect-[3/4] overflow-hidden rounded-2xl border border-[#E5D9CD] bg-[#EBD9D7]/30 shadow-lg">
                  <img
                    src={settings.about_image_url || '/images/about-craft.jpg'}
                    alt={`${settings.business_name} studio craftsmanship`}
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={100} className="min-w-0 lg:col-span-7 space-y-6">
              <SectionHeading
                align="left"
                eyebrow="Studio Philosophy"
                title="Artistry Centered Around Your Features"
              />
              <p className="text-base leading-relaxed text-[#302520]/80">
                {settings.about_intro}
              </p>
              <p className="text-base leading-relaxed text-[#302520]/75">
                {settings.about_philosophy}
              </p>

              <div className="rounded-2xl border border-[#E5D9CD] bg-white p-6 space-y-4">
                <div className="flex items-start gap-3 text-sm text-[#302520]/80">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A16B]" />
                  <div className="min-w-0">
                    <p className="font-medium text-[#302520]">Vadakovai Studio, Coimbatore</p>
                    <p className="mt-1 break-words">{settings.address_line}</p>
                    {settings.google_plus_code && (
                      <p className="mt-1 text-xs text-[#B98278]">
                        Plus Code: {settings.google_plus_code}
                      </p>
                    )}
                  </div>
                </div>

                {settings.show_google_rating &&
                  settings.google_rating &&
                  settings.google_review_count && (
                    <div className="flex items-center gap-2 text-sm text-[#302520]">
                      <Star className="h-4 w-4 fill-[#C5A16B] text-[#C5A16B]" />
                      <span>
                        <strong>{Number(settings.google_rating).toFixed(1)}/5</strong> across{' '}
                        {settings.google_review_count} Google reviews
                      </span>
                    </div>
                  )}

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    to="/book"
                    className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#F8F5F0] hover:bg-[#B98278]"
                  >
                    <span>Book Appointment</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <a
                    href={formatPhoneHref(settings.contact_number)}
                    className="inline-flex items-center gap-2 rounded-full border border-[#C5A16B] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#302520] hover:bg-[#EBD9D7]/35"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#C5A16B]" />
                    <span>{settings.contact_number}</span>
                  </a>
                  <a
                    href={settings.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#E5D9CD] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-[#302520] hover:border-[#C5A16B]"
                  >
                    <span>Google Maps</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-t border-[#E5D9CD] bg-[#EBD9D7]/25 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Our Commitment"
            title={settings.why_choose_heading || 'Crafted Around Skin, Light & Tradition'}
          />
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {settings.why_choose_items.map((item, idx) => (
              <div key={`${item.title}-${idx}`} className="luxury-card rounded-2xl p-6">
                <span className="font-serif text-3xl text-[#C5A16B]">0{idx + 1}</span>
                <h3 className="mt-3 font-serif text-2xl font-medium text-[#302520]">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#302520]/75">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
