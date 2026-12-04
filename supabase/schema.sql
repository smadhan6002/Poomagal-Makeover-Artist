-- ==============================================================================
-- POOMAGAL MAKEOVER ARTIST - SUPABASE POSTGRESQL SCHEMA, RLS & STORAGE POLICIES
-- ==============================================================================
-- Run this complete script in your Supabase Project -> SQL Editor.
-- All tables use UUID primary keys, timestamps, strict Row Level Security (RLS),
-- and admin-only management gates via public.is_admin().
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ------------------------------------------------------------------------------
-- 1. UTILITY TRIGGER FOR updated_at
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- ------------------------------------------------------------------------------
-- 2. TABLES
-- ------------------------------------------------------------------------------

-- 2.1 admin_users (manually provisioned admins tied to auth.users)
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('owner', 'admin')),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 2.2 service_categories
CREATE TABLE IF NOT EXISTS public.service_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 2.3 services
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID REFERENCES public.service_categories(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  short_description TEXT,
  description TEXT NOT NULL,
  price_label TEXT,
  duration_note TEXT,
  image_url TEXT,
  storage_path TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 2.4 gallery_images (Portfolio & Gallery photography)
CREATE TABLE IF NOT EXISTS public.gallery_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL CHECK (
    category IN (
      'Bridal',
      'Engagement',
      'Reception',
      'Party Makeup',
      'Traditional Makeup',
      'Other Makeup Looks'
    )
  ),
  image_url TEXT NOT NULL,
  storage_path TEXT,
  alt_text TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_portfolio BOOLEAN NOT NULL DEFAULT true,
  is_published BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 2.5 bookings (Appointment request workflow - never auto-confirmed)
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_reference TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  mobile_number TEXT NOT NULL,
  email TEXT,
  service_id UUID REFERENCES public.services(id) ON DELETE SET NULL,
  service_name TEXT NOT NULL,
  event_type TEXT NOT NULL,
  event_date DATE NOT NULL,
  event_location TEXT NOT NULL,
  additional_requirements TEXT,
  status TEXT NOT NULL DEFAULT 'New' CHECK (
    status IN ('New', 'Contacted', 'Confirmed', 'Completed', 'Cancelled')
  ),
  internal_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 2.6 enquiries (Contact & general consultation enquiries)
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name TEXT NOT NULL,
  phone_number TEXT NOT NULL,
  email TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'New' CHECK (
    status IN ('New', 'Reviewed', 'Replied', 'Archived')
  ),
  internal_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 2.7 testimonials (Only verified & admin-approved client reviews)
CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name TEXT NOT NULL,
  occasion TEXT,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  review_text TEXT NOT NULL,
  source_label TEXT DEFAULT 'Verified Client',
  is_approved BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT false,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 2.8 hero_banners (Configurable homepage hero banners)
CREATE TABLE IF NOT EXISTS public.hero_banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  eyebrow TEXT,
  heading TEXT NOT NULL,
  subheading TEXT,
  image_url TEXT NOT NULL,
  storage_path TEXT,
  primary_cta_label TEXT DEFAULT 'Explore Services',
  primary_cta_link TEXT DEFAULT '/services',
  secondary_cta_label TEXT DEFAULT 'View Portfolio',
  secondary_cta_link TEXT DEFAULT '/portfolio',
  is_active BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- 2.9 site_settings (Business info, branding, social, content, SEO)
CREATE TABLE IF NOT EXISTS public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key TEXT NOT NULL UNIQUE DEFAULT 'default',
  business_name TEXT NOT NULL DEFAULT 'Poomagal Makeover Artist',
  google_listing_name TEXT DEFAULT 'Poomagalmakeoverartist',
  tagline TEXT DEFAULT 'Bridal & Professional Makeup Artistry',
  announcement_text TEXT,
  announcement_link TEXT,
  contact_number TEXT NOT NULL DEFAULT '090253 23679',
  whatsapp_number TEXT,
  whatsapp_enabled BOOLEAN NOT NULL DEFAULT false,
  email TEXT,
  address_line TEXT NOT NULL DEFAULT 'Second Floor, Yamuna Enclave, Vadakovai, Thiruvengada Street, Near Central Theatre, Coimbatore, Tamil Nadu – 641002',
  google_plus_code TEXT DEFAULT '2X84+4C, Coimbatore, Tamil Nadu',
  google_maps_url TEXT NOT NULL DEFAULT 'https://maps.app.goo.gl/yYYnFoek6vGCA4TG6?g_st=aw',
  google_rating NUMERIC(2,1) DEFAULT 4.9,
  google_review_count INTEGER DEFAULT 27,
  show_google_rating BOOLEAN NOT NULL DEFAULT true,
  business_hours TEXT,
  instagram_url TEXT,
  facebook_url TEXT,
  youtube_url TEXT,
  logo_url TEXT,
  favicon_url TEXT,
  about_heading TEXT DEFAULT 'Refined Bridal & Occasion Artistry in Coimbatore',
  about_intro TEXT DEFAULT 'Poomagal Makeover Artist is a dedicated bridal and professional makeup studio nestled in Vadakovai, Coimbatore. Every look is thoughtfully tailored to honor your natural skin tone, facial structure, attire, and wedding lighting.',
  about_philosophy TEXT DEFAULT 'Rather than masking natural features, our philosophy focuses on breathable luminous complexion work, serene attention to detail, and timeless harmony between traditional South Indian bridal heritage and contemporary editorial grace.',
  about_image_url TEXT DEFAULT '/images/about-craft.jpg',
  why_choose_heading TEXT DEFAULT 'Crafted Around Skin, Light & Tradition',
  why_choose_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  booking_cta_heading TEXT DEFAULT 'Let''s Make Your Special Moments Beautiful.',
  booking_cta_subheading TEXT DEFAULT 'Share your event date and occasion details. Our studio will reach out personally to confirm availability and arrange a consultation.',
  seo_title TEXT DEFAULT 'Poomagal Makeover Artist | Bridal & Professional Makeup Artist in Coimbatore',
  seo_description TEXT DEFAULT 'Poomagal Makeover Artist in Vadakovai, Coimbatore offers bespoke bridal, engagement, reception, and professional makeup services tailored to timeless elegance.',
  seo_keywords TEXT DEFAULT 'Makeup Artist in Coimbatore, Bridal Makeup Artist in Coimbatore, Professional Makeup Artist Coimbatore, Makeup Services in Coimbatore, Poomagal Makeover Artist',
  site_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc', now())
);

-- ------------------------------------------------------------------------------
-- 3. INDEXES
-- ------------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_service_categories_published_order
  ON public.service_categories (is_published, display_order);

CREATE INDEX IF NOT EXISTS idx_services_published_order
  ON public.services (is_published, display_order);

CREATE INDEX IF NOT EXISTS idx_services_category_id
  ON public.services (category_id);

CREATE INDEX IF NOT EXISTS idx_gallery_images_published_category
  ON public.gallery_images (is_published, category, display_order);

CREATE INDEX IF NOT EXISTS idx_gallery_images_featured
  ON public.gallery_images (is_published, is_featured, display_order);

CREATE INDEX IF NOT EXISTS idx_bookings_status_date
  ON public.bookings (status, event_date DESC);

CREATE INDEX IF NOT EXISTS idx_bookings_created_at
  ON public.bookings (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_enquiries_status_created_at
  ON public.enquiries (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_testimonials_approved_published
  ON public.testimonials (is_approved, is_published, display_order);

CREATE INDEX IF NOT EXISTS idx_hero_banners_active_order
  ON public.hero_banners (is_active, display_order);

-- ------------------------------------------------------------------------------
-- 4. UPDATED_AT TRIGGERS
-- ------------------------------------------------------------------------------
DROP TRIGGER IF EXISTS set_updated_at_admin_users ON public.admin_users;
CREATE TRIGGER set_updated_at_admin_users
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_service_categories ON public.service_categories;
CREATE TRIGGER set_updated_at_service_categories
  BEFORE UPDATE ON public.service_categories
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_services ON public.services;
CREATE TRIGGER set_updated_at_services
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_gallery_images ON public.gallery_images;
CREATE TRIGGER set_updated_at_gallery_images
  BEFORE UPDATE ON public.gallery_images
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_bookings ON public.bookings;
CREATE TRIGGER set_updated_at_bookings
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_enquiries ON public.enquiries;
CREATE TRIGGER set_updated_at_enquiries
  BEFORE UPDATE ON public.enquiries
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_testimonials ON public.testimonials;
CREATE TRIGGER set_updated_at_testimonials
  BEFORE UPDATE ON public.testimonials
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_hero_banners ON public.hero_banners;
CREATE TRIGGER set_updated_at_hero_banners
  BEFORE UPDATE ON public.hero_banners
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS set_updated_at_site_settings ON public.site_settings;
CREATE TRIGGER set_updated_at_site_settings
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- ------------------------------------------------------------------------------
-- 5. ADMIN AUTHORIZATION FUNCTION
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE id = auth.uid()
      AND is_active = true
  );
$$;

-- ------------------------------------------------------------------------------
-- 6. ROW LEVEL SECURITY (RLS)
-- ------------------------------------------------------------------------------
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hero_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- admin_users policies
DROP POLICY IF EXISTS "Admins can view own record or admins list" ON public.admin_users;
CREATE POLICY "Admins can view own record or admins list"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage admin_users" ON public.admin_users;
CREATE POLICY "Admins can manage admin_users"
  ON public.admin_users FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- service_categories policies
DROP POLICY IF EXISTS "Public can view published categories" ON public.service_categories;
CREATE POLICY "Public can view published categories"
  ON public.service_categories FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage service_categories" ON public.service_categories;
CREATE POLICY "Admins can manage service_categories"
  ON public.service_categories FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- services policies
DROP POLICY IF EXISTS "Public can view published services" ON public.services;
CREATE POLICY "Public can view published services"
  ON public.services FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage services" ON public.services;
CREATE POLICY "Admins can manage services"
  ON public.services FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- gallery_images policies
DROP POLICY IF EXISTS "Public can view published gallery images" ON public.gallery_images;
CREATE POLICY "Public can view published gallery images"
  ON public.gallery_images FOR SELECT
  TO anon, authenticated
  USING (is_published = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage gallery_images" ON public.gallery_images;
CREATE POLICY "Admins can manage gallery_images"
  ON public.gallery_images FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- bookings policies (Public INSERT only; NO public SELECT/UPDATE/DELETE)
DROP POLICY IF EXISTS "Public can submit booking requests" ON public.bookings;
CREATE POLICY "Public can submit booking requests"
  ON public.bookings FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'New'
    AND internal_notes IS NULL
    AND char_length(trim(customer_name)) >= 2
    AND char_length(trim(mobile_number)) >= 8
    AND char_length(trim(booking_reference)) >= 6
  );

DROP POLICY IF EXISTS "Admins can manage bookings" ON public.bookings;
CREATE POLICY "Admins can manage bookings"
  ON public.bookings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- enquiries policies (Public INSERT only; NO public SELECT/UPDATE/DELETE)
DROP POLICY IF EXISTS "Public can submit enquiries" ON public.enquiries;
CREATE POLICY "Public can submit enquiries"
  ON public.enquiries FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'New'
    AND internal_notes IS NULL
    AND char_length(trim(customer_name)) >= 2
    AND char_length(trim(phone_number)) >= 8
    AND char_length(trim(message)) >= 5
  );

DROP POLICY IF EXISTS "Admins can manage enquiries" ON public.enquiries;
CREATE POLICY "Admins can manage enquiries"
  ON public.enquiries FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- testimonials policies
DROP POLICY IF EXISTS "Public can view approved published testimonials" ON public.testimonials;
CREATE POLICY "Public can view approved published testimonials"
  ON public.testimonials FOR SELECT
  TO anon, authenticated
  USING ((is_approved = true AND is_published = true) OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage testimonials" ON public.testimonials;
CREATE POLICY "Admins can manage testimonials"
  ON public.testimonials FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- hero_banners policies
DROP POLICY IF EXISTS "Public can view active hero banners" ON public.hero_banners;
CREATE POLICY "Public can view active hero banners"
  ON public.hero_banners FOR SELECT
  TO anon, authenticated
  USING (is_active = true OR public.is_admin());

DROP POLICY IF EXISTS "Admins can manage hero_banners" ON public.hero_banners;
CREATE POLICY "Admins can manage hero_banners"
  ON public.hero_banners FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- site_settings policies
DROP POLICY IF EXISTS "Public can read site settings" ON public.site_settings;
CREATE POLICY "Public can read site settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins can manage site_settings" ON public.site_settings;
CREATE POLICY "Admins can manage site_settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- 7. SUPABASE STORAGE BUCKETS & POLICIES
-- ------------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'site-assets',
    'site-assets',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml']
  ),
  (
    'portfolio',
    'portfolio',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'services',
    'services',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  )
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read access for studio media buckets" ON storage.objects;
CREATE POLICY "Public read access for studio media buckets"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id IN ('site-assets', 'portfolio', 'services'));

DROP POLICY IF EXISTS "Admins can upload to studio media buckets" ON storage.objects;
CREATE POLICY "Admins can upload to studio media buckets"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id IN ('site-assets', 'portfolio', 'services')
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admins can update studio media buckets" ON storage.objects;
CREATE POLICY "Admins can update studio media buckets"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id IN ('site-assets', 'portfolio', 'services')
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id IN ('site-assets', 'portfolio', 'services')
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "Admins can delete from studio media buckets" ON storage.objects;
CREATE POLICY "Admins can delete from studio media buckets"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id IN ('site-assets', 'portfolio', 'services')
    AND public.is_admin()
  );

-- ------------------------------------------------------------------------------
-- 8. INITIAL VERIFIED SEED DATA
-- ------------------------------------------------------------------------------

-- 8.1 Verified site settings (unconfirmed social/email/hours left NULL)
INSERT INTO public.site_settings (
  setting_key,
  business_name,
  google_listing_name,
  tagline,
  contact_number,
  whatsapp_enabled,
  address_line,
  google_plus_code,
  google_maps_url,
  google_rating,
  google_review_count,
  show_google_rating,
  about_heading,
  about_intro,
  about_philosophy,
  about_image_url,
  why_choose_heading,
  why_choose_items,
  booking_cta_heading,
  booking_cta_subheading
)
VALUES (
  'default',
  'Poomagal Makeover Artist',
  'Poomagalmakeoverartist',
  'Bridal & Professional Makeup Artistry',
  '090253 23679',
  false,
  'Second Floor, Yamuna Enclave, Vadakovai, Thiruvengada Street, Near Central Theatre, Coimbatore, Tamil Nadu – 641002',
  '2X84+4C, Coimbatore, Tamil Nadu',
  'https://maps.app.goo.gl/yYYnFoek6vGCA4TG6?g_st=aw',
  4.9,
  27,
  true,
  'Refined Bridal & Occasion Artistry in Coimbatore',
  'Poomagal Makeover Artist is a dedicated bridal and professional makeup studio in Vadakovai, Coimbatore. Each look is tailored thoughtfully to your skin tone, celebration attire, and ceremony lighting.',
  'With calm studio preparation and refined editorial restraint, we craft luminous complexions and cohesive hairstyling that look effortless in person and timeless in photographs.',
  '/images/about-craft.jpg',
  'Crafted Around Skin, Light & Tradition',
  '[
    {
      "title": "Tailored Shade Harmony",
      "description": "Every base, eye tone, and lip finish is customized to complement South Indian skin undertones and bridal silk palettes."
    },
    {
      "title": "Camera & Ceremony Ready",
      "description": "Techniques designed for long wedding rituals, warm stage lighting, and crisp high-definition photography."
    },
    {
      "title": "Calm Private Preparation",
      "description": "Unrushed one-on-one consultations at our Vadakovai studio in Coimbatore so every detail is planned ahead."
    },
    {
      "title": "Hygienic Pro Standards",
      "description": "Sanitized brushes, clean application protocols, and curated skin prep for comfortable all-day wear."
    }
  ]'::jsonb,
  'Let''s Make Your Special Moments Beautiful.',
  'Submit an appointment request with your event date and occasion details. Our studio will contact you personally to confirm availability.'
)
ON CONFLICT (setting_key) DO NOTHING;

-- 8.2 Default Hero Banner (editable & replaceable in Admin)
INSERT INTO public.hero_banners (
  eyebrow,
  heading,
  subheading,
  image_url,
  primary_cta_label,
  primary_cta_link,
  secondary_cta_label,
  secondary_cta_link,
  is_active,
  display_order
)
SELECT
  'Vadakovai, Coimbatore • Bridal & Professional Studio',
  'Timeless Bridal & Occasion Makeup Artistry',
  'Bespoke skin-first makeup crafted with serene precision for South Indian weddings, engagements, receptions, and milestone celebrations.',
  '/images/hero-atelier.jpg',
  'Explore Services',
  '/services',
  'View Portfolio',
  '/portfolio',
  true,
  1
WHERE NOT EXISTS (SELECT 1 FROM public.hero_banners);

-- 8.3 Suggested Service Categories (UNPUBLISHED until confirmed by client)
INSERT INTO public.service_categories (name, slug, description, display_order, is_published)
VALUES
  ('Bridal Makeup', 'bridal-makeup', 'Complete bridal look customization, draping coordination, and ceremony-ready finishing.', 1, false),
  ('Engagement Makeup', 'engagement-makeup', 'Soft luminous makeup tailored for daytime or evening engagement ceremonies.', 2, false),
  ('Reception Makeup', 'reception-makeup', 'Refined evening glamour balanced for reception stage lighting and photography.', 3, false),
  ('Party Makeup', 'party-makeup', 'Polished guest and family makeover styling for festive and milestone gatherings.', 4, false),
  ('HD Makeup', 'hd-makeup', 'High-definition seamless complexion finish built for close-up lens clarity.', 5, false),
  ('Photoshoot Makeup', 'photoshoot-makeup', 'Editorial and pre-wedding portrait makeup balanced for outdoor and studio lighting.', 6, false),
  ('Traditional Makeup', 'traditional-makeup', 'Classic heritage South Indian bridal styling paired with floral hair adornment.', 7, false)
ON CONFLICT (slug) DO NOTHING;

-- 8.4 Suggested Draft Services (UNPUBLISHED until client confirms & publishes in Admin)
INSERT INTO public.services (category_id, title, slug, short_description, description, is_featured, is_published, display_order)
SELECT
  sc.id,
  sc.name,
  sc.slug,
  sc.description,
  sc.description || ' Draft service category prepared for review and confirmation inside the Admin Dashboard before public release.',
  sc.display_order <= 3,
  false,
  sc.display_order
FROM public.service_categories sc
ON CONFLICT (slug) DO NOTHING;
