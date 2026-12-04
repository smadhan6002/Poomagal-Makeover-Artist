import { Loader2 } from 'lucide-react';
import { useAdminSettings } from '@/admin/hooks/useAdminSettings';

export function SeoSettingsModule() {
  const { settings, setSettings, isLoading, isSaving, statusMessage, save } = useAdminSettings();

  if (isLoading) {
    return <p className="text-sm text-[#302520]/70">Loading SEO settings...</p>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await save(
      {
        seo_title: settings.seo_title?.trim() || null,
        seo_description: settings.seo_description?.trim() || null,
        seo_keywords: settings.seo_keywords?.trim() || null,
        site_url: settings.site_url?.trim().replace(/\/+$/, '') || null,
      },
      'SEO metadata settings saved.'
    );
  };

  return (
    <form onSubmit={handleSubmit} className="luxury-card max-w-3xl rounded-2xl p-6 space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-medium">Search Engine Optimization (SEO)</h2>
        <p className="mt-1 text-xs text-[#302520]/70">
          Update default homepage meta title, description, local Coimbatore keywords, and your
          canonical production domain once finalized.
        </p>
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-[#C5A16B]/50 bg-[#F8F5F0] px-4 py-2.5 text-xs">
          {statusMessage}
        </div>
      )}

      <div>
        <label className="block text-xs font-medium uppercase tracking-wider">
          Default SEO Title
        </label>
        <input
          value={settings.seo_title || ''}
          onChange={(e) => setSettings({ ...settings, seo_title: e.target.value })}
          className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-medium uppercase tracking-wider">
          Default Meta Description
        </label>
        <textarea
          rows={3}
          value={settings.seo_description || ''}
          onChange={(e) => setSettings({ ...settings, seo_description: e.target.value })}
          className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-medium uppercase tracking-wider">
          Target Local SEO Keywords
        </label>
        <textarea
          rows={2}
          value={settings.seo_keywords || ''}
          onChange={(e) => setSettings({ ...settings, seo_keywords: e.target.value })}
          className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-medium uppercase tracking-wider">
          Production Website Base URL (Leave blank until domain is finalized)
        </label>
        <input
          type="url"
          placeholder="https://your-custom-domain.com"
          value={settings.site_url || ''}
          onChange={(e) => setSettings({ ...settings, site_url: e.target.value })}
          className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-6 py-2.5 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#B98278]"
        >
          {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>Save SEO Settings</span>
        </button>
      </div>
    </form>
  );
}
