import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_HERO_BANNER, DEFAULT_SITE_SETTINGS } from '@/config/business';
import { fetchActiveHeroBanners, fetchSiteSettings } from '@/services/publicService';
import type { HeroBanner, SiteSettings } from '@/types/database';

interface SiteDataContextValue {
  settings: SiteSettings;
  heroBanners: HeroBanner[];
  isLoading: boolean;
  refreshSiteData: () => Promise<void>;
}

const SiteDataContext = createContext<SiteDataContextValue>({
  settings: DEFAULT_SITE_SETTINGS,
  heroBanners: [DEFAULT_HERO_BANNER],
  isLoading: true,
  refreshSiteData: async () => undefined,
});

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [heroBanners, setHeroBanners] = useState<HeroBanner[]>([DEFAULT_HERO_BANNER]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSiteData = useCallback(async () => {
    try {
      const [loadedSettings, loadedBanners] = await Promise.all([
        fetchSiteSettings(),
        fetchActiveHeroBanners(),
      ]);
      setSettings(loadedSettings);
      setHeroBanners(loadedBanners);

      // Update dynamic favicon if configured in admin
      if (loadedSettings.favicon_url) {
        const iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
        if (iconLink) {
          iconLink.href = loadedSettings.favicon_url;
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSiteData();
  }, [refreshSiteData]);

  return (
    <SiteDataContext.Provider value={{ settings, heroBanners, isLoading, refreshSiteData }}>
      {children}
    </SiteDataContext.Provider>
  );
}

export function useSiteData() {
  return useContext(SiteDataContext);
}
