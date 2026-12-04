import { Loader2 } from 'lucide-react';
import { ImageUploaderField } from '@/admin/components/ImageUploaderField';
import { useAdminSettings } from '@/admin/hooks/useAdminSettings';

export function BusinessSettingsModule() {
  const { settings, setSettings, isLoading, isSaving, statusMessage, save } = useAdminSettings();

  if (isLoading) {
    return <p className="text-sm text-[#302520]/70">Loading business settings...</p>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await save(
      {
        business_name: settings.business_name,
        google_listing_name: settings.google_listing_name,
        tagline: settings.tagline,
        contact_number: settings.contact_number,
        email: settings.email?.trim() || null,
        address_line: settings.address_line,
        google_plus_code: settings.google_plus_code?.trim() || null,
        google_maps_url: settings.google_maps_url,
        business_hours: settings.business_hours?.trim() || null,
        whatsapp_number: settings.whatsapp_number?.trim() || null,
        whatsapp_enabled: settings.whatsapp_enabled,
        google_rating: settings.google_rating,
        google_review_count: settings.google_review_count,
        show_google_rating: settings.show_google_rating,
        logo_url: settings.logo_url?.trim() || null,
        favicon_url: settings.favicon_url?.trim() || null,
      },
      'Business information and branding saved.'
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {statusMessage && (
        <div className="rounded-xl border border-[#C5A16B]/50 bg-white px-4 py-3 text-xs text-[#302520]">
          {statusMessage}
        </div>
      )}

      <div className="luxury-card rounded-2xl p-6 space-y-5">
        <h2 className="font-serif text-2xl font-medium">Business Identity &amp; Contact</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider">
              Business Name *
            </label>
            <input
              required
              value={settings.business_name}
              onChange={(e) => setSettings({ ...settings, business_name: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider">
              Tagline
            </label>
            <input
              value={settings.tagline || ''}
              onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider">
              Contact Number *
            </label>
            <input
              required
              value={settings.contact_number}
              onChange={(e) => setSettings({ ...settings, contact_number: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider">
              Email Address (Shown only when configured)
            </label>
            <input
              type="email"
              placeholder="studio@yourdomain.com"
              value={settings.email || ''}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider">
            Studio Address *
          </label>
          <textarea
            required
            rows={2}
            value={settings.address_line}
            onChange={(e) => setSettings({ ...settings, address_line: e.target.value })}
            className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider">
              Google Plus Code
            </label>
            <input
              value={settings.google_plus_code || ''}
              onChange={(e) => setSettings({ ...settings, google_plus_code: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider">
              Google Maps URL *
            </label>
            <input
              required
              type="url"
              value={settings.google_maps_url}
              onChange={(e) => setSettings({ ...settings, google_maps_url: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider">
              Business Hours (Leave empty until confirmed)
            </label>
            <input
              placeholder="e.g., Mon–Sun: 9:30 AM – 7:30 PM (By Appointment)"
              value={settings.business_hours || ''}
              onChange={(e) => setSettings({ ...settings, business_hours: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider">
              WhatsApp Number (Only shown when enabled below)
            </label>
            <input
              placeholder="Confirmed WhatsApp number"
              value={settings.whatsapp_number || ''}
              onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="inline-flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={settings.whatsapp_enabled}
              onChange={(e) => setSettings({ ...settings, whatsapp_enabled: e.target.checked })}
              className="h-4 w-4 accent-[#302520]"
            />
            <span>Enable WhatsApp Enquiry Links</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={settings.show_google_rating}
              onChange={(e) => setSettings({ ...settings, show_google_rating: e.target.checked })}
              className="h-4 w-4 accent-[#302520]"
            />
            <span>Display Verified Google Rating Badge</span>
          </label>
        </div>
      </div>

      <div className="luxury-card rounded-2xl p-6 space-y-5">
        <h2 className="font-serif text-2xl font-medium">Logo &amp; Favicon</h2>
        <ImageUploaderField
          label="Brand Logo (Replaces text logo when uploaded)"
          bucket="site-assets"
          folder="branding"
          value={settings.logo_url || ''}
          onChange={(url) => setSettings({ ...settings, logo_url: url })}
          helperText="Recommended: transparent PNG or SVG horizontal logo."
        />
        <ImageUploaderField
          label="Browser Favicon"
          bucket="site-assets"
          folder="branding"
          value={settings.favicon_url || ''}
          onChange={(url) => setSettings({ ...settings, favicon_url: url })}
          helperText="Recommended: square PNG or SVG (64x64 or 128x128)."
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-full bg-[#302520] px-7 py-3 text-xs font-medium uppercase tracking-wider text-white hover:bg-[#B98278]"
        >
          {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>Save Business Settings</span>
        </button>
      </div>
    </form>
  );
}
