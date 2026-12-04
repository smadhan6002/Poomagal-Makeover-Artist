import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { ContactFormCard } from '@/components/ContactFormCard';
import { PageHero } from '@/components/PageHero';
import { SeoHead } from '@/components/SeoHead';
import { VERIFIED_BUSINESS_INFO } from '@/config/business';
import { useSiteData } from '@/hooks/useSiteData';
import { formatPhoneHref, formatWhatsAppHref } from '@/lib/utils';

export function ContactPage() {
  const { settings } = useSiteData();

  return (
    <>
      <SeoHead
        title={`Contact Us | ${settings.business_name} — Coimbatore`}
        description="Contact Poomagal Makeover Artist at Yamuna Enclave, Vadakovai, Coimbatore. Call 090253 23679, get Google Maps directions, or send an online enquiry."
        canonicalPath="/contact"
      />

      <PageHero
        eyebrow="Get In Touch"
        title="Contact Our Coimbatore Studio"
        subtitle="We would be delighted to answer questions about your upcoming wedding, engagement, or event look."
      />

      <section className="py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-5 space-y-6">
              <div className="luxury-card rounded-2xl p-6 sm:p-8 space-y-6">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#B98278]">
                    Studio Details
                  </p>
                  <h2 className="mt-2 font-serif text-3xl font-medium text-[#302520]">
                    {settings.business_name}
                  </h2>
                </div>

                <div className="space-y-4 text-sm text-[#302520]/85">
                  <div className="flex items-start gap-3">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A16B]" />
                    <div className="min-w-0">
                      <p className="break-words leading-relaxed">{settings.address_line}</p>
                      {settings.google_plus_code && (
                        <p className="mt-1 text-xs font-medium text-[#B98278]">
                          Google Plus Code: {settings.google_plus_code}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 shrink-0 text-[#C5A16B]" />
                    <a
                      href={formatPhoneHref(settings.contact_number)}
                      className="font-medium hover:text-[#B98278]"
                    >
                      {settings.contact_number}
                    </a>
                  </div>

                  {settings.email && (
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 shrink-0 text-[#C5A16B]" />
                      <a
                        href={`mailto:${settings.email}`}
                        className="hover:text-[#B98278] break-all"
                      >
                        {settings.email}
                      </a>
                    </div>
                  )}

                  {settings.business_hours && (
                    <div className="flex items-start gap-3">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A16B]" />
                      <span>{settings.business_hours}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <a
                    href={formatPhoneHref(settings.contact_number)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#F8F5F0] hover:bg-[#B98278]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>Call Studio</span>
                  </a>

                  <a
                    href={settings.google_maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#C5A16B] px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#302520] hover:bg-[#EBD9D7]/40"
                  >
                    <span>Get Directions</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>

                  {settings.whatsapp_enabled && settings.whatsapp_number && (
                    <a
                      href={formatWhatsAppHref(
                        settings.whatsapp_number,
                        `Hello ${settings.business_name}, I have an enquiry.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full border border-emerald-700/30 bg-emerald-50 px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-emerald-900 hover:bg-emerald-100"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#E5D9CD] bg-white shadow-sm">
                <iframe
                  title={`${settings.business_name} Google Map`}
                  src={VERIFIED_BUSINESS_INFO.googleMapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-72 w-full border-0"
                />
              </div>
            </div>

            <div className="min-w-0 lg:col-span-7">
              <ContactFormCard />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
