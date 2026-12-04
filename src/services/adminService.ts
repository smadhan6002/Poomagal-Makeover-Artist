import { requireSupabase } from '@/lib/supabase';
import { deleteStudioImage, type StorageBucket } from '@/services/storageService';
import type {
  AdminUser,
  BookingRecord,
  BookingStatus,
  EnquiryRecord,
  EnquiryStatus,
  GalleryImage,
  HeroBanner,
  ServiceCategory,
  ServiceItem,
  SiteSettings,
  TestimonialRecord,
} from '@/types/database';

export interface DashboardStats {
  totalBookings: number;
  newBookings: number;
  confirmedBookings: number;
  totalEnquiries: number;
  newEnquiries: number;
  totalServices: number;
  publishedServices: number;
  totalGalleryImages: number;
  publishedGalleryImages: number;
  approvedTestimonials: number;
}

export async function verifyAdminSession(): Promise<AdminUser | null> {
  const client = requireSupabase();
  const { data: authData, error: authError } = await client.auth.getUser();
  if (authError || !authData.user) {
    return null;
  }

  const { data: adminRow, error: adminError } = await client
    .from('admin_users')
    .select('*')
    .eq('id', authData.user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (adminError || !adminRow) {
    return null;
  }

  return adminRow as AdminUser;
}

export async function signInAdmin(email: string, password: string): Promise<AdminUser> {
  const client = requireSupabase();
  const { data, error } = await client.auth.signInWithPassword({ email, password });

  if (error || !data.user) {
    throw new Error(error?.message || 'Invalid email or password.');
  }

  const { data: adminRow, error: adminError } = await client
    .from('admin_users')
    .select('*')
    .eq('id', data.user.id)
    .eq('is_active', true)
    .maybeSingle();

  if (adminError || !adminRow) {
    await client.auth.signOut();
    throw new Error(
      'This account is not authorized as an active studio administrator in admin_users.'
    );
  }

  return adminRow as AdminUser;
}

export async function signOutAdmin(): Promise<void> {
  const client = requireSupabase();
  await client.auth.signOut();
}

export async function fetchDashboardOverview(): Promise<{
  stats: DashboardStats;
  recentBookings: BookingRecord[];
  recentEnquiries: EnquiryRecord[];
}> {
  const client = requireSupabase();
  const [bookingsRes, enquiriesRes, servicesRes, galleryRes, testimonialsRes] = await Promise.all([
    client.from('bookings').select('*').order('created_at', { ascending: false }),
    client.from('enquiries').select('*').order('created_at', { ascending: false }),
    client.from('services').select('id, is_published'),
    client.from('gallery_images').select('id, is_published'),
    client.from('testimonials').select('id, is_approved, is_published'),
  ]);

  const bookings = (bookingsRes.data || []) as BookingRecord[];
  const enquiries = (enquiriesRes.data || []) as EnquiryRecord[];
  const services = servicesRes.data || [];
  const gallery = galleryRes.data || [];
  const testimonials = testimonialsRes.data || [];

  return {
    stats: {
      totalBookings: bookings.length,
      newBookings: bookings.filter((b) => b.status === 'New').length,
      confirmedBookings: bookings.filter((b) => b.status === 'Confirmed').length,
      totalEnquiries: enquiries.length,
      newEnquiries: enquiries.filter((e) => e.status === 'New').length,
      totalServices: services.length,
      publishedServices: services.filter((s) => s.is_published).length,
      totalGalleryImages: gallery.length,
      publishedGalleryImages: gallery.filter((g) => g.is_published).length,
      approvedTestimonials: testimonials.filter((t) => t.is_approved && t.is_published).length,
    },
    recentBookings: bookings.slice(0, 5),
    recentEnquiries: enquiries.slice(0, 5),
  };
}

// --- Service Categories ---
export async function adminFetchCategories(): Promise<ServiceCategory[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('service_categories')
    .select('*')
    .order('display_order', { ascending: true });
  if (error) throw new Error(error.message);
  return (data || []) as ServiceCategory[];
}

export async function adminSaveCategory(
  payload: Partial<ServiceCategory> & { name: string; slug: string }
): Promise<ServiceCategory> {
  const client = requireSupabase();
  if (payload.id) {
    const { data, error } = await client
      .from('service_categories')
      .update({
        name: payload.name,
        slug: payload.slug,
        description: payload.description || null,
        display_order: payload.display_order ?? 0,
        is_published: Boolean(payload.is_published),
      })
      .eq('id', payload.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ServiceCategory;
  }

  const { data, error } = await client
    .from('service_categories')
    .insert({
      name: payload.name,
      slug: payload.slug,
      description: payload.description || null,
      display_order: payload.display_order ?? 0,
      is_published: Boolean(payload.is_published),
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as ServiceCategory;
}

export async function adminDeleteCategory(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('service_categories').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// --- Services ---
export async function adminFetchServices(): Promise<ServiceItem[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('services')
    .select('*, category:service_categories(*)')
    .order('display_order', { ascending: true });
  if (error) throw new Error(error.message);
  return (data || []) as ServiceItem[];
}

export async function adminSaveService(
  payload: Partial<ServiceItem> & { title: string; slug: string; description: string }
): Promise<ServiceItem> {
  const client = requireSupabase();
  const record = {
    category_id: payload.category_id || null,
    title: payload.title,
    slug: payload.slug,
    short_description: payload.short_description || null,
    description: payload.description,
    price_label: payload.price_label || null,
    duration_note: payload.duration_note || null,
    image_url: payload.image_url || null,
    storage_path: payload.storage_path || null,
    is_featured: Boolean(payload.is_featured),
    is_published: Boolean(payload.is_published),
    display_order: payload.display_order ?? 0,
  };

  if (payload.id) {
    const { data, error } = await client
      .from('services')
      .update(record)
      .eq('id', payload.id)
      .select('*, category:service_categories(*)')
      .single();
    if (error) throw new Error(error.message);
    return data as ServiceItem;
  }

  const { data, error } = await client
    .from('services')
    .insert(record)
    .select('*, category:service_categories(*)')
    .single();
  if (error) throw new Error(error.message);
  return data as ServiceItem;
}

export async function adminDeleteService(item: ServiceItem): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('services').delete().eq('id', item.id);
  if (error) throw new Error(error.message);
  if (item.storage_path) {
    await deleteStudioImage('services', item.storage_path).catch(() => undefined);
  }
}

// --- Gallery & Portfolio ---
export async function adminFetchGallery(): Promise<GalleryImage[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('gallery_images')
    .select('*')
    .order('display_order', { ascending: true });
  if (error) throw new Error(error.message);
  return (data || []) as GalleryImage[];
}

export async function adminSaveGalleryImage(
  payload: Partial<GalleryImage> & {
    title: string;
    category: GalleryImage['category'];
    image_url: string;
  }
): Promise<GalleryImage> {
  const client = requireSupabase();
  const record = {
    title: payload.title,
    description: payload.description || null,
    category: payload.category,
    image_url: payload.image_url,
    storage_path: payload.storage_path || null,
    alt_text: payload.alt_text || payload.title,
    is_featured: Boolean(payload.is_featured),
    is_portfolio: payload.is_portfolio ?? true,
    is_published: Boolean(payload.is_published),
    display_order: payload.display_order ?? 0,
  };

  if (payload.id) {
    const { data, error } = await client
      .from('gallery_images')
      .update(record)
      .eq('id', payload.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as GalleryImage;
  }

  const { data, error } = await client
    .from('gallery_images')
    .insert(record)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as GalleryImage;
}

export async function adminDeleteGalleryImage(item: GalleryImage): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('gallery_images').delete().eq('id', item.id);
  if (error) throw new Error(error.message);
  if (item.storage_path) {
    await deleteStudioImage('portfolio', item.storage_path).catch(() => undefined);
  }
}

// --- Bookings ---
export async function adminFetchBookings(): Promise<BookingRecord[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data || []) as BookingRecord[];
}

export async function adminUpdateBooking(
  id: string,
  updates: { status?: BookingStatus; internal_notes?: string | null }
): Promise<BookingRecord> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('bookings')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as BookingRecord;
}

export async function adminDeleteBooking(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('bookings').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// --- Enquiries ---
export async function adminFetchEnquiries(): Promise<EnquiryRecord[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('enquiries')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw new Error(error.message);
  return (data || []) as EnquiryRecord[];
}

export async function adminUpdateEnquiry(
  id: string,
  updates: { status?: EnquiryStatus; internal_notes?: string | null }
): Promise<EnquiryRecord> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('enquiries')
    .update(updates)
    .eq('id', id)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as EnquiryRecord;
}

export async function adminDeleteEnquiry(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('enquiries').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// --- Testimonials ---
export async function adminFetchTestimonials(): Promise<TestimonialRecord[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('testimonials')
    .select('*')
    .order('display_order', { ascending: true });
  if (error) throw new Error(error.message);
  return (data || []) as TestimonialRecord[];
}

export async function adminSaveTestimonial(
  payload: Partial<TestimonialRecord> & { client_name: string; review_text: string }
): Promise<TestimonialRecord> {
  const client = requireSupabase();
  const record = {
    client_name: payload.client_name,
    occasion: payload.occasion || null,
    rating: payload.rating ?? 5,
    review_text: payload.review_text,
    source_label: payload.source_label || 'Verified Client',
    is_approved: Boolean(payload.is_approved),
    is_published: Boolean(payload.is_published),
    display_order: payload.display_order ?? 0,
  };

  if (payload.id) {
    const { data, error } = await client
      .from('testimonials')
      .update(record)
      .eq('id', payload.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as TestimonialRecord;
  }

  const { data, error } = await client
    .from('testimonials')
    .insert(record)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as TestimonialRecord;
}

export async function adminDeleteTestimonial(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('testimonials').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

// --- Hero Banners ---
export async function adminFetchHeroBanners(): Promise<HeroBanner[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('hero_banners')
    .select('*')
    .order('display_order', { ascending: true });
  if (error) throw new Error(error.message);
  return (data || []) as HeroBanner[];
}

export async function adminSaveHeroBanner(
  payload: Partial<HeroBanner> & { heading: string; image_url: string }
): Promise<HeroBanner> {
  const client = requireSupabase();
  const record = {
    eyebrow: payload.eyebrow || null,
    heading: payload.heading,
    subheading: payload.subheading || null,
    image_url: payload.image_url,
    storage_path: payload.storage_path || null,
    primary_cta_label: payload.primary_cta_label || 'Explore Services',
    primary_cta_link: payload.primary_cta_link || '/services',
    secondary_cta_label: payload.secondary_cta_label || 'View Portfolio',
    secondary_cta_link: payload.secondary_cta_link || '/portfolio',
    is_active: payload.is_active ?? true,
    display_order: payload.display_order ?? 0,
  };

  if (payload.id) {
    const { data, error } = await client
      .from('hero_banners')
      .update(record)
      .eq('id', payload.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as HeroBanner;
  }

  const { data, error } = await client
    .from('hero_banners')
    .insert(record)
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as HeroBanner;
}

export async function adminDeleteHeroBanner(
  banner: HeroBanner,
  bucket: StorageBucket = 'site-assets'
): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from('hero_banners').delete().eq('id', banner.id);
  if (error) throw new Error(error.message);
  if (banner.storage_path) {
    await deleteStudioImage(bucket, banner.storage_path).catch(() => undefined);
  }
}

// --- Site Settings ---
export async function adminFetchSiteSettings(): Promise<SiteSettings | null> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('site_settings')
    .select('*')
    .eq('setting_key', 'default')
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as SiteSettings | null;
}

export async function adminSaveSiteSettings(
  updates: Partial<SiteSettings>
): Promise<SiteSettings> {
  const client = requireSupabase();
  const cleanUpdates = { ...updates, setting_key: 'default' };
  delete (cleanUpdates as { id?: string }).id;
  delete (cleanUpdates as { created_at?: string }).created_at;
  delete (cleanUpdates as { updated_at?: string }).updated_at;

  const { data, error } = await client
    .from('site_settings')
    .upsert(cleanUpdates, { onConflict: 'setting_key' })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return data as SiteSettings;
}
