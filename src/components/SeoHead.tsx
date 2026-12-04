import { useEffect } from 'react';
import { useSiteData } from '@/hooks/useSiteData';
import { getEffectiveSiteUrl } from '@/lib/utils';

interface SeoHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  canonicalPath?: string;
  ogImage?: string;
  noIndex?: boolean;
  includeLocalBusinessSchema?: boolean;
}

function setMetaTag(attrName: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attrName, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

export function SeoHead({
  title,
  description,
  keywords,
  canonicalPath = '/',
  ogImage = '/images/hero-atelier.jpg',
  noIndex = false,
  includeLocalBusinessSchema = false,
}: SeoHeadProps) {
  const { settings } = useSiteData();

  const resolvedTitle =
    title ||
    settings.seo_title ||
    `${settings.business_name} | Bridal & Professional Makeup Artist in Coimbatore`;
  const resolvedDescription =
    description ||
    settings.seo_description ||
    'Poomagal Makeover Artist in Vadakovai, Coimbatore — refined bridal, engagement, reception, and occasion makeup artistry.';
  const resolvedKeywords =
    keywords ||
    settings.seo_keywords ||
    'Makeup Artist in Coimbatore, Bridal Makeup Artist in Coimbatore, Professional Makeup Artist Coimbatore, Makeup Services in Coimbatore, Poomagal Makeover Artist';

  const baseUrl = getEffectiveSiteUrl(settings.site_url);
  const normalizedPath = canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`;
  const canonicalUrl = baseUrl ? `${baseUrl}${normalizedPath}` : '';
  const absoluteImageUrl = ogImage.startsWith('http')
    ? ogImage
    : baseUrl
      ? `${baseUrl}${ogImage.startsWith('/') ? ogImage : `/${ogImage}`}`
      : ogImage;

  useEffect(() => {
    document.title = resolvedTitle;
    setMetaTag('name', 'description', resolvedDescription);
    setMetaTag('name', 'keywords', resolvedKeywords);
    setMetaTag('name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow');

    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:site_name', settings.business_name);
    setMetaTag('property', 'og:title', resolvedTitle);
    setMetaTag('property', 'og:description', resolvedDescription);
    if (canonicalUrl) {
      setMetaTag('property', 'og:url', canonicalUrl);
    }
    if (absoluteImageUrl) {
      setMetaTag('property', 'og:image', absoluteImageUrl);
    }

    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', resolvedTitle);
    setMetaTag('name', 'twitter:description', resolvedDescription);
    if (absoluteImageUrl) {
      setMetaTag('name', 'twitter:image', absoluteImageUrl);
    }

    if (canonicalUrl) {
      let canonicalLink = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute('href', canonicalUrl);
    }

    const scriptId = 'poomagal-local-business-jsonld';
    const existingScript = document.getElementById(scriptId);

    if (includeLocalBusinessSchema) {
      const sameAs: string[] = [];
      if (settings.instagram_url) sameAs.push(settings.instagram_url);
      if (settings.facebook_url) sameAs.push(settings.facebook_url);
      if (settings.youtube_url) sameAs.push(settings.youtube_url);
      if (settings.google_maps_url) sameAs.push(settings.google_maps_url);

      const schemaData: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': 'BeautySalon',
        name: settings.business_name,
        alternateName: settings.google_listing_name || undefined,
        description: resolvedDescription,
        telephone: settings.contact_number,
        email: settings.email || undefined,
        url: baseUrl || undefined,
        image: absoluteImageUrl || undefined,
        hasMap: settings.google_maps_url,
        address: {
          '@type': 'PostalAddress',
          streetAddress:
            'Second Floor, Yamuna Enclave, Vadakovai, Thiruvengada Street, Near Central Theatre',
          addressLocality: 'Coimbatore',
          addressRegion: 'Tamil Nadu',
          postalCode: '641002',
          addressCountry: 'IN',
        },
        areaServed: {
          '@type': 'City',
          name: 'Coimbatore',
        },
        sameAs: sameAs.length > 0 ? sameAs : undefined,
      };

      if (
        settings.show_google_rating &&
        settings.google_rating &&
        settings.google_review_count
      ) {
        schemaData.aggregateRating = {
          '@type': 'AggregateRating',
          ratingValue: settings.google_rating,
          reviewCount: settings.google_review_count,
          bestRating: 5,
        };
      }

      const scriptEl =
        existingScript instanceof HTMLScriptElement
          ? existingScript
          : document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      scriptEl.textContent = JSON.stringify(schemaData);
      if (!existingScript) {
        document.head.appendChild(scriptEl);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [
    resolvedTitle,
    resolvedDescription,
    resolvedKeywords,
    canonicalUrl,
    absoluteImageUrl,
    noIndex,
    includeLocalBusinessSchema,
    settings,
    baseUrl,
  ]);

  return null;
}
