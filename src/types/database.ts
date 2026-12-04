export type GalleryCategory =
  | 'Bridal'
  | 'Engagement'
  | 'Reception'
  | 'Party Makeup'
  | 'Traditional Makeup'
  | 'Other Makeup Looks';

export type BookingStatus =
  | 'New'
  | 'Contacted'
  | 'Confirmed'
  | 'Completed'
  | 'Cancelled';

export type EnquiryStatus = 'New' | 'Reviewed' | 'Replied' | 'Archived';

export interface WhyChooseItem {
  title: string;
  description: string;
}

export interface AdminUser {
  id: string;
  email: string;
  full_name: string | null;
  role: 'owner' | 'admin';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ServiceItem {
  id: string;
  category_id: string | null;
  title: string;
  slug: string;
  short_description: string | null;
  description: string;
  price_label: string | null;
  duration_note: string | null;
  image_url: string | null;
  storage_path: string | null;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
  category?: ServiceCategory | null;
}

export interface GalleryImage {
  id: string;
  title: string;
  description: string | null;
  category: GalleryCategory;
  image_url: string;
  storage_path: string | null;
  alt_text: string | null;
  is_featured: boolean;
  is_portfolio: boolean;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
  is_demo?: boolean;
}

export interface BookingRecord {
  id: string;
  booking_reference: string;
  customer_name: string;
  mobile_number: string;
  email: string | null;
  service_id: string | null;
  service_name: string;
  event_type: string;
  event_date: string;
  event_location: string;
  additional_requirements: string | null;
  status: BookingStatus;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface EnquiryRecord {
  id: string;
  customer_name: string;
  phone_number: string;
  email: string | null;
  message: string;
  status: EnquiryStatus;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface TestimonialRecord {
  id: string;
  client_name: string;
  occasion: string | null;
  rating: number;
  review_text: string;
  source_label: string | null;
  is_approved: boolean;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface HeroBanner {
  id: string;
  eyebrow: string | null;
  heading: string;
  subheading: string | null;
  image_url: string;
  storage_path: string | null;
  primary_cta_label: string | null;
  primary_cta_link: string | null;
  secondary_cta_label: string | null;
  secondary_cta_link: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface SiteSettings {
  id: string;
  setting_key: string;
  business_name: string;
  google_listing_name: string | null;
  tagline: string | null;
  announcement_text: string | null;
  announcement_link: string | null;
  contact_number: string;
  whatsapp_number: string | null;
  whatsapp_enabled: boolean;
  email: string | null;
  address_line: string;
  google_plus_code: string | null;
  google_maps_url: string;
  google_rating: number | null;
  google_review_count: number | null;
  show_google_rating: boolean;
  business_hours: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  youtube_url: string | null;
  logo_url: string | null;
  favicon_url: string | null;
  about_heading: string | null;
  about_intro: string | null;
  about_philosophy: string | null;
  about_image_url: string | null;
  why_choose_heading: string | null;
  why_choose_items: WhyChooseItem[];
  booking_cta_heading: string | null;
  booking_cta_subheading: string | null;
  seo_title: string | null;
  seo_description: string | null;
  seo_keywords: string | null;
  site_url: string | null;
  created_at: string;
  updated_at: string;
}
