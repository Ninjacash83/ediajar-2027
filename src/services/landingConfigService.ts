import { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { DEFAULT_LANDING_CONFIG, type LandingCmsConfig } from '@/data/ediajarData';

const LOCAL_CACHE_KEY = 'ediajar_landing_cms_config_v1';
const CONFIG_EVENT = 'ediajar-landing-config-updated';

function mergeWithDefaults(partial: Partial<LandingCmsConfig> | null | undefined): LandingCmsConfig {
  if (!partial || typeof partial !== 'object') return DEFAULT_LANDING_CONFIG;
  return {
    ...DEFAULT_LANDING_CONFIG,
    ...partial,
    promoBanner: { ...DEFAULT_LANDING_CONFIG.promoBanner, ...(partial.promoBanner || {}) },
    hero: { ...DEFAULT_LANDING_CONFIG.hero, ...(partial.hero || {}) },
    pricing: {
      ...DEFAULT_LANDING_CONFIG.pricing,
      ...(partial.pricing || {}),
      whatsappHighlight: {
        ...DEFAULT_LANDING_CONFIG.pricing.whatsappHighlight,
        ...(partial.pricing?.whatsappHighlight || {}),
      },
      calculator: {
        ...DEFAULT_LANDING_CONFIG.pricing.calculator,
        ...(partial.pricing?.calculator || {}),
      },
    },
    mobileApp: { ...DEFAULT_LANDING_CONFIG.mobileApp, ...(partial.mobileApp || {}) },
    about: { ...DEFAULT_LANDING_CONFIG.about, ...(partial.about || {}) },
    global: { ...DEFAULT_LANDING_CONFIG.global, ...(partial.global || {}) },
    sections: Array.isArray(partial.sections) && partial.sections.length > 0 ? partial.sections : DEFAULT_LANDING_CONFIG.sections,
    moduleCategories: Array.isArray(partial.moduleCategories) && partial.moduleCategories.length > 0 ? partial.moduleCategories : DEFAULT_LANDING_CONFIG.moduleCategories,
    schoolTemplates: Array.isArray(partial.schoolTemplates) && partial.schoolTemplates.length > 0 ? partial.schoolTemplates : DEFAULT_LANDING_CONFIG.schoolTemplates,
    articles: Array.isArray(partial.articles) ? partial.articles : DEFAULT_LANDING_CONFIG.articles,
    videos: Array.isArray(partial.videos) ? partial.videos : DEFAULT_LANDING_CONFIG.videos,
    faqs: Array.isArray(partial.faqs) ? partial.faqs : DEFAULT_LANDING_CONFIG.faqs,
  };
}

export function readCachedLandingConfig(): LandingCmsConfig {
  if (typeof window === 'undefined') return DEFAULT_LANDING_CONFIG;
  try {
    const raw = window.localStorage.getItem(LOCAL_CACHE_KEY);
    if (!raw) return DEFAULT_LANDING_CONFIG;
    return mergeWithDefaults(JSON.parse(raw) as Partial<LandingCmsConfig>);
  } catch {
    return DEFAULT_LANDING_CONFIG;
  }
}

export async function loadLandingConfig(): Promise<LandingCmsConfig> {
  try {
    const list = await base44.entities.LandingCmsConfig.list();
    if (Array.isArray(list) && list.length > 0) {
      const merged = mergeWithDefaults(list[0] as Partial<LandingCmsConfig>);
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(merged));
      }
      return merged;
    }
  } catch {
    // Fall back to local cache / default seed
  }
  return readCachedLandingConfig();
}

export async function saveLandingConfig(config: LandingCmsConfig): Promise<LandingCmsConfig> {
  const merged = mergeWithDefaults(config);
  let saved = merged;

  try {
    const existing = await base44.entities.LandingCmsConfig.list().catch(() => []);
    const first = Array.isArray(existing) ? existing[0] : null;
    if (first?.id) {
      const updated = await base44.entities.LandingCmsConfig.update(first.id, merged);
      saved = mergeWithDefaults({ ...merged, id: updated?.id || first.id });
    } else {
      const created = await base44.entities.LandingCmsConfig.create(merged);
      saved = mergeWithDefaults({ ...merged, id: created?.id });
    }
  } catch {
    // Persist in local cache even if backend is offline
  }

  if (typeof window !== 'undefined') {
    window.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(saved));
    window.dispatchEvent(new CustomEvent(CONFIG_EVENT, { detail: saved }));
  }
  return saved;
}

export async function resetLandingConfig(): Promise<LandingCmsConfig> {
  const reset = mergeWithDefaults(DEFAULT_LANDING_CONFIG);
  return saveLandingConfig(reset);
}

export function useLandingConfig(): {
  config: LandingCmsConfig;
  loading: boolean;
  refresh: () => Promise<void>;
} {
  const [config, setConfig] = useState<LandingCmsConfig>(() => readCachedLandingConfig());
  const [loading, setLoading] = useState<boolean>(true);

  const refresh = async () => {
    const fresh = await loadLandingConfig();
    setConfig(fresh);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
    const onUpdate = (ev: Event) => {
      const custom = ev as CustomEvent<LandingCmsConfig>;
      if (custom.detail) {
        setConfig(mergeWithDefaults(custom.detail));
      } else {
        setConfig(readCachedLandingConfig());
      }
    };
    window.addEventListener(CONFIG_EVENT, onUpdate);
    window.addEventListener('storage', onUpdate);
    return () => {
      window.removeEventListener(CONFIG_EVENT, onUpdate);
      window.removeEventListener('storage', onUpdate);
    };
  }, []);

  return { config, loading, refresh };
}
