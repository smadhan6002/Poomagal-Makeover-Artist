import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useSiteData } from '@/hooks/useSiteData';
import { formatPhoneHref, formatWhatsAppHref } from '@/lib/utils';
import { fetchPublishedServices } from '@/services/publicService';
import type { ServiceItem } from '@/types/database';

export function Footer() {
  const { settings } = useSiteData();
  const [publishedServices, setPublishedServices] = useState<ServiceItem[]>([]);

  useEffect(() => {
    void fetchPublishedServices()
      .then((items) => setPublishedServices(items.slice(0, 6)))
      .catch(() => setPublishedServices([]));
  }, []);

  const hasSocialLinks = Boolean(
    settings.instagram_url ||
      settings.facebook_url ||
      settings.youtube_url ||
      (settings.whatsapp_enabled && settings.whatsapp_number)
  );

  return (
    <footer className="bg-[#302520] text-[#F8F5F0]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          {/* Brand Column */}
          <div className="min-w-0 space-y-5">
            <BrandLogo variant="light" />
            <p className="text-sm leading-relaxed text-[#E5D9CD]/85">
              {settings.tagline || 'Bridal & Professional Makeup Artistry'} — thoughtfully crafted
              looks celebrating natural radiance and timeless South Indian elegance in Coimbatore.
            </p>

            {settings.show_google_rating &&
              settings.google_rating &&
              settings.google_review_count && (
                <a
                  href={settings.google_maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 rounded-full border border-[#C5A16B]/40 bg-[#3B2E28] px-4 py-2 text-xs text-[#F8F5F0] hover:border-[#C5A16B]"
                >
                  <Star className="h-3.5 w-3.5 fill-[#C5A16B] text-[#C5A16B]" />
                  <span>
                    <strong className="font-semibold text-[#C5A16B]">
                      {Number(settings.google_rating).toFixed(1)}/5
                    </strong>{' '}
                    ({settings.google_review_count} Google reviews)
                  </span>
                </a>
              )}

            {hasSocialLinks && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {settings.instagram_url && (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5D9CD]/25 text-[#E5D9CD] hover:border-[#C5A16B] hover:text-[#C5A16B]"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4 w-4" aria-hidden="true">
                      <rect x="3" y="3" width="18" height="18" rx="5" />
                      <circle cx="12" cy="12" r="4" />
                      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                    </svg>
                  </a>
                )}
                {settings.facebook_url && (
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5D9CD]/25 text-[#E5D9CD] hover:border-[#C5A16B] hover:text-[#C5A16B]"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4 w-4" aria-hidden="true">
                      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                    </svg>
                  </a>
                )}
                {settings.youtube_url && (
                  <a
                    href={settings.youtube_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5D9CD]/25 text-[#E5D9CD] hover:border-[#C5A16B] hover:text-[#C5A16B]"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4 w-4" aria-hidden="true">
                      <rect x="2" y="5" width="20" height="14" rx="4" />
                      <polygon points="10 9 16 12 10 15 10 9" fill="currentColor" stroke="none" />
                    </svg>
                  </a>
                )}
                {settings.whatsapp_enabled && settings.whatsapp_number && (
                  <a
                    href={formatWhatsAppHref(
                      settings.whatsapp_number,
                      `Hello ${settings.business_name}, I would like to enquire about a makeup appointment.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="WhatsApp"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E5D9CD]/25 text-[#E5D9CD] hover:border-[#C5A16B] hover:text-[#C5A16B]"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div className="min-w-0">
            <h3 className="font-serif text-lg font-medium tracking-wide text-[#C5A16B]">
              Quick Links
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-[#E5D9CD]/85">
              <li>
                <Link to="/" className="hover:text-[#C5A16B]">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#C5A16B]">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#C5A16B]">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/portfolio" className="hover:text-[#C5A16B]">
                  Portfolio
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-[#C5A16B]">
                  Gallery
                </Link>
              </li>
              <li>
                <Link to="/book" className="hover:text-[#C5A16B]">
                  Book Appointment
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#C5A16B]">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Services Column */}
          <div className="min-w-0">
            <h3 className="font-serif text-lg font-medium tracking-wide text-[#C5A16B]">
              Makeup Services
            </h3>
            {publishedServices.length > 0 ? (
              <ul className="mt-5 space-y-3 text-sm text-[#E5D9CD]/85">
                {publishedServices.map((service) => (
                  <li key={service.id}>
                    <Link to={`/services#${service.slug}`} className="hover:text-[#C5A16B]">
                      {service.title}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-5 space-y-3 text-sm text-[#E5D9CD]/80">
                <p className="leading-relaxed">
                  Custom bridal, engagement, reception, and occasion makeup packages are tailored
                  following a personal consultation.
                </p>
                <Link
                  to="/book"
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#C5A16B] hover:underline"
                >
                  Request Consultation →
                </Link>
              </div>
            )}
          </div>

          {/* Contact & Studio Address */}
          <div className="min-w-0">
            <h3 className="font-serif text-lg font-medium tracking-wide text-[#C5A16B]">
              Visit Our Studio
            </h3>
            <div className="mt-5 space-y-4 text-sm text-[#E5D9CD]/85">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A16B]" />
                <div className="min-w-0">
                  <p className="break-words leading-relaxed">{settings.address_line}</p>
                  {settings.google_plus_code && (
                    <p className="mt-1 text-xs text-[#C5A16B]/90">
                      Plus Code: {settings.google_plus_code}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#C5A16B]" />
                <a
                  href={formatPhoneHref(settings.contact_number)}
                  className="hover:text-[#C5A16B]"
                >
                  {settings.contact_number}
                </a>
              </div>

              {settings.email && (
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-[#C5A16B]" />
                  <a href={`mailto:${settings.email}`} className="hover:text-[#C5A16B] break-all">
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

              <div className="pt-1">
                <a
                  href={settings.google_maps_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[#C5A16B]/60 px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-[#C5A16B] hover:bg-[#C5A16B] hover:text-[#302520]"
                >
                  <span>Get Directions</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-[#E5D9CD]/15 pt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between text-xs text-[#E5D9CD]/70">
          <p>
            © {new Date().getFullYear()} {settings.business_name}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-[#C5A16B]">
              Privacy Policy
            </Link>
            <Link to="/admin/login" className="hover:text-[#C5A16B]">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
