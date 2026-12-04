import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut } from 'lucide-react';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import type { GalleryImage } from '@/types/database';

interface GalleryLightboxProps {
  images: GalleryImage[];
  currentIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function GalleryLightbox({
  images,
  currentIndex,
  onClose,
  onChangeIndex,
}: GalleryLightboxProps) {
  const [zoomed, setZoomed] = useState(false);

  const isOpen = currentIndex !== null && images[currentIndex] !== undefined;
  const current = isOpen && currentIndex !== null ? images[currentIndex] : null;

  useBodyScrollLock(isOpen);

  useEffect(() => {
    setZoomed(false);
  }, [currentIndex]);

  useEffect(() => {
    if (!isOpen || currentIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') {
        onChangeIndex((currentIndex - 1 + images.length) % images.length);
      }
      if (e.key === 'ArrowRight') {
        onChangeIndex((currentIndex + 1) % images.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, currentIndex, images.length, onClose, onChangeIndex]);

  if (!isOpen || currentIndex === null || !current || typeof document === 'undefined') {
    return null;
  }

  const goPrev = () => onChangeIndex((currentIndex - 1 + images.length) % images.length);
  const goNext = () => onChangeIndex((currentIndex + 1) % images.length);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      className="fixed inset-0 z-[110] flex h-dvh flex-col bg-[#302520]/96 text-[#F8F5F0] backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      {/* Top Toolbar */}
      <div
        className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 px-3 py-3 sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 sm:gap-3">
          <span className="max-w-full truncate rounded-full border border-[#C5A16B]/50 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-[#C5A16B]">
            {current.category}
          </span>
          {current.is_demo && (
            <span className="rounded-full bg-[#B98278] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
              Demo Placeholder
            </span>
          )}
          <span className="hidden sm:inline text-xs text-[#E5D9CD]/75">
            {currentIndex + 1} / {images.length}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomed((prev) => !prev)}
            aria-label={zoomed ? 'Zoom out image' : 'Zoom in image'}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/25 px-3 text-xs uppercase tracking-wider text-white hover:border-[#C5A16B] hover:text-[#C5A16B] sm:px-4"
          >
            {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
            <span className="hidden sm:inline">{zoomed ? 'Reset Zoom' : 'Zoom'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close image viewer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white hover:border-[#C5A16B] hover:text-[#C5A16B]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Viewport */}
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-auto overscroll-contain p-3 sm:px-16 sm:py-6"
        onClick={(e) => e.stopPropagation()}
      >
        {images.length > 1 && (
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous image"
            className="hidden sm:inline-flex absolute left-4 top-1/2 z-20 h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#302520]/85 text-white hover:border-[#C5A16B] hover:text-[#C5A16B] lg:left-6"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}

        <img
          src={current.image_url}
          alt={current.alt_text || current.title}
          onClick={() => setZoomed((prev) => !prev)}
          className={
            zoomed
              ? 'm-auto max-h-none max-w-none w-[160vw] sm:w-[115vw] cursor-zoom-out rounded-lg object-contain transition-all duration-300'
              : 'max-h-full max-w-full cursor-zoom-in rounded-lg object-contain shadow-2xl transition-all duration-300'
          }
        />

        {images.length > 1 && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Next image"
            className="hidden sm:inline-flex absolute right-4 top-1/2 z-20 h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#302520]/85 text-white hover:border-[#C5A16B] hover:text-[#C5A16B] lg:right-6"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}
      </div>

      {/* Caption & Mobile Prev/Next Controls */}
      <div
        className="shrink-0 border-t border-white/10 bg-[#241B17] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center sm:px-8 sm:py-4"
        onClick={(e) => e.stopPropagation()}
      >
        {images.length > 1 && (
          <div className="mb-2.5 flex items-center justify-center gap-4 sm:hidden">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous image"
              className="inline-flex h-10 items-center gap-1 rounded-full border border-white/25 px-4 text-xs uppercase tracking-wider text-white"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Prev</span>
            </button>
            <span className="text-xs text-[#E5D9CD]/80">
              {currentIndex + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next image"
              className="inline-flex h-10 items-center gap-1 rounded-full border border-white/25 px-4 text-xs uppercase tracking-wider text-white"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
        <h4 className="font-serif text-lg text-[#F8F5F0] sm:text-xl">{current.title}</h4>
        {current.description && (
          <p className="mx-auto mt-1 max-w-2xl text-xs leading-relaxed text-[#E5D9CD]/80 sm:text-sm">
            {current.description}
          </p>
        )}
      </div>
    </div>,
    document.body
  );
}
