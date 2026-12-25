import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../services/api';

const DEFAULT_SETTINGS = {
  site_name: 'Agency.nv',
  tagline: 'User-first, outcome-driven digital products.',
  contact_email: 'hello@agency.nv',
  contact_phone: '+1 (415) 555-0194',
  address: '548 Market St, San Francisco, CA',
  footer_description:
    'A modern digital agency partnering with startups and enterprises to design, engineer, and scale user-first websites, apps, and platforms.',
  logo_url: '',
};

const SiteContext = createContext({
  settings: DEFAULT_SETTINGS,
  socialLinks: [],
  refreshSite: () => {},
});

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [socialLinks, setSocialLinks] = useState([]);

  const refreshSite = useCallback(async () => {
    try {
      const { data } = await api.get('/site-settings');
      if (data?.settings && typeof data.settings === 'object') {
        setSettings((prev) => ({ ...prev, ...data.settings }));
      }
      if (Array.isArray(data?.social_links)) {
        setSocialLinks(data.social_links);
      }
    } catch {
      // Keep default branding if backend is offline during initial boot
    }
  }, []);

  useEffect(() => {
    refreshSite();
  }, [refreshSite]);

  return (
    <SiteContext.Provider value={{ settings, socialLinks, refreshSite }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  return useContext(SiteContext);
}
