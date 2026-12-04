import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_SITE_SETTINGS } from '@/config/business';
import { useSiteData } from '@/hooks/useSiteData';
import { adminFetchSiteSettings, adminSaveSiteSettings } from '@/services/adminService';
import type { SiteSettings } from '@/types/database';

export function useAdminSettings() {
  const { refreshSiteData } = useSiteData();
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await adminFetchSiteSettings();
      if (data) {
        setSettings({
          ...DEFAULT_SITE_SETTINGS,
          ...data,
          why_choose_items: Array.isArray(data.why_choose_items)
            ? data.why_choose_items
            : DEFAULT_SITE_SETTINGS.why_choose_items,
        });
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const save = useCallback(
    async (partial: Partial<SiteSettings>, successLabel = 'Settings saved.') => {
      setIsSaving(true);
      setStatusMessage('');
      try {
        const saved = await adminSaveSiteSettings(partial);
        setSettings((prev) => ({ ...prev, ...saved }));
        await refreshSiteData();
        setStatusMessage(successLabel);
      } catch (err) {
        setStatusMessage(err instanceof Error ? err.message : 'Unable to save settings.');
      } finally {
        setIsSaving(false);
      }
    },
    [refreshSiteData]
  );

  return { settings, setSettings, isLoading, isSaving, statusMessage, save };
}
