import { Loader2 } from 'lucide-react';
import { useAdminSettings } from '@/admin/hooks/useAdminSettings';

export function SocialSettingsModule() {
  const { settings, setSettings, isLoading, isSaving, statusMessage, save } = useAdminSettings();

  if (isLoading) {
    return <p className="text-sm text-[#302520]/70">Loading social media settings...</p>;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await save(
      {
        instagram_url: settings.instagram_url?.trim() || null,
        facebook_url: settings.facebook_url?.trim() || null,
        youtube_url: settings.youtube_url?.trim() || null,
      },
      'Social media links saved.'
    );
  };

  return (
    <form onSubmit={handleSubmit} className="luxury-card max-w-2xl rounded-2xl p-6 space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-medium">Social Media Profiles</h2>
        <p className="mt-1 text-xs text-[#302520]/70">
          Social media links only appear in the public website footer once configured with valid
          URLs below.
        </p>
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-[#C5A16B]/50 bg-[#F8F5F0] px-4 py-2.5 text-xs">
          {statusMessage}
        </div>
      )}

      <div>
        <label className="block text-xs font-medium uppercase tracking-wider">Instagram URL</label>
        <input
          type="url"
          placeholder="https://instagram.com/..."
          value={settings.instagram_url || ''}
          onChange={(e) => setSettings({ ...settings, instagram_url: e.target.value })}
          className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-medium uppercase tracking-wider">Facebook URL</label>
        <input
          type="url"
          placeholder="https://facebook.com/..."
          value={settings.facebook_url || ''}
          onChange={(e) => setSettings({ ...settings, facebook_url: e.target.value })}
          className="mt-1.5 w-full rounded-xl border border-[#E5D9CD] bg-[#F8F5F0]/50 px-3.5 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs font-medium uppercase tracking-wider">YouTube URL</label>
        <input
          type="url"
          placeholder="https://youtube.com/..."
          value={settings.youtube_url || ''}
          onChange={(e) => setSettings({ ...settings, youtube_url: e.target.value })}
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
          <span>Save Social Links</span>
        </button>
      </div>
    </form>
  );
}
