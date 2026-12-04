import { Loader2, Plus, Trash2 } from 'lucide-react';
import { ImageUploaderField } from '@/admin/components/ImageUploaderField';
import { useAdminSettings } from '@/admin/hooks/useAdminSettings';

export function ContentModule() {
  const { settings, setSettings, isLoading, isSaving, statusMessage, save } = useAdminSettings();

  if (isLoading) {
    return <p className="text-sm text-[#302520]/70">Loading website content...</p>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await save(
      {
        announcement_text: settings.announcement_text?.trim() || null,
        announcement_link: settings.announcement_link?.trim() || null,
        about_heading: settings.about_heading,
        about_intro: settings.about_intro,
        about_philosophy: settings.about_philosophy,
        about_image_url: settings.about_image_url,
        why_choose_heading: settings.why_choose_heading,
        why_choose_items: settings.why_choose_items,
        booking_cta_heading: settings.booking_cta_heading,
        booking_cta_subheading: settings.booking_cta_subheading,
      },
      'Website content updated.'
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {statusMessage && (
        <div className="rounded-xl border border-[#C5A16B]/50 bg-white px-4 py-3 text-xs text-[#302520]">
          {statusMessage}
        </div>
      )}

      {/* Announcement Bar */}
      <div className="luxury-card rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="font-serif text-2xl font-medium">Top Announcement Bar</h2>
          <p className="mt-1 text-xs text-[#302520]/70">
            Leave empty to automatically hide the announcement bar.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <input
            placeholder="Optional announcement text"
            value={settings.announcement_text || ''}
            onChange={(e) => setSettings({ ...settings, announcement_text: e.target.value })}
            className="rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
          />
          <input
            placeholder="Optional link (/book or https://...)"
            value={settings.announcement_link || ''}
            onChange={(e) => setSettings({ ...settings, announcement_link: e.target.value })}
            className="rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
          />
        </div>
      </div>

      {/* About Section */}
      <div className="luxury-card rounded-2xl p-6 space-y-4">
        <h2 className="font-serif text-2xl font-medium">About Section Content</h2>
        <input
          placeholder="About Heading"
          value={settings.about_heading || ''}
          onChange={(e) => setSettings({ ...settings, about_heading: e.target.value })}
          className="w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
        />
        <textarea
          rows={3}
          placeholder="Studio introduction"
          value={settings.about_intro || ''}
          onChange={(e) => setSettings({ ...settings, about_intro: e.target.value })}
          className="w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
        />
        <textarea
          rows={3}
          placeholder="Brand philosophy"
          value={settings.about_philosophy || ''}
          onChange={(e) => setSettings({ ...settings, about_philosophy: e.target.value })}
          className="w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
        />
        <ImageUploaderField
          label="About Section Image"
          bucket="site-assets"
          folder="about"
          value={settings.about_image_url || ''}
          onChange={(url) => setSettings({ ...settings, about_image_url: url })}
        />
      </div>

      {/* Why Choose Us */}
      <div className="luxury-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-medium">Why Choose Us Section</h2>
          <button
            type="button"
            onClick={() =>
              setSettings({
                ...settings,
                why_choose_items: [
                  ...settings.why_choose_items,
                  { title: '', description: '' },
                ],
              })
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A16B] px-3.5 py-1.5 text-xs font-medium"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Item</span>
          </button>
        </div>

        <input
          placeholder="Section heading"
          value={settings.why_choose_heading || ''}
          onChange={(e) => setSettings({ ...settings, why_choose_heading: e.target.value })}
          className="w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
        />

        <div className="space-y-3">
          {settings.why_choose_items.map((item, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-3 rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/40 p-4 sm:grid-cols-12"
            >
              <input
                placeholder="Title"
                value={item.title}
                onChange={(e) => {
                  const next = [...settings.why_choose_items];
                  next[idx] = { ...next[idx], title: e.target.value };
                  setSettings({ ...settings, why_choose_items: next });
                }}
                className="sm:col-span-4 rounded-lg border border-[#E5D9CD] bg-white px-3 py-2 text-xs"
              />
              <input
                placeholder="Description"
                value={item.description}
                onChange={(e) => {
                  const next = [...settings.why_choose_items];
                  next[idx] = { ...next[idx], description: e.target.value };
                  setSettings({ ...settings, why_choose_items: next });
                }}
                className="sm:col-span-7 rounded-lg border border-[#E5D9CD] bg-white px-3 py-2 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  setSettings({
                    ...settings,
                    why_choose_items: settings.why_choose_items.filter((_, i) => i !== idx),
                  })
                }
                className="sm:col-span-1 inline-flex min-h-[38px] items-center justify-center rounded-lg border border-[#E5D9CD] bg-white p-2 text-rose-700"
                aria-label="Remove item"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Booking CTA */}
      <div className="luxury-card rounded-2xl p-6 space-y-4">
        <h2 className="font-serif text-2xl font-medium">Homepage Booking CTA</h2>
        <input
          placeholder="Booking CTA Heading"
          value={settings.booking_cta_heading || ''}
          onChange={(e) => setSettings({ ...settings, booking_cta_heading: e.target.value })}
          className="w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
        />
        <textarea
          rows={2}
          placeholder="Booking CTA Subheading"
          value={settings.booking_cta_subheading || ''}
          onChange={(e) => setSettings({ ...settings, booking_cta_subheading: e.target.value })}
          className="w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-7 py-3 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#B98278]"
        >
          {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>Save Website Content</span>
        </button>
      </div>
    </form>
  );
}
