import { useEffect, useState } from 'react';
import {
  CalendarCheck,
  ExternalLink,
  FolderKanban,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Palette,
  Search,
  Settings,
  Share2,
  Sparkles,
  Star,
  Tag,
  X,
} from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import { BrandLogo } from '@/components/BrandLogo';
import { SeoHead } from '@/components/SeoHead';
import { useAuth } from '@/hooks/useAuth';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';
import { cn } from '@/lib/utils';

export type AdminModuleKey =
  | 'overview'
  | 'services'
  | 'categories'
  | 'gallery'
  | 'portfolio'
  | 'bookings'
  | 'enquiries'
  | 'testimonials'
  | 'banners'
  | 'content'
  | 'business'
  | 'social'
  | 'seo';

export const ADMIN_NAV_ITEMS: Array<{
  key: AdminModuleKey;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { key: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
  { key: 'bookings', label: 'Appointment Bookings', icon: CalendarCheck },
  { key: 'enquiries', label: 'Customer Enquiries', icon: MessageSquareText },
  { key: 'services', label: 'Services Management', icon: Sparkles },
  { key: 'categories', label: 'Service Categories', icon: Tag },
  { key: 'gallery', label: 'Gallery Management', icon: Images },
  { key: 'portfolio', label: 'Portfolio Management', icon: FolderKanban },
  { key: 'testimonials', label: 'Testimonials', icon: Star },
  { key: 'banners', label: 'Homepage Banners', icon: Palette },
  { key: 'content', label: 'Website Content', icon: Palette },
  { key: 'business', label: 'Business Information', icon: Settings },
  { key: 'social', label: 'Social Media Settings', icon: Share2 },
  { key: 'seo', label: 'SEO Settings', icon: Search },
];

interface AdminLayoutProps {
  activeModule: AdminModuleKey;
  onSelectModule: (key: AdminModuleKey) => void;
  children: React.ReactNode;
}

export function AdminLayout({
  activeModule,
  onSelectModule,
  children,
}: AdminLayoutProps) {
  const { admin, isLoading, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useBodyScrollLock(sidebarOpen);

  useEffect(() => {
    setSidebarOpen(false);
  }, [activeModule]);

  useEffect(() => {
    if (!sidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSidebarOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sidebarOpen]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F5F0] text-sm text-[#302520]">
        Verifying studio administrator session...
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  const currentItem = ADMIN_NAV_ITEMS.find((item) => item.key === activeModule);

  return (
    <>
      <SeoHead title={`${currentItem?.label || 'Admin'} | Poomagal Makeover Artist`} noIndex />
      <div className="flex min-h-screen bg-[#F8F5F0] text-[#302520]">
        {/* Mobile Backdrop */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-[#302520]/50 backdrop-blur-xs lg:hidden"
          />
        )}

        {/* Sidebar */}
        <aside
          aria-label="Admin Navigation"
          className={cn(
            'fixed inset-y-0 left-0 z-50 flex h-dvh w-72 max-w-[85vw] flex-col border-r border-[#E5D9CD] bg-[#302520] text-[#F8F5F0] transition-transform duration-300 lg:sticky lg:top-0 lg:translate-x-0',
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
            <BrandLogo variant="light" linkTo="/admin" />
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1.5 text-[#E5D9CD] hover:text-white lg:hidden"
              aria-label="Close admin sidebar"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
            {ADMIN_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => onSelectModule(item.key)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium tracking-wide transition-colors',
                    isActive
                      ? 'bg-[#C5A16B] text-[#302520] shadow-xs'
                      : 'text-[#E5D9CD]/85 hover:bg-white/10 hover:text-white'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="border-t border-white/10 p-4 space-y-3">
            <div className="rounded-xl bg-white/5 px-3.5 py-2.5 text-xs">
              <p className="font-medium text-[#C5A16B] truncate">
                {admin.full_name || 'Studio Administrator'}
              </p>
              <p className="mt-0.5 text-[11px] text-[#E5D9CD]/75 truncate">{admin.email}</p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                to="/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-[11px] uppercase tracking-wider text-[#E5D9CD] hover:border-[#C5A16B] hover:text-[#C5A16B]"
              >
                <span>View Site</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-[11px] uppercase tracking-wider text-[#E5D9CD] hover:border-rose-400 hover:text-rose-200"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex flex-1 flex-col min-w-0">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#E5D9CD] bg-[#F8F5F0]/95 px-4 backdrop-blur-sm sm:px-8">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open admin sidebar"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E5D9CD] bg-white text-[#302520] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <h1 className="truncate font-serif text-xl font-medium text-[#302520] sm:text-2xl">
                {currentItem?.label}
              </h1>
            </div>

            <Link
              to="/"
              className="hidden shrink-0 sm:inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#302520]/75 hover:text-[#B98278]"
            >
              <span>Public Website</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </header>

          <main className="min-w-0 flex-1 p-4 sm:p-8">{children}</main>
        </div>
      </div>
    </>
  );
}
