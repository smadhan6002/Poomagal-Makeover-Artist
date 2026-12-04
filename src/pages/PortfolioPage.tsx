import { PageHero } from '@/components/PageHero';
import { PortfolioGridSection } from '@/components/PortfolioGridSection';
import { SeoHead } from '@/components/SeoHead';
import { useSiteData } from '@/hooks/useSiteData';

export function PortfolioPage() {
  const { settings } = useSiteData();

  return (
    <>
      <SeoHead
        title={`Bridal & Makeup Portfolio | ${settings.business_name}`}
        description="Browse the bridal, engagement, reception, and traditional makeup portfolio of Poomagal Makeover Artist in Coimbatore."
        canonicalPath="/portfolio"
      />

      <PageHero
        eyebrow="Curated Work"
        title="Makeup Portfolio"
        subtitle="Explore bridal, engagement, reception, and traditional transformations. Tap any frame to inspect full-screen with zoom."
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PortfolioGridSection portfolioOnly />
        </div>
      </section>
    </>
  );
}
