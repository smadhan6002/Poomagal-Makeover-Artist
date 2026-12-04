import { useEffect, useMemo, useState } from 'react';
import { Expand, Info } from 'lucide-react';
import { GalleryLightbox } from '@/components/GalleryLightbox';
import { GALLERY_CATEGORIES } from '@/config/business';
import { cn } from '@/lib/utils';
import { fetchPublishedGallery } from '@/services/publicService';
import type { GalleryImage } from '@/types/database';

interface PortfolioGridSectionProps {
  portfolioOnly?: boolean;
}

export function PortfolioGridSection({ portfolioOnly = false }: PortfolioGridSectionProps) {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [isDemoFallback, setIsDemoFallback] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    setIsLoading(true);
    void fetchPublishedGallery({ portfolioOnly })
      .then((res) => {
        setImages(res.images);
        setIsDemoFallback(res.isDemoFallback);
      })
      .finally(() => setIsLoading(false));
  }, [portfolioOnly]);

  const filteredImages = useMemo(() => {
    if (selectedCategory === 'All') return images;
    return images.filter((img) => img.category === selectedCategory);
  }, [images, selectedCategory]);

  const filterOptions = ['All', ...GALLERY_CATEGORIES];

  return (
    <div className="space-y-10">
      {isDemoFallback && !isLoading && (
        <div className="mx-auto flex max-w-3xl items-start gap-3 rounded-2xl border border-[#C5A16B]/55 bg-[#EBD9D7]/35 p-4 text-sm text-[#302520] sm:p-5">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#B98278]" />
          <div>
            <p className="font-medium">Demo Portfolio Previews Shown Below</p>
            <p className="mt-1 text-xs leading-relaxed text-[#302520]/80 sm:text-sm">
              Client makeover photography has not been uploaded yet. The editorial previews below
              are clearly labeled <strong>Demo Content</strong> placeholders demonstrating layout
              and lightbox viewing—not client work. Genuine studio photographs can be uploaded and
              published anytime from the Admin Dashboard.
            </p>
          </div>
        </div>
      )}

      {/* Category Filter Pills */}
      <div
        role="tablist"
        aria-label="Filter lookbook by category"
        className="flex flex-wrap items-center justify-center gap-2.5"
      >
        {filterOptions.map((category) => {
          const isActive = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedCategory(category)}
              className={cn(
                'min-h-[40px] rounded-full px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] transition-all sm:px-5',
                isActive
                  ? 'bg-[#302520] text-[#F8F5F0] shadow-sm'
                  : 'border border-[#E5D9CD] bg-white text-[#302520]/80 hover:border-[#C5A16B] hover:text-[#302520]'
              )}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Responsive Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[3/4] animate-pulse rounded-2xl border border-[#E5D9CD] bg-[#E5D9CD]/40"
            />
          ))}
        </div>
      ) : filteredImages.length === 0 ? (
        <div className="mx-auto max-w-xl rounded-2xl border border-[#E5D9CD] bg-white p-10 text-center">
          <p className="font-serif text-2xl text-[#302520]">No Looks in "{selectedCategory}" Yet</p>
          <p className="mt-2 text-sm text-[#302520]/70">
            Select another category above or check back soon as new studio photographs are
            published.
          </p>
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className="mt-5 rounded-full border border-[#C5A16B] px-6 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#302520] hover:bg-[#EBD9D7]/40"
          >
            Show All Looks
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredImages.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="luxury-card group relative flex flex-col overflow-hidden rounded-2xl text-left focus:outline-none focus:ring-2 focus:ring-[#C5A16B]"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#EBD9D7]/30">
                <img
                  src={item.image_url}
                  alt={item.alt_text || item.title}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#302520]/65 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-start justify-between gap-1.5">
                  <span className="rounded-full bg-[#F8F5F0]/92 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#302520] backdrop-blur-sm">
                    {item.category}
                  </span>

                  {item.is_demo && (
                    <span className="rounded-full bg-[#302520]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#C5A16B]">
                      Demo Placeholder
                    </span>
                  )}
                </div>

                <span className="absolute bottom-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F8F5F0]/95 text-[#302520] opacity-0 shadow transition-all duration-300 group-hover:opacity-100">
                  <Expand className="h-4 w-4" />
                </span>
              </div>

              <div className="min-w-0 p-5">
                <h3 className="break-words font-serif text-xl font-medium text-[#302520]">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="mt-1.5 text-xs leading-relaxed text-[#302520]/70 line-clamp-2">
                    {item.description}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      <GalleryLightbox
        images={filteredImages}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}
