import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import {
  DEFAULT_SITE_CONTENT,
  mergeSiteContent,
  type SiteContent,
} from '../data/siteContentSchema';
import { fetchSiteContent, resolveMediaUrl } from '../utils/apiClient';

interface SiteContentContextValue {
  content: SiteContent;
  loading: boolean;
  refreshContent: () => Promise<void>;
  setContentImmediate: (next: SiteContent) => void;
}

const SiteContentContext = createContext<SiteContentContextValue>({
  content: DEFAULT_SITE_CONTENT,
  loading: false,
  refreshContent: async () => undefined,
  setContentImmediate: () => undefined,
});

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(() =>
    mergeSiteContent(DEFAULT_SITE_CONTENT)
  );
  const [loading, setLoading] = useState<boolean>(true);

  const refreshContent = useCallback(async () => {
    try {
      const live = await fetchSiteContent();
      setContent(live);
    } catch {
      // Fall back silently to defaults if API is unreachable during static render
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  const setContentImmediate = useCallback((next: SiteContent) => {
    setContent(mergeSiteContent(next));
  }, []);

  useEffect(() => {
    const resolvedLogo = resolveMediaUrl(content.company.logoUrl);
    if (!resolvedLogo || (!resolvedLogo.startsWith('/') && !/^https?:\/\//i.test(resolvedLogo))) {
      return;
    }
    let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = resolvedLogo;
  }, [content.company.logoUrl]);

  return (
    <SiteContentContext.Provider
      value={{ content, loading, refreshContent, setContentImmediate }}
    >
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent(): SiteContentContextValue {
  return useContext(SiteContentContext);
}
