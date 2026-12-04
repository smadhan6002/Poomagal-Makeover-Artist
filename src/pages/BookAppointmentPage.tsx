import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
} from 'lucide-react';
import { PageHero } from '@/components/PageHero';
import { SeoHead } from '@/components/SeoHead';
import { useSiteData } from '@/hooks/useSiteData';
import { isSupabaseConfigured } from '@/lib/supabase';
import { formatDisplayDate, formatPhoneHref, formatWhatsAppHref } from '@/lib/utils';
import {
  bookingFormSchema,
  getTodayIsoDate,
  type BookingFormValues,
} from '@/lib/validation';
import {
  fetchPublishedServices,
  submitBookingRequest,
  type BookingSubmissionResult,
} from '@/services/publicService';
import type { ServiceItem } from '@/types/database';

const EVENT_TYPES = [
  'Wedding / Muhurtham',
  'Engagement Ceremony',
  'Wedding Reception',
  'Mehendi / Sangeet',
  'Party / Family Celebration',
  'Editorial / Pre-Wedding Photoshoot',
  'Other Special Occasion',
];

const CONSULTATION_TOPICS = [
  'Bridal Makeup Consultation',
  'Engagement Makeup Consultation',
  'Reception Makeup Consultation',
  'Traditional Makeup Consultation',
  'Party / Guest Makeup Consultation',
  'Custom Occasion Makeup Enquiry',
];

export function BookAppointmentPage() {
  const { settings } = useSiteData();
  const [searchParams] = useSearchParams();
  const preselectedService = searchParams.get('service') || '';

  const [publishedServices, setPublishedServices] = useState<ServiceItem[]>([]);
  const [confirmation, setConfirmation] = useState<BookingSubmissionResult | null>(null);
  const [submitError, setSubmitError] = useState<string>('');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingFormSchema),
    defaultValues: {
      customer_name: '',
      mobile_number: '',
      email: '',
      service_id: '',
      service_name: preselectedService || '',
      event_type: '',
      event_date: '',
      event_location: '',
      additional_requirements: '',
    },
  });

  useEffect(() => {
    void fetchPublishedServices().then((items) => {
      setPublishedServices(items);
      if (preselectedService) {
        const matched = items.find(
          (item) => item.title.toLowerCase() === preselectedService.toLowerCase()
        );
        if (matched) {
          setValue('service_id', matched.id);
          setValue('service_name', matched.title);
        } else {
          setValue('service_name', preselectedService);
        }
      }
    });
  }, [preselectedService, setValue]);

  const selectedServiceName = watch('service_name');

  const handleServiceSelect = (value: string) => {
    const matched = publishedServices.find((item) => item.title === value);
    setValue('service_name', value, { shouldValidate: true });
    setValue('service_id', matched ? matched.id : '');
  };

  const onSubmit = async (values: BookingFormValues) => {
    setSubmitError('');

    if (!isSupabaseConfigured) {
      setSubmitError(
        'Online booking database storage is awaiting Supabase backend configuration. Please call our studio directly to confirm date availability.'
      );
      return;
    }

    try {
      const result = await submitBookingRequest(values);
      setConfirmation(result);
      reset();
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your appointment request right now. Please call our studio directly.'
      );
    }
  };

  return (
    <>
      <SeoHead
        title={`Book Makeup Appointment | ${settings.business_name} — Coimbatore`}
        description="Submit a bridal or occasion makeup appointment request with Poomagal Makeover Artist in Vadakovai, Coimbatore."
        canonicalPath="/book"
      />

      <PageHero
        eyebrow="Appointment Request"
        title="Book Your Makeup Session"
        subtitle="Submit your celebration details below. Our studio reviews every request personally and contacts you to confirm date availability."
      />

      <section className="py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Main Booking Form or Confirmation */}
            <div className="min-w-0 lg:col-span-8">
              {confirmation ? (
                <div
                  role="status"
                  className="luxury-card rounded-2xl p-8 sm:p-10 space-y-6 animate-fade-up"
                >
                  <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>

                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B98278]">
                      Booking Request Submitted
                    </p>
                    <h2 className="mt-2 font-serif text-3xl font-medium text-[#302520] sm:text-4xl">
                      Thank You — Request Recorded
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E5D9CD] bg-[#F8F5F0] p-6 sm:grid-cols-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[#302520]/60">
                        Booking Reference
                      </p>
                      <p className="mt-1 font-mono text-base font-semibold text-[#302520]">
                        {confirmation.bookingReference}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[#302520]/60">
                        Request Status
                      </p>
                      <p className="mt-1 inline-flex items-center rounded-full bg-[#EBD9D7] px-3 py-0.5 text-xs font-semibold text-[#302520]">
                        {confirmation.status} (Pending Studio Confirmation)
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[#302520]/60">
                        Event Date
                      </p>
                      <p className="mt-1 text-sm font-medium text-[#302520]">
                        {formatDisplayDate(confirmation.eventDate)}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#C5A16B]/45 bg-white p-5 text-sm leading-relaxed text-[#302520]/85">
                    <p className="font-medium text-[#302520]">What Happens Next?</p>
                    <p className="mt-1.5">
                      Please note that submitting this form creates an appointment request—it is not
                      an automatically confirmed slot. {settings.business_name} will review your
                      preferred date ({formatDisplayDate(confirmation.eventDate)}) for{' '}
                      <strong>{confirmation.serviceName}</strong> and contact you directly on your
                      mobile number to confirm availability and next steps.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <button
                      type="button"
                      onClick={() => setConfirmation(null)}
                      className="rounded-full bg-[#302520] px-7 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#F8F5F0] hover:bg-[#B98278]"
                    >
                      Submit Another Request
                    </button>
                    <Link
                      to="/"
                      className="rounded-full border border-[#C5A16B] px-7 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#302520] hover:bg-[#EBD9D7]/35"
                    >
                      Return Home
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="luxury-card rounded-2xl p-6 sm:p-10">
                  <div className="border-b border-[#E5D9CD] pb-6">
                    <h2 className="font-serif text-3xl font-medium text-[#302520]">
                      Appointment Request Form
                    </h2>
                    <p className="mt-2 text-sm text-[#302520]/75">
                      All requests are personally reviewed by our studio team before final slot
                      confirmation.
                    </p>
                  </div>

                  {!isSupabaseConfigured && (
                    <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#C5A16B]/50 bg-[#F8F5F0] p-4 text-xs leading-relaxed text-[#302520]">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A16B]" />
                      <div>
                        <p className="font-medium">Database connection pending configuration</p>
                        <p className="mt-1 text-[#302520]/75">
                          Connect Supabase credentials in your environment variables to enable
                          online booking persistence. For immediate assistance, please call{' '}
                          <a
                            href={formatPhoneHref(settings.contact_number)}
                            className="font-semibold underline"
                          >
                            {settings.contact_number}
                          </a>
                          .
                        </p>
                      </div>
                    </div>
                  )}

                  {submitError && (
                    <div
                      role="alert"
                      className="mt-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-950"
                    >
                      <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
                      <div>
                        <p className="font-medium">Booking Request Not Saved</p>
                        <p className="mt-1 text-xs leading-relaxed text-rose-900">
                          {submitError}
                        </p>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-7 space-y-6">
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="booking-name"
                          className="block text-xs font-medium uppercase tracking-[0.14em] text-[#302520]"
                        >
                          1. Customer Name <span className="text-[#B98278]">*</span>
                        </label>
                        <input
                          id="booking-name"
                          type="text"
                          placeholder="Full name"
                          {...register('customer_name')}
                          className="mt-2 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-4 py-3 text-sm text-[#302520] placeholder:text-[#302520]/40 focus:border-[#C5A16B] focus:bg-white focus:outline-none"
                        />
                        {errors.customer_name && (
                          <p className="mt-1.5 text-xs text-rose-700">
                            {errors.customer_name.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="booking-mobile"
                          className="block text-xs font-medium uppercase tracking-[0.14em] text-[#302520]"
                        >
                          2. Mobile Number <span className="text-[#B98278]">*</span>
                        </label>
                        <input
                          id="booking-mobile"
                          type="tel"
                          placeholder="e.g., 98765 43210"
                          {...register('mobile_number')}
                          className="mt-2 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-4 py-3 text-sm text-[#302520] placeholder:text-[#302520]/40 focus:border-[#C5A16B] focus:bg-white focus:outline-none"
                        />
                        {errors.mobile_number && (
                          <p className="mt-1.5 text-xs text-rose-700">
                            {errors.mobile_number.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="booking-email"
                          className="block text-xs font-medium uppercase tracking-[0.14em] text-[#302520]"
                        >
                          3. Email Address <span className="text-[#302520]/45">(Optional)</span>
                        </label>
                        <input
                          id="booking-email"
                          type="email"
                          placeholder="you@example.com"
                          {...register('email')}
                          className="mt-2 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-4 py-3 text-sm text-[#302520] placeholder:text-[#302520]/40 focus:border-[#C5A16B] focus:bg-white focus:outline-none"
                        />
                        {errors.email && (
                          <p className="mt-1.5 text-xs text-rose-700">{errors.email.message}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="booking-service"
                          className="block text-xs font-medium uppercase tracking-[0.14em] text-[#302520]"
                        >
                          4. Makeup Service <span className="text-[#B98278]">*</span>
                        </label>
                        <select
                          id="booking-service"
                          value={selectedServiceName}
                          onChange={(e) => handleServiceSelect(e.target.value)}
                          className="mt-2 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-4 py-3 text-sm text-[#302520] focus:border-[#C5A16B] focus:bg-white focus:outline-none"
                        >
                          <option value="">Select a makeup service or consultation</option>
                          {publishedServices.length > 0
                            ? publishedServices.map((service) => (
                                <option key={service.id} value={service.title}>
                                  {service.title}
                                  {service.price_label ? ` (${service.price_label})` : ''}
                                </option>
                              ))
                            : CONSULTATION_TOPICS.map((topic) => (
                                <option key={topic} value={topic}>
                                  {topic}
                                </option>
                              ))}
                        </select>
                        {errors.service_name && (
                          <p className="mt-1.5 text-xs text-rose-700">
                            {errors.service_name.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="booking-event-type"
                          className="block text-xs font-medium uppercase tracking-[0.14em] text-[#302520]"
                        >
                          5. Event Type <span className="text-[#B98278]">*</span>
                        </label>
                        <select
                          id="booking-event-type"
                          {...register('event_type')}
                          className="mt-2 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-4 py-3 text-sm text-[#302520] focus:border-[#C5A16B] focus:bg-white focus:outline-none"
                        >
                          <option value="">Select event type</option>
                          {EVENT_TYPES.map((evt) => (
                            <option key={evt} value={evt}>
                              {evt}
                            </option>
                          ))}
                        </select>
                        {errors.event_type && (
                          <p className="mt-1.5 text-xs text-rose-700">
                            {errors.event_type.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="booking-event-date"
                          className="block text-xs font-medium uppercase tracking-[0.14em] text-[#302520]"
                        >
                          6. Event Date <span className="text-[#B98278]">*</span>
                        </label>
                        <input
                          id="booking-event-date"
                          type="date"
                          min={getTodayIsoDate()}
                          {...register('event_date')}
                          className="mt-2 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-4 py-3 text-sm text-[#302520] focus:border-[#C5A16B] focus:bg-white focus:outline-none"
                        />
                        {errors.event_date && (
                          <p className="mt-1.5 text-xs text-rose-700">
                            {errors.event_date.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="booking-location"
                        className="block text-xs font-medium uppercase tracking-[0.14em] text-[#302520]"
                      >
                        7. Event Location / Venue <span className="text-[#B98278]">*</span>
                      </label>
                      <input
                        id="booking-location"
                        type="text"
                        placeholder="e.g., Studio in Vadakovai or Venue / Hall name in Coimbatore"
                        {...register('event_location')}
                        className="mt-2 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-4 py-3 text-sm text-[#302520] placeholder:text-[#302520]/40 focus:border-[#C5A16B] focus:bg-white focus:outline-none"
                      />
                      {errors.event_location && (
                        <p className="mt-1.5 text-xs text-rose-700">
                          {errors.event_location.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="booking-notes"
                        className="block text-xs font-medium uppercase tracking-[0.14em] text-[#302520]"
                      >
                        8. Additional Requirements{' '}
                        <span className="text-[#302520]/45">(Optional)</span>
                      </label>
                      <textarea
                        id="booking-notes"
                        rows={4}
                        placeholder="Share preferred timing (morning muhurtham / evening), saree draping notes, or additional family members..."
                        {...register('additional_requirements')}
                        className="mt-2 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-4 py-3 text-sm text-[#302520] placeholder:text-[#302520]/40 focus:border-[#C5A16B] focus:bg-white focus:outline-none"
                      />
                      {errors.additional_requirements && (
                        <p className="mt-1.5 text-xs text-rose-700">
                          {errors.additional_requirements.message}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#302520] px-8 py-4 text-xs font-medium uppercase tracking-[0.18em] text-[#F8F5F0] hover:bg-[#B98278] disabled:cursor-not-allowed disabled:opacity-65"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Submitting Request...</span>
                        </>
                      ) : (
                        <>
                          <Calendar className="h-4 w-4" />
                          <span>Submit Appointment Request</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="min-w-0 lg:col-span-4 space-y-6">
              <div className="luxury-card rounded-2xl p-6 sm:p-7 space-y-5">
                <div className="flex items-center gap-2 text-[#B98278]">
                  <Sparkles className="h-4 w-4" />
                  <span className="text-[11px] font-medium uppercase tracking-[0.2em]">
                    Booking Process
                  </span>
                </div>
                <h3 className="font-serif text-2xl font-medium text-[#302520]">
                  Personal Availability Review
                </h3>
                <ol className="space-y-3 text-sm leading-relaxed text-[#302520]/80 list-decimal pl-4">
                  <li>Submit your preferred event date, venue, and occasion requirements.</li>
                  <li>
                    You receive a booking reference number while your request enters studio review.
                  </li>
                  <li>
                    {settings.business_name} contacts you directly to confirm schedule availability
                    and consultation details.
                  </li>
                </ol>
              </div>

              <div className="luxury-card rounded-2xl p-6 sm:p-7 space-y-4">
                <h3 className="font-serif text-2xl font-medium text-[#302520]">
                  Speak With the Studio
                </h3>
                <p className="text-sm leading-relaxed text-[#302520]/75">
                  Prefer to enquire by telephone? Call our Vadakovai studio directly.
                </p>
                <a
                  href={formatPhoneHref(settings.contact_number)}
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-[#C5A16B] bg-[#F8F5F0] px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#302520] hover:bg-[#302520] hover:text-[#F8F5F0]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>{settings.contact_number}</span>
                </a>

                {settings.whatsapp_enabled && settings.whatsapp_number && (
                  <a
                    href={formatWhatsAppHref(
                      settings.whatsapp_number,
                      `Hello ${settings.business_name}, I would like to enquire about booking a makeup appointment.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-emerald-700/30 bg-emerald-50 px-5 py-3 text-xs font-medium uppercase tracking-[0.16em] text-emerald-900 hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp Enquiry</span>
                  </a>
                )}

                <div className="border-t border-[#E5D9CD]/70 pt-4 flex items-start gap-2.5 text-xs leading-relaxed text-[#302520]/75">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C5A16B]" />
                  <span>{settings.address_line}</span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
