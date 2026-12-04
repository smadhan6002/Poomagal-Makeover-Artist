import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Phone, X } from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { useSiteData } from '@/hooks/useSiteData';
import { cn, formatPhoneHref } from '@/lib/utils';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Contact Us', to: '/contact' },
];

export function Navbar() {
  const { settings } = useSiteData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useBodyScrollLock(mobileOpen);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const mobileMenuOverlay =
    mobileOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
            className="lg:hidden fixed inset-0 z-[100] flex h-dvh flex-col bg-[#F8F5F0] text-[#302520] animate-fade-in"
          >
            {/* Overlay Header */}
            <div className="flex h-20 shrink-0 items-center justify-between border-b border-[#E5D9CD] bg-[#F8F5F0] px-4 sm:px-6">
              <div onClick={() => setMobileOpen(false)} className="min-w-0">
                <BrandLogo />
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E5D9CD] bg-white text-[#302520] hover:border-[#C5A16B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Links Container */}
            <nav
              aria-label="Mobile Primary Links"
              className="flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8"
            >
              <div className="flex flex-col">
                {NAV_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex min-h-[54px] items-center justify-between border-b border-[#E5D9CD]/75 py-3.5 font-serif text-2xl transition-colors',
                        isActive ? 'text-[#B98278]' : 'text-[#302520] hover:text-[#B98278]'
                      )
                    }
                  >
                    <span>{item.label}</span>
                    <span className="text-xs font-sans uppercase tracking-widest text-[#C5A16B]">
                      →
                    </span>
                  </NavLink>
                ))}
                <NavLink
                  to="/book"
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex min-h-[54px] items-center justify-between border-b border-[#E5D9CD]/75 py-3.5 font-serif text-2xl transition-colors',
                      isActive ? 'text-[#B98278]' : 'text-[#302520] hover:text-[#B98278]'
                    )
                  }
                >
                  <span>Book Appointment</span>
                  <span className="text-xs font-sans uppercase tracking-widest text-[#C5A16B]">
                    →
                  </span>
                </NavLink>
              </div>
            </nav>

            {/* Fixed Bottom Studio Actions */}
            <div className="shrink-0 border-t border-[#E5D9CD] bg-[#F8F5F0] px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-3 sm:px-8">
              <Link
                to="/book"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[46px] w-full items-center justify-center rounded-full bg-[#302520] px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#F8F5F0] hover:bg-[#B98278]"
              >
                Book Appointment
              </Link>
              <a
                href={formatPhoneHref(settings.contact_number)}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-[#C5A16B] bg-white px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-[#302520] hover:border-[#302520]"
              >
                <Phone className="h-4 w-4 text-[#C5A16B]" />
                <span>Call {settings.contact_number}</span>
              </a>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-40 border-b transition-colors duration-300',
          scrolled
            ? 'border-[#E5D9CD] shadow-[0_8px_30px_-20px_rgba(48,37,32,0.22)]'
            : 'border-[#E5D9CD]/70'
        )}
      >
        {/* Backdrop blur kept on an isolated child layer so <header> never traps fixed overlays */}
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 -z-10 transition-colors duration-300',
            scrolled ? 'bg-[#F8F5F0]/95 backdrop-blur-md' : 'bg-[#F8F5F0]/90 backdrop-blur-sm'
          )}
        />

        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <BrandLogo />

          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-5 xl:gap-7"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'relative whitespace-nowrap py-2 text-xs font-medium uppercase tracking-[0.15em] xl:tracking-[0.18em] transition-colors',
                    isActive
                      ? 'text-[#302520] after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1.5px] after:bg-[#C5A16B]'
                      : 'text-[#302520]/75 hover:text-[#B98278]'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex shrink-0 items-center gap-3 xl:gap-4">
            <a
              href={formatPhoneHref(settings.contact_number)}
              aria-label={`Call ${settings.contact_number}`}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-transparent px-2 text-xs font-medium tracking-wider text-[#302520]/80 hover:text-[#B98278] xl:px-0"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#C5A16B]" />
              <span className="hidden xl:inline whitespace-nowrap">
                {settings.contact_number}
              </span>
            </a>
            <Link
              to="/book"
              className="inline-flex shrink-0 whitespace-nowrap items-center justify-center rounded-full bg-[#302520] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.15em] text-[#F8F5F0] hover:bg-[#B98278] xl:px-6 xl:tracking-[0.16em]"
            >
              Book Appointment
            </Link>
          </div>

          <div className="flex lg:hidden shrink-0 items-center gap-2">
            <Link
              to="/book"
              className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#302520] px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F8F5F0] hover:bg-[#B98278] sm:px-4"
            >
              Book
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E5D9CD] bg-white text-[#302520] hover:border-[#C5A16B]"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>
      {mobileMenuOverlay}
    </>
  );
}
