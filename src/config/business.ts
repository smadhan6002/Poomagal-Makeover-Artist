import type { GalleryCategory, GalleryImage, HeroBanner, SiteSettings } from '@/types/database';

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Bridal',
  'Engagement',
  'Reception',
  'Party Makeup',
  'Traditional Makeup',
  'Other Makeup Looks',
];

export const SUGGESTED_SERVICE_NAMES = [
  'Bridal Makeup',
  'Engagement Makeup',
  'Reception Makeup',
  'Party Makeup',
  'HD Makeup',
  'Photoshoot Makeup',
  'Traditional Makeup',
] as const;

export const VERIFIED_BUSINESS_INFO = {
  businessName: 'Poomagal Makeover Artist',
  googleListingName: 'Poomagalmakeoverartist',
  businessCategory: 'Make-up Artist',
  contactNumber: '090253 23679',
  telHref: 'tel:+919025323679',
  addressLine:
    'Second Floor, Yamuna Enclave, Vadakovai, Thiruvengada Street, Near Central Theatre, Coimbatore, Tamil Nadu – 641002',
  googlePlusCode: '2X84+4C, Coimbatore, Tamil Nadu',
  googleMapsUrl: 'https://maps.app.goo.gl/yYYnFoek6vGCA4TG6?g_st=aw',
  googleMapsEmbedUrl:
    'https://www.google.com/maps?q=Poomagal+Makeover+Artist,+Yamuna+Enclave,+Vadakovai,+Coimbatore,+Tamil+Nadu+641002&output=embed',
  googleRating: 4.9,
  googleReviewCount: 27,
} as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 'default',
  setting_key: 'default',
  business_name: VERIFIED_BUSINESS_INFO.businessName,
  google_listing_name: VERIFIED_BUSINESS_INFO.googleListingName,
  tagline: 'Bridal & Professional Makeup Artistry',
  announcement_text: null,
  announcement_link: null,
  contact_number: VERIFIED_BUSINESS_INFO.contactNumber,
  whatsapp_number: null,
  whatsapp_enabled: false,
  email: null,
  address_line: VERIFIED_BUSINESS_INFO.addressLine,
  google_plus_code: VERIFIED_BUSINESS_INFO.googlePlusCode,
  google_maps_url: VERIFIED_BUSINESS_INFO.googleMapsUrl,
  google_rating: VERIFIED_BUSINESS_INFO.googleRating,
  google_review_count: VERIFIED_BUSINESS_INFO.googleReviewCount,
  show_google_rating: true,
  business_hours: null,
  instagram_url: null,
  facebook_url: null,
  youtube_url: null,
  logo_url: null,
  favicon_url: null,
  about_heading: 'Refined Bridal & Occasion Artistry in Coimbatore',
  about_intro:
    'Poomagal Makeover Artist is a dedicated bridal and professional makeup studio in Vadakovai, Coimbatore. Each look is tailored thoughtfully to your skin tone, celebration attire, and ceremony lighting.',
  about_philosophy:
    'With calm studio preparation and refined editorial restraint, we craft luminous complexions and cohesive hairstyling that look effortless in person and timeless in photographs.',
  about_image_url: '/images/about-craft.jpg',
  why_choose_heading: 'Crafted Around Skin, Light & Tradition',
  why_choose_items: [
    {
      title: 'Tailored Shade Harmony',
      description:
        'Every base, eye tone, and lip finish is customized to complement South Indian skin undertones and bridal silk palettes.',
    },
    {
      title: 'Camera & Ceremony Ready',
      description:
        'Techniques designed for long wedding rituals, warm stage lighting, and crisp high-definition photography.',
    },
    {
      title: 'Calm Private Preparation',
      description:
        'Unrushed one-on-one consultations at our Vadakovai studio in Coimbatore so every detail is planned ahead.',
    },
    {
      title: 'Hygienic Pro Standards',
      description:
        'Sanitized brushes, clean application protocols, and curated skin prep for comfortable all-day wear.',
    },
  ],
  booking_cta_heading: "Let's Make Your Special Moments Beautiful.",
  booking_cta_subheading:
    'Submit an appointment request with your event date and occasion details. Our studio will contact you personally to confirm availability.',
  seo_title: 'Poomagal Makeover Artist | Bridal & Professional Makeup Artist in Coimbatore',
  seo_description:
    'Poomagal Makeover Artist in Vadakovai, Coimbatore offers bespoke bridal, engagement, reception, and professional makeup services tailored to timeless elegance.',
  seo_keywords:
    'Makeup Artist in Coimbatore, Bridal Makeup Artist in Coimbatore, Professional Makeup Artist Coimbatore, Makeup Services in Coimbatore, Poomagal Makeover Artist',
  site_url: import.meta.env.VITE_SITE_URL || null,
  created_at: '',
  updated_at: '',
};

export const DEFAULT_HERO_BANNER: HeroBanner = {
  id: 'default-hero',
  eyebrow: 'Vadakovai, Coimbatore • Bridal & Professional Studio',
  heading: 'Timeless Bridal & Occasion Makeup Artistry',
  subheading:
    'Bespoke skin-first makeup crafted with serene precision for South Indian weddings, engagements, receptions, and milestone celebrations.',
  image_url: '/images/hero-atelier.jpg',
  storage_path: null,
  primary_cta_label: 'Explore Services',
  primary_cta_link: '/services',
  secondary_cta_label: 'View Portfolio',
  secondary_cta_link: '/portfolio',
  is_active: true,
  display_order: 1,
  created_at: '',
  updated_at: '',
};

/**
 * Clearly labeled demo placeholders used ONLY when no real client portfolio
 * photographs have been uploaded and published in Supabase.
 * Never presented as the client's actual completed work.
 */
export const DEMO_PORTFOLIO_PLACEHOLDERS: GalleryImage[] = [
  {
    id: 'demo-bridal-concept',
    title: 'Demo Content: Traditional Bridal Editorial Concept',
    description:
      'Illustrative editorial placeholder demonstrating layout presentation. Replace with genuine client bridal photography via the Admin Gallery.',
    category: 'Bridal',
    image_url: '/images/demo-bridal-editorial.jpg',
    storage_path: null,
    alt_text:
      'Demo placeholder editorial bridal makeup portrait showcasing warm luminous skin and jasmine hairstyling',
    is_featured: true,
    is_portfolio: true,
    is_published: true,
    display_order: 1,
    created_at: '',
    updated_at: '',
    is_demo: true,
  },
  {
    id: 'demo-reception-concept',
    title: 'Demo Content: Reception Soft-Glam Editorial Concept',
    description:
      'Illustrative editorial placeholder demonstrating gallery framing and zoom. Replace with genuine client reception photography via the Admin Gallery.',
    category: 'Reception',
    image_url: '/images/demo-reception-editorial.jpg',
    storage_path: null,
    alt_text:
      'Demo placeholder editorial reception makeup portrait showcasing champagne bronze eyeshadow and sculpted glow',
    is_featured: true,
    is_portfolio: true,
    is_published: true,
    display_order: 2,
    created_at: '',
    updated_at: '',
    is_demo: true,
  },
  {
    id: 'demo-studio-still-life',
    title: 'Demo Content: Vadakovai Studio Craft & Color Palette',
    description:
      'Illustrative studio vanity aesthetic preview. Actual client work will appear here once uploaded and published in Admin.',
    category: 'Traditional Makeup',
    image_url: '/images/about-craft.jpg',
    storage_path: null,
    alt_text:
      'Demo placeholder studio vanity still life with rose-gold brushes, brass hand mirror, and fresh jasmine flowers',
    is_featured: true,
    is_portfolio: true,
    is_published: true,
    display_order: 3,
    created_at: '',
    updated_at: '',
    is_demo: true,
  },
];
