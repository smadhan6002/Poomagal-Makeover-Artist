import { useEffect, useState } from 'react';
import { Eye, EyeOff, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import { ImageUploaderField } from '@/admin/components/ImageUploaderField';
import { useSiteData } from '@/hooks/useSiteData';
import {
  adminDeleteHeroBanner,
  adminFetchHeroBanners,
  adminSaveHeroBanner,
} from '@/services/adminService';
import type { HeroBanner } from '@/types/database';

interface BannerForm {
  id?: string;
  eyebrow: string;
  heading: string;
  subheading: string;
  image_url: string;
  storage_path: string | null;
  primary_cta_label: string;
  primary_cta_link: string;
  secondary_cta_label: string;
  secondary_cta_link: string;
  is_active: boolean;
  display_order: number;
}

export function BannersModule() {
  const { refreshSiteData } = useSiteData();
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editing, setEditing] = useState<BannerForm | null>(null);

  const load = async () => {
    setIsLoading(true);
    try {
      setBanners(await adminFetchHeroBanners());
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setIsSaving(true);
    try {
      await adminSaveHeroBanner(editing);
      setEditing(null);
      await load();
      await refreshSiteData();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-[#302520]/75">
          Configure homepage hero banner images, headings, and call-to-action buttons.
        </p>
        <button
          type="button"
          onClick={() =>
            setEditing({
              eyebrow: 'Vadakovai, Coimbatore • Bridal & Professional Studio',
              heading: '',
              subheading: '',
              image_url: '/images/hero-atelier.jpg',
              storage_path: null,
              primary_cta_label: 'Explore Services',
              primary_cta_link: '/services',
              secondary_cta_label: 'View Portfolio',
              secondary_cta_link: '/portfolio',
              is_active: true,
              display_order: banners.length + 1,
            })
          }
          className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#B98278]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Banner</span>
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSave} className="luxury-card rounded-2xl p-6 space-y-4">
          <h2 className="font-serif text-2xl font-medium">
            {editing.id ? 'Edit Hero Banner' : 'New Hero Banner'}
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              placeholder="Eyebrow label"
              value={editing.eyebrow}
              onChange={(e) => setEditing({ ...editing, eyebrow: e.target.value })}
              className="rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
            <input
              type="number"
              placeholder="Display order"
              value={editing.display_order}
              onChange={(e) =>
                setEditing({ ...editing, display_order: Number(e.target.value) || 0 })
              }
              className="rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
          </div>

          <input
            required
            placeholder="Hero Heading *"
            value={editing.heading}
            onChange={(e) => setEditing({ ...editing, heading: e.target.value })}
            className="w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
          />

          <textarea
            rows={2}
            placeholder="Subheading introduction"
            value={editing.subheading}
            onChange={(e) => setEditing({ ...editing, subheading: e.target.value })}
            className="w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <input
              placeholder="Primary CTA Label"
              value={editing.primary_cta_label}
              onChange={(e) => setEditing({ ...editing, primary_cta_label: e.target.value })}
              className="rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
            <input
              placeholder="Primary CTA Route (/services)"
              value={editing.primary_cta_link}
              onChange={(e) => setEditing({ ...editing, primary_cta_link: e.target.value })}
              className="rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
            <input
              placeholder="Secondary CTA Label"
              value={editing.secondary_cta_label}
              onChange={(e) => setEditing({ ...editing, secondary_cta_label: e.target.value })}
              className="rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
            <input
              placeholder="Secondary CTA Route (/portfolio)"
              value={editing.secondary_cta_link}
              onChange={(e) => setEditing({ ...editing, secondary_cta_link: e.target.value })}
              className="rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
          </div>

          <ImageUploaderField
            label="Hero Banner Image *"
            bucket="site-assets"
            folder="banners"
            value={editing.image_url}
            onChange={(url, path) =>
              setEditing({
                ...editing,
                image_url: url,
                storage_path: path === undefined ? editing.storage_path : path,
              })
            }
          />

          <label className="inline-flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={editing.is_active}
              onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })}
              className="h-4 w-4 accent-[#302520]"
            />
            <span>Active on Homepage</span>
          </label>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-[#E5D9CD] px-5 py-2 text-xs uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-5 py-2 text-xs uppercase text-white"
            >
              {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>Save Banner</span>
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <p className="text-sm text-[#302520]/70">Loading hero banners...</p>
      ) : (
        <div className="grid grid-cols-1 gap-5">
          {banners.map((banner) => (
            <div
              key={banner.id}
              className="luxury-card flex flex-col gap-5 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 flex-col items-start gap-4 sm:flex-row">
                <img
                  src={banner.image_url}
                  alt={banner.heading}
                  className="aspect-[16/9] w-full shrink-0 rounded-xl border border-[#E5D9CD] object-cover sm:aspect-auto sm:h-24 sm:w-36"
                />
                <div className="min-w-0">
                  <span
                    className={
                      banner.is_active
                        ? 'rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-900'
                        : 'rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-900'
                    }
                  >
                    {banner.is_active ? 'Active' : 'Inactive'}
                  </span>
                  <h3 className="mt-2 font-serif text-xl font-medium text-[#302520]">
                    {banner.heading}
                  </h3>
                  {banner.subheading && (
                    <p className="mt-1 text-xs text-[#302520]/70 line-clamp-2">
                      {banner.subheading}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    void adminSaveHeroBanner({ ...banner, is_active: !banner.is_active })
                      .then(load)
                      .then(refreshSiteData)
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-[#E5D9CD] px-3 py-1.5 text-xs"
                >
                  {banner.is_active ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{banner.is_active ? 'Disable' : 'Activate'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      id: banner.id,
                      eyebrow: banner.eyebrow || '',
                      heading: banner.heading,
                      subheading: banner.subheading || '',
                      image_url: banner.image_url,
                      storage_path: banner.storage_path || null,
                      primary_cta_label: banner.primary_cta_label || 'Explore Services',
                      primary_cta_link: banner.primary_cta_link || '/services',
                      secondary_cta_label: banner.secondary_cta_label || 'View Portfolio',
                      secondary_cta_link: banner.secondary_cta_link || '/portfolio',
                      is_active: banner.is_active,
                      display_order: banner.display_order,
                    })
                  }
                  className="rounded-lg border border-[#E5D9CD] p-2"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Delete this hero banner?')) {
                      void adminDeleteHeroBanner(banner).then(load).then(refreshSiteData);
                    }
                  }}
                  className="rounded-lg border border-[#E5D9CD] p-2 text-rose-700"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
