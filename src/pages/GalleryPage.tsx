import { PageHero } from '@/components/PageHero';
import { PortfolioGridSection } from '@/components/PortfolioGridSection';
import { SeoHead } from '@/components/SeoHead';
import { useSiteData } from '@/hooks/useSiteData';

export function GalleryPage() {
  const { settings } = useSiteData();

  return (
    <>
      <SeoHead
        title={`Studio Lookbook & Gallery | ${settings.business_name}`}
        description="View our complete makeup gallery across bridal, engagement, reception, party, and traditional makeup looks in Coimbatore."
        canonicalPath="/gallery"
      />

      <PageHero
        eyebrow="Visual Archive"
        title="Studio Gallery"
        subtitle="Filter across Bridal, Engagement, Reception, Party Makeup, Traditional Makeup, and Other Makeup Looks."
      />

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PortfolioGridSection />
        </div>
      </section>
    </>
  );
}
