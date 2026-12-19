import express, { Request, Response } from 'express';
import dns from 'node:dns/promises';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Security: disable x-powered-by fingerprint
app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

// --------- URL & SSRF Safety Guards ---------
const MAX_FETCH_BYTES = 1_500_000;
const FETCH_TIMEOUT_MS = 7000;
const USER_AGENT =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36 DeckBrowse/1.1';

function isPrivateIp(ip: string): boolean {
  const normalized = ip.toLowerCase().trim();
  if (normalized === '::1' || normalized === '::' || normalized.startsWith('fc') || normalized.startsWith('fd') || normalized.startsWith('fe80:')) {
    return true;
  }
  const v4 = normalized.startsWith('::ffff:') ? normalized.slice(7) : normalized;
  if (!net.isIPv4(v4)) return false;
  const parts = v4.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

async function assertSafePublicUrl(rawUrl: string): Promise<URL> {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Only http and https URLs are allowed');
  }
  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host.endsWith('.localhost')
  ) {
    throw new Error('Blocked local hostname');
  }
  if (net.isIP(host)) {
    if (isPrivateIp(host)) throw new Error('Blocked private IP');
    return parsed;
  }
  const records = await dns.lookup(host, { all: true });
  if (records.length === 0) throw new Error('Host could not be resolved');
  for (const rec of records) {
    if (isPrivateIp(rec.address)) {
      throw new Error('Blocked resolved private address');
    }
  }
  return parsed;
}

async function safeFetchText(rawUrl: string, redirectsLeft = 3): Promise<{ finalUrl: string; text: string; contentType: string }> {
  const safeUrl = await assertSafePublicUrl(rawUrl);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(safeUrl.toString(), {
      method: 'GET',
      redirect: 'manual',
      signal: controller.signal,
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,application/json;q=0.8,*/*;q=0.5',
        'Accept-Language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
      },
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (location && redirectsLeft > 0) {
        const nextUrl = new URL(location, safeUrl).toString();
        return safeFetchText(nextUrl, redirectsLeft - 1);
      }
      throw new Error('Too many redirects');
    }

    const contentType = response.headers.get('content-type') || 'text/html';
    const contentLength = Number(response.headers.get('content-length') || '0');
    if (contentLength > MAX_FETCH_BYTES) {
      throw new Error('Response too large');
    }

    const buf = await response.arrayBuffer();
    const slice = buf.byteLength > MAX_FETCH_BYTES ? buf.slice(0, MAX_FETCH_BYTES) : buf;
    const decoder = new TextDecoder('utf-8', { fatal: false });
    return {
      finalUrl: safeUrl.toString(),
      text: decoder.decode(slice),
      contentType,
    };
  } finally {
    clearTimeout(timer);
  }
}

// --------- Lightweight Safe Text & HTML Extractors ---------
function decodeEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_m, code) => {
      const num = Number(code);
      return Number.isFinite(num) && num > 0 && num < 0x10ffff ? String.fromCodePoint(num) : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => {
      const num = parseInt(hex, 16);
      return Number.isFinite(num) && num > 0 && num < 0x10ffff ? String.fromCodePoint(num) : '';
    });
}

function stripTags(html: string): string {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
      .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function safeResolveHttpUrl(href: string, base: string): string | null {
  try {
    const resolved = new URL(decodeEntities(href.trim()), base);
    if (resolved.protocol !== 'https:' && resolved.protocol !== 'http:') return null;
    return resolved.toString();
  } catch {
    return null;
  }
}

function extractReaderPayload(html: string, finalUrl: string, privacyMode: boolean) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? stripTags(titleMatch[1]).slice(0, 140) : finalUrl;

  const descMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i) ||
    html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i);
  const description = descMatch ? stripTags(descMatch[1]).slice(0, 280) : '';

  const ogImgMatch =
    html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
  const heroImage = ogImgMatch ? safeResolveHttpUrl(ogImgMatch[1], finalUrl) : null;

  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '');

  const paragraphs: string[] = [];
  const pRegex = /<(?:p|h1|h2|h3|li)[^>]*>([\s\S]*?)<\/(?:p|h1|h2|h3|li)>/gi;
  let match: RegExpExecArray | null;
  while ((match = pRegex.exec(cleaned)) !== null && paragraphs.length < 36) {
    const text = stripTags(match[1]);
    if (text.length >= 24 && text.length <= 900 && !paragraphs.includes(text)) {
      if (privacyMode && /cookie|gdpr|advertising|doubleclick|tracking pixel/i.test(text) && text.length < 180) {
        continue;
      }
      paragraphs.push(text);
    }
  }

  const links: { label: string; url: string }[] = [];
  const seenUrls = new Set<string>();
  const aRegex = /<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  while ((match = aRegex.exec(cleaned)) !== null && links.length < 24) {
    const href = safeResolveHttpUrl(match[1], finalUrl);
    if (!href || seenUrls.has(href)) continue;
    if (privacyMode && /(doubleclick|googlesyndication|facebook\.com\/tr|mc\.yandex)/i.test(href)) continue;
    const label = stripTags(match[2]).slice(0, 90);
    if (label.length >= 3) {
      seenUrls.add(href);
      links.push({ label, url: href });
    }
  }

  return {
    url: finalUrl,
    title,
    description,
    heroImage,
    paragraphs,
    links,
    fetchedAt: Date.now(),
  };
}

// --------- API: /api/page (In-App Safe Reader View) ---------
app.get('/api/page', async (req: Request, res: Response) => {
  const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
  const privacyMode = req.query.privacy !== '0';
  if (!rawUrl) {
    res.status(400).json({ error: 'Missing url parameter' });
    return;
  }

  try {
    const { finalUrl, text, contentType } = await safeFetchText(rawUrl);
    if (contentType.includes('application/json')) {
      res.json({
        url: finalUrl,
        title: new URL(finalUrl).hostname,
        description: 'JSON endpoint preview',
        heroImage: null,
        paragraphs: [text.slice(0, 1200)],
        links: [],
        fetchedAt: Date.now(),
      });
      return;
    }
    const payload = extractReaderPayload(text, finalUrl, privacyMode);
    res.json(payload);
  } catch (err) {
    res.status(502).json({
      error: err instanceof Error ? err.message : 'Unable to fetch page',
      url: rawUrl,
    });
  }
});

// --------- API: /api/search (In-App Multi-Engine Search Results) ---------
app.get('/api/search', async (req: Request, res: Response) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 200) : '';
  const engine = typeof req.query.engine === 'string' ? req.query.engine.toLowerCase() : 'duckduckgo';
  if (!q) {
    res.status(400).json({ error: 'Missing search query' });
    return;
  }

  const results: { title: string; url: string; snippet: string; source: string }[] = [];

  try {
    // Primary live web search via DuckDuckGo HTML endpoint (clean, no API key required)
    const ddgUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`;
    const { text } = await safeFetchText(ddgUrl);
    const blockRegex = /<div class="result__body">([\s\S]*?)<\/div>\s*<\/div>/gi;
    let block: RegExpExecArray | null;
    while ((block = blockRegex.exec(text)) !== null && results.length < 12) {
      const inner = block[1];
      const linkMatch = inner.match(/class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
      const snippetMatch = inner.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/(?:a|div)>/i);
      if (!linkMatch) continue;
      let targetUrl = decodeEntities(linkMatch[1]);
      if (targetUrl.includes('uddg=')) {
        try {
          const parsed = new URL(targetUrl, 'https://duckduckgo.com');
          const real = parsed.searchParams.get('uddg');
          if (real) targetUrl = decodeURIComponent(real);
        } catch {
          // keep original
        }
      }
      const safeTarget = safeResolveHttpUrl(targetUrl, 'https://duckduckgo.com');
      if (!safeTarget) continue;
      const title = stripTags(linkMatch[2]).slice(0, 120);
      const snippet = snippetMatch ? stripTags(snippetMatch[1]).slice(0, 260) : '';
      if (title) {
        results.push({
          title,
          url: safeTarget,
          snippet,
          source: engine,
        });
      }
    }
  } catch {
    // Fallback below if outbound search endpoint is blocked
  }

  res.json({
    query: q,
    engine,
    results,
    live: results.length > 0,
  });
});

// --------- API: /api/news (Live SteamDeckBase.org News Feed) ---------
let newsCache: { ts: number; items: { title: string; url: string; date: string; excerpt: string; source: string }[]; live: boolean } | null = null;

app.get('/api/news', async (_req: Request, res: Response) => {
  if (newsCache && Date.now() - newsCache.ts < 10 * 60 * 1000) {
    res.json(newsCache);
    return;
  }

  const parsedItems: { title: string; url: string; date: string; excerpt: string; source: string }[] = [];

  try {
    // Try RSS / WordPress feed first, then homepage HTML
    let fetched = '';
    try {
      const feed = await safeFetchText('https://steamdeckbase.org/feed/');
      fetched = feed.text;
    } catch {
      const page = await safeFetchText('https://steamdeckbase.org/');
      fetched = page.text;
    }

    if (fetched.includes('<item>')) {
      const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
      let m: RegExpExecArray | null;
      while ((m = itemRegex.exec(fetched)) !== null && parsedItems.length < 8) {
        const xml = m[1];
        const title = stripTags((xml.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
        const link = safeResolveHttpUrl((xml.match(/<link[^>]*>([\s\S]*?)<\/link>/i) || [])[1] || '', 'https://steamdeckbase.org');
        const pubDateRaw = stripTags((xml.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i) || [])[1] || '');
        const desc = stripTags((xml.match(/<description[^>]*>([\s\S]*?)<\/description>/i) || [])[1] || '').slice(0, 180);
        if (title && link) {
          parsedItems.push({
            title,
            url: link,
            date: pubDateRaw ? pubDateRaw.slice(0, 16) : 'SteamDeckBase',
            excerpt: desc,
            source: 'steamdeckbase.org',
          });
        }
      }
    }

    if (parsedItems.length === 0) {
      const articleRegex = /<a[^>]+href=["'](https?:\/\/steamdeckbase\.org\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
      const seen = new Set<string>();
      let m: RegExpExecArray | null;
      while ((m = articleRegex.exec(fetched)) !== null && parsedItems.length < 8) {
        const url = safeResolveHttpUrl(m[1], 'https://steamdeckbase.org');
        const title = stripTags(m[2]);
        if (!url || seen.has(url) || title.length < 18 || title.length > 140) continue;
        if (/(\/category\/|\/tag\/|\/page\/|\/author\/|#)/i.test(url)) continue;
        seen.add(url);
        parsedItems.push({
          title,
          url,
          date: 'steamdeckbase.org',
          excerpt: 'Open inside DeckBrowse to read the full Steam Deck article and guide.',
          source: 'steamdeckbase.org',
        });
      }
    }
  } catch {
    // Graceful fallback handled below
  }

  const payload = {
    ts: Date.now(),
    live: parsedItems.length > 0,
    items: parsedItems,
  };
  if (parsedItems.length > 0) {
    newsCache = payload;
  }
  res.json(payload);
});

// --------- API: /api/steam/featured (Public Steam Store Specials & New Releases) ---------
interface SteamFeaturedItem {
  id: number;
  name: string;
  discountPercent: number;
  originalPrice: string;
  finalPrice: string;
  imageUrl: string;
  storeUrl: string;
  platforms: string;
}

const steamCache: Record<string, { ts: number; specials: SteamFeaturedItem[]; newReleases: SteamFeaturedItem[]; live: boolean }> = {};

app.get('/api/steam/featured', async (req: Request, res: Response) => {
  const lang = req.query.lang === 'ru' ? 'ru' : 'en';
  const cached = steamCache[lang];
  if (cached && Date.now() - cached.ts < 10 * 60 * 1000) {
    res.json(cached);
    return;
  }

  const steamLang = lang === 'ru' ? 'russian' : 'english';
  const cc = lang === 'ru' ? 'KZ' : 'US';

  try {
    const apiUrl = `https://store.steampowered.com/api/featuredcategories/?cc=${cc}&l=${steamLang}`;
    const { text } = await safeFetchText(apiUrl);
    const data = JSON.parse(text) as {
      specials?: { items?: Array<Record<string, unknown>> };
      new_releases?: { items?: Array<Record<string, unknown>> };
    };

    const formatPrice = (cents: number, currency: string) => {
      if (!cents) return lang === 'ru' ? 'Бесплатно' : 'Free';
      const val = (cents / 100).toFixed(2);
      if (currency === 'USD') return `$${val}`;
      if (currency === 'KZT') return `${Math.round(cents / 100)} ₸`;
      if (currency === 'EUR') return `€${val}`;
      return `${val} ${currency}`;
    };

    const mapItem = (raw: Record<string, unknown>): SteamFeaturedItem | null => {
      const id = Number(raw.id);
      const name = typeof raw.name === 'string' ? raw.name : '';
      if (!id || !name) return null;
      const currency = typeof raw.currency === 'string' ? raw.currency : 'USD';
      const original = Number(raw.original_price || 0);
      const final = Number(raw.final_price || 0);
      const img =
        typeof raw.large_capsule_image === 'string'
          ? raw.large_capsule_image
          : typeof raw.header_image === 'string'
            ? raw.header_image
            : `https://cdn.akamai.steamstatic.com/steam/apps/${id}/header.jpg`;
      return {
        id,
        name,
        discountPercent: Number(raw.discount_percent || 0),
        originalPrice: formatPrice(original || final, currency),
        finalPrice: formatPrice(final, currency),
        imageUrl: img,
        storeUrl: `https://store.steampowered.com/app/${id}/`,
        platforms: raw.linux_available ? 'SteamOS / Linux' : 'Proton Ready',
      };
    };

    const dedupeById = (items: SteamFeaturedItem[], limit: number): SteamFeaturedItem[] => {
      const seen = new Set<number>();
      const out: SteamFeaturedItem[] = [];
      for (const item of items) {
        if (seen.has(item.id)) continue;
        seen.add(item.id);
        out.push(item);
        if (out.length >= limit) break;
      }
      return out;
    };

    const specials = dedupeById(
      (data.specials?.items ?? []).map(mapItem).filter((x): x is SteamFeaturedItem => Boolean(x)),
      6,
    );
    const newReleases = dedupeById(
      (data.new_releases?.items ?? []).map(mapItem).filter((x): x is SteamFeaturedItem => Boolean(x)),
      4,
    );

    const payload = { ts: Date.now(), specials, newReleases, live: specials.length > 0 || newReleases.length > 0 };
    if (payload.live) steamCache[lang] = payload;
    res.json(payload);
  } catch {
    res.json({ ts: Date.now(), specials: [], newReleases: [], live: false });
  }
});

// --------- Vite Middleware (Dev) or Static Dist (Prod) ---------
async function start() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DeckBrowse server listening on http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
