import { SearchEngineConfig, SearchEngineId } from '../types/browser';

export const SEARCH_ENGINES: Record<SearchEngineId, SearchEngineConfig> = {
  [SearchEngineId.Google]: {
    id: SearchEngineId.Google,
    name: 'Google',
    shortLabel: 'Google',
    searchUrlTemplate: 'https://www.google.com/search?q=%s',
    homeUrl: 'https://www.google.com',
    accentColor: '#3A86FF',
    placeholder: 'Search with Google or enter a URL...',
  },
  [SearchEngineId.Yandex]: {
    id: SearchEngineId.Yandex,
    name: 'Yandex',
    shortLabel: 'Yandex',
    searchUrlTemplate: 'https://yandex.com/search/?text=%s',
    homeUrl: 'https://yandex.com',
    accentColor: '#FF4D4D',
    placeholder: 'Search with Yandex or enter a URL...',
  },
  [SearchEngineId.DuckDuckGo]: {
    id: SearchEngineId.DuckDuckGo,
    name: 'DuckDuckGo',
    shortLabel: 'DDG',
    searchUrlTemplate: 'https://duckduckgo.com/?q=%s',
    homeUrl: 'https://duckduckgo.com',
    accentColor: '#00D4FF',
    placeholder: 'Search privately with DuckDuckGo or enter a URL...',
  },
};

export const SEARCH_ENGINE_ORDER: SearchEngineId[] = [
  SearchEngineId.Google,
  SearchEngineId.Yandex,
  SearchEngineId.DuckDuckGo,
];

const BLOCKED_PROTOCOLS = ['javascript:', 'vbscript:', 'data:', 'file:', 'blob:'];
const DOMAIN_PATTERN = /^(?:localhost(?::\d{1,5})?|(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,})(?:[/?#].*)?$/i;
const IPV4_PATTERN = /^(?:\d{1,3}\.){3}\d{1,3}(?::\d{1,5})?(?:[/?#].*)?$/;

export function isUnsafeProtocol(raw: string): boolean {
  const lowered = raw.trim().toLowerCase();
  return BLOCKED_PROTOCOLS.some((proto) => lowered.startsWith(proto));
}

export function sanitizeExternalUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || isUnsafeProtocol(trimmed)) {
    return null;
  }

  let candidate = trimmed;
  if (!/^https?:\/\//i.test(candidate)) {
    if (DOMAIN_PATTERN.test(candidate) || IPV4_PATTERN.test(candidate)) {
      const protocol = candidate.startsWith('localhost') || IPV4_PATTERN.test(candidate) ? 'http://' : 'https://';
      candidate = `${protocol}${candidate}`;
    } else {
      return null;
    }
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function buildSearchUrl(query: string, engineId: SearchEngineId): string {
  const engine = SEARCH_ENGINES[engineId] ?? SEARCH_ENGINES[SearchEngineId.Google];
  return engine.searchUrlTemplate.replace('%s', encodeURIComponent(query.trim()));
}

export interface ResolvedNavigation {
  kind: 'speed-dial' | 'url' | 'search' | 'blocked';
  url: string;
  title: string;
  searchQuery?: string;
  searchEngineId?: SearchEngineId;
  error?: string;
}

export function resolveOmniboxInput(rawInput: string, engineId: SearchEngineId): ResolvedNavigation {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      kind: 'speed-dial',
      url: '',
      title: 'Speed Dial',
    };
  }

  if (isUnsafeProtocol(trimmed)) {
    return {
      kind: 'blocked',
      url: '',
      title: 'Blocked Address',
      error: 'For safety, only http:// and https:// web addresses are allowed.',
    };
  }

  const hasExplicitScheme = /^https?:\/\//i.test(trimmed);
  const looksLikeUrl =
    hasExplicitScheme ||
    (!/\s/.test(trimmed) && (DOMAIN_PATTERN.test(trimmed) || IPV4_PATTERN.test(trimmed)));

  if (looksLikeUrl) {
    const safeUrl = sanitizeExternalUrl(trimmed);
    if (safeUrl) {
      return {
        kind: 'url',
        url: safeUrl,
        title: inferTitleFromUrl(safeUrl),
      };
    }
  }

  const engine = SEARCH_ENGINES[engineId] ?? SEARCH_ENGINES[SearchEngineId.Google];
  return {
    kind: 'search',
    url: buildSearchUrl(trimmed, engineId),
    title: `${trimmed} — ${engine.name}`,
    searchQuery: trimmed,
    searchEngineId: engineId,
  };
}

export function extractDomain(url: string): string {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./i, '');
  } catch {
    return url.replace(/^https?:\/\/(?:www\.)?/i, '').split('/')[0] || '';
  }
}

export function inferTitleFromUrl(url: string): string {
  const domain = extractDomain(url);
  if (!domain) return 'New Tab';
  const known: Record<string, string> = {
    'youtube.com': 'YouTube',
    'steamdb.info': 'SteamDB',
    'protondb.com': 'ProtonDB',
    'reddit.com': 'Reddit',
    'twitch.tv': 'Twitch',
    'rutracker.org': 'RuTracker',
    'google.com': 'Google Search',
    'yandex.com': 'Yandex Search',
    'yandex.ru': 'Yandex Search',
    'duckduckgo.com': 'DuckDuckGo',
    'store.steampowered.com': 'Steam Store',
    'gamingonlinux.com': 'GamingOnLinux',
    'wikipedia.org': 'Wikipedia',
    'en.wikipedia.org': 'Wikipedia',
    'github.com': 'GitHub',
  };
  if (known[domain]) return known[domain];
  const base = domain.split('.')[0] ?? domain;
  return base.charAt(0).toUpperCase() + base.slice(1);
}

export function detectSearchQueryFromUrl(url: string): { query: string; engineId: SearchEngineId } | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./i, '');
    if (host.includes('google.') && parsed.pathname.startsWith('/search')) {
      const q = parsed.searchParams.get('q');
      if (q) return { query: q, engineId: SearchEngineId.Google };
    }
    if (host.includes('yandex.') && parsed.pathname.startsWith('/search')) {
      const q = parsed.searchParams.get('text');
      if (q) return { query: q, engineId: SearchEngineId.Yandex };
    }
    if (host.includes('duckduckgo.com')) {
      const q = parsed.searchParams.get('q');
      if (q) return { query: q, engineId: SearchEngineId.DuckDuckGo };
    }
  } catch {
    return null;
  }
  return null;
}

export function validateTileInput(title: string, rawUrl: string): {
  valid: boolean;
  sanitizedUrl?: string;
  cleanTitle?: string;
  errors: { title?: string; url?: string };
} {
  const errors: { title?: string; url?: string } = {};
  const cleanTitle = title.trim();
  if (!cleanTitle) {
    errors.title = 'Enter a site name.';
  } else if (cleanTitle.length > 32) {
    errors.title = 'Keep the site name under 32 characters.';
  }

  const trimmedUrl = rawUrl.trim();
  if (!trimmedUrl) {
    errors.url = 'Enter a valid web address (e.g. store.steampowered.com).';
  } else if (isUnsafeProtocol(trimmedUrl)) {
    errors.url = 'Only http:// and https:// URLs are supported.';
  } else {
    const sanitized = sanitizeExternalUrl(trimmedUrl);
    if (!sanitized) {
      errors.url = 'Enter a valid domain or URL (e.g. protondb.com).';
    } else if (!errors.title) {
      return {
        valid: true,
        sanitizedUrl: sanitized,
        cleanTitle,
        errors: {},
      };
    }
  }

  return { valid: false, errors };
}

export function getInitials(label: string): string {
  const words = label.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0] ?? ''}${words[1][0] ?? ''}`.toUpperCase();
}
