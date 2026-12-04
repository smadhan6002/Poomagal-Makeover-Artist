import {
  DEFAULT_HERO_BANNER,
  DEFAULT_SITE_SETTINGS,
  DEMO_PORTFOLIO_PLACEHOLDERS,
} from '@/config/business';
import { isSupabaseConfigured, requireSupabase, supabase } from '@/lib/supabase';
import { generateBookingReference } from '@/lib/utils';
import type { BookingFormValues, ContactFormValues } from '@/lib/validation';
import type {
  GalleryImage,
  HeroBanner,
  ServiceCategory,
  ServiceItem,
  SiteSettings,
  TestimonialRecord,
} from '@/types/database';

export interface GalleryFetchResult {
  images: GalleryImage[];
  isDemoFallback: boolean;
}

export interface BookingSubmissionResult {
  bookingReference: string;
  status: 'New';
  serviceName: string;
  eventDate: string;
  submittedAt: string;
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured || !supabase) {
    return DEFAULT_SITE_SETTINGS;
  }

  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('setting_key', 'default')
    .maybeSingle();

  if (error || !data) {
    return DEFAULT_SITE_SETTINGS;
  }

  return {
    ...DEFAULT_SITE_SETTINGS,
    ...data,
    why_choose_items: Array.isArray(data.why_choose_items)
      ? data.why_choose_items
      : DEFAULT_SITE_SETTINGS.why_choose_items,
  } as SiteSettings;
}

export async function fetchActiveHeroBanners(): Promise<HeroBanner[]> {
  if (!isSupabaseConfigured || !supabase) {
    return [DEFAULT_HERO_BANNER];
  }

  const { data, error } = await supabase
    .from('hero_banners')
    .select('*')
    .eq('is_active', true)
    .order('display_order', { ascending: true });

  if (error || !data || data.length === 0) {
    return [DEFAULT_HERO_BANNER];
  }

  return data as HeroBanner[];
}

export async function fetchPublishedCategories(): Promise<ServiceCategory[]> {
  if (!isSupabaseConfigured || !supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from('service_categories')
    .select('*')
    .eq('is_published', true)
    .order('display_order', { ascending: true });

  if (error || !data) {
    return [];
  }

  return data as ServiceCategory[];
}

export async function fetchPublishedServices(): Promise<ServiceItem[]> {
  if (!isSupabaseConfigured || !supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from('services')
    .select('*, category:service_categories(*)')
    .eq('is_published', true)
    .order('display_order', { ascending: true });

  if (error || !data) {
    return [];
  }

  return data as ServiceItem[];
}

export async function fetchPublishedGallery(options?: {
  portfolioOnly?: boolean;
}): Promise<GalleryFetchResult> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      images: DEMO_PORTFOLIO_PLACEHOLDERS,
      isDemoFallback: true,
    };
  }

  let query = supabase
    .from('gallery_images')
    .select('*')
    .eq('is_published', true)
    .order('display_order', { ascending: true });

  if (options?.portfolioOnly) {
    query = query.eq('is_portfolio', true);
  }

  const { data, error } = await query;

  if (error || !data || data.length === 0) {
    return {
      images: DEMO_PORTFOLIO_PLACEHOLDERS,
      isDemoFallback: true,
    };
  }

  return {
    images: data as GalleryImage[],
    isDemoFallback: false,
  };
}

export async function fetchApprovedTestimonials(): Promise<TestimonialRecord[]> {
  if (!isSupabaseConfigured || !supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('is_approved', true)
    .eq('is_published', true)
    .order('display_order', { ascending: true });

  if (error || !data) {
    return [];
  }

  return data as TestimonialRecord[];
}

export async function submitBookingRequest(
  values: BookingFormValues
): Promise<BookingSubmissionResult> {
  const client = requireSupabase();
  const bookingReference = generateBookingReference();

  const payload = {
    booking_reference: bookingReference,
    customer_name: values.customer_name.trim(),
    mobile_number: values.mobile_number.trim(),
    email: values.email?.trim() ? values.email.trim() : null,
    service_id: values.service_id?.trim() ? values.service_id.trim() : null,
    service_name: values.service_name.trim(),
    event_type: values.event_type.trim(),
    event_date: values.event_date,
    event_location: values.event_location.trim(),
    additional_requirements: values.additional_requirements?.trim()
      ? values.additional_requirements.trim()
      : null,
    status: 'New' as const,
    internal_notes: null,
  };

  // No .select() here because public visitors do not have SELECT permission on bookings.
  const { error } = await client.from('bookings').insert(payload);

  if (error) {
    throw new Error(error.message || 'Unable to submit booking request right now.');
  }

  return {
    bookingReference,
    status: 'New',
    serviceName: payload.service_name,
    eventDate: payload.event_date,
    submittedAt: new Date().toISOString(),
  };
}

export async function submitContactEnquiry(values: ContactFormValues): Promise<void> {
  const client = requireSupabase();

  const payload = {
    customer_name: values.customer_name.trim(),
    phone_number: values.phone_number.trim(),
    email: values.email?.trim() ? values.email.trim() : null,
    message: values.message.trim(),
    status: 'New' as const,
    internal_notes: null,
  };

  // No .select() here because public visitors do not have SELECT permission on enquiries.
  const { error } = await client.from('enquiries').insert(payload);

  if (error) {
    throw new Error(error.message || 'Unable to send your enquiry right now.');
  }
}
