import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Loader2,
  MonitorPlay,
  Package,
  Search,
} from 'lucide-react';
import { BrowserTab, SearchEngineId } from '../types/browser';
import { KNOWN_SITES } from '../data/defaults';
import { Translations } from '../data/i18n';
import {
  SEARCH_ENGINE_ORDER,
  SEARCH_ENGINES,
  detectSearchQueryFromUrl,
  extractDomain,
} from '../utils/url';
import { DeckBackgroundPattern } from './DeckBackgroundPattern';
import { SearchEngineMark, SiteIcon } from './SiteIcon';

interface ReaderPayload {
  url: string;
  title: string;
  description: string;
  heroImage: string | null;
  paragraphs: string[];
  links: { label: string; url: string }[];
  fetchedAt: number;
}

interface SearchResultItem {
  title: string;
  url: string;
  snippet: string;
  source: string;
}

interface WebViewportProps {
  tab: BrowserTab;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onNavigate: (input: string, engineOverride?: SearchEngineId) => void;
  onBackHome: () => void;
  onToggleInlinePreview: () => void;
  onOpenPackagingDrawer: () => void;
  zoomPercent: number;
  trackerShieldEnabled: boolean;
  t: Translations;
}

export const WebViewport: React.FC<WebViewportProps> = ({
  tab,
  isBookmarked,
  onToggleBookmark,
  onNavigate,
  onBackHome,
  onToggleInlinePreview,
  onOpenPackagingDrawer,
  zoomPercent,
  trackerShieldEnabled,
  t,
}) => {
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [readerData, setReaderData] = useState<ReaderPayload | null>(null);
  const [readerError, setReaderError] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);

  const isElectron = typeof window !== 'undefined' && Boolean(window.deckBrowse?.isElectron);
  const domain = extractDomain(tab.url);
  const siteInfo = KNOWN_SITES[domain];
  const detectedSearch = detectSearchQueryFromUrl(tab.url);
  const searchQuery = tab.searchQuery ?? detectedSearch?.query;
  const searchEngineId = tab.searchEngineId ?? detectedSearch?.engineId;

  useEffect(() => {
    if (isElectron || tab.inlinePreview || !tab.url) return;
    let cancelled = false;
    setLoading(true);
    setReaderError(null);
    setReaderData(null);
    setSearchResults([]);

    const run = async () => {
      try {
        if (searchQuery) {
          const resp = await fetch(
            `/api/search?q=${encodeURIComponent(searchQuery)}&engine=${encodeURIComponent(
              searchEngineId ?? SearchEngineId.Google,
            )}`,
          );
          if (!resp.ok) throw new Error('Search unavailable');
          const json = (await resp.json()) as { results?: SearchResultItem[] };
          if (!cancelled) {
            setSearchResults(Array.isArray(json.results) ? json.results : []);
          }
        } else {
          const resp = await fetch(
            `/api/page?url=${encodeURIComponent(tab.url)}&privacy=${trackerShieldEnabled ? '1' : '0'}`,
          );
          if (!resp.ok) throw new Error('Reader unavailable');
          const json = (await resp.json()) as ReaderPayload;
          if (!cancelled) {
            setReaderData(json);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setReaderError(err instanceof Error ? err.message : 'Unable to load inside DeckBrowse');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [tab.url, tab.inlinePreview, isElectron, searchQuery, searchEngineId, trackerShieldEnabled]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(tab.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked
    }
  };

  // Real Chromium <webview> rendering when running inside Electron / SteamOS AppImage
  if (isElectron) {
    return (
      <div className="relative h-full w-full bg-[#050811]">
        {React.createElement('webview', {
          src: tab.url,
          allowpopups: 'true',
          className: 'h-full w-full border-0 bg-white',
        })}
      </div>
    );
  }

  // Optional live embedded iframe mode
  if (tab.inlinePreview) {
    return (
      <div className="flex h-full w-full flex-col bg-[#050811]">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-[#0B132B] px-4 py-2 text-xs text-slate-300">
          <div className="flex min-w-0 items-center gap-2">
            <MonitorPlay className="h-4 w-4 shrink-0 text-[#00D4FF]" aria-hidden="true" />
            <span className="truncate font-mono">{tab.url}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleInlinePreview}
              className="cursor-pointer rounded-lg bg-[#1C2541] px-2.5 py-1 font-medium text-slate-200 hover:bg-[#243054] whitespace-nowrap"
            >
              {t.exitFrame}
            </button>
            <a
              href={tab.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 rounded-lg bg-[#3A86FF] px-2.5 py-1 font-semibold text-white hover:bg-[#00D4FF] hover:text-[#050811] whitespace-nowrap"
            >
              <span>{t.openInBrowser}</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>
        <iframe
          src={tab.url}
          title={tab.title}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          className="h-full w-full flex-1 border-0 bg-white"
        />
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col overflow-y-auto deck-scroll">
      <DeckBackgroundPattern />

      <div
        className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-6 sm:px-8 animate-deck-fade-in"
        style={{ fontSize: `${Math.max(85, Math.min(125, zoomPercent))}%` }}
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-400 transition-colors hover:text-[#00D4FF]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.backToSpeedDial}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyUrl}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0B132B]/90 px-2.5 py-1.5 text-xs font-medium text-slate-300 ring-1 ring-white/10 hover:bg-[#1C2541] hover:text-[#00D4FF]"
              aria-label={t.copyUrl}
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? t.copied : t.copyUrl}</span>
            </button>
            <button
              type="button"
              onClick={onToggleBookmark}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                isBookmarked
                  ? 'bg-[#00D4FF]/20 text-[#00D4FF] ring-1 ring-[#00D4FF]/50'
                  : 'bg-[#0B132B]/90 text-slate-300 ring-1 ring-white/10 hover:bg-[#1C2541]'
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              <span className="hidden sm:inline">{isBookmarked ? t.bookmarked : t.bookmarkPage}</span>
            </button>
            <button
              type="button"
              onClick={onToggleInlinePreview}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#0B132B]/90 px-2.5 py-1.5 text-xs font-medium text-slate-300 ring-1 ring-white/10 hover:bg-[#1C2541]"
            >
              <MonitorPlay className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t.tryInlineFrame}</span>
            </button>
            <a
              href={tab.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1C2541] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-[#3A86FF] hover:text-white whitespace-nowrap"
            >
              <span className="hidden sm:inline">{t.openExternal}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Main In-App Browser Panel */}
        <div className="rounded-2xl bg-[#0B132B]/94 p-5 shadow-2xl ring-1 ring-[#3A86FF]/25 backdrop-blur-md sm:p-7">
          {/* Header */}
          <div className="flex items-start gap-4 border-b border-white/10 pb-5">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ring-1 ring-white/10"
              style={{ backgroundColor: `${siteInfo?.accentHex ?? '#00D4FF'}18` }}
            >
              {searchEngineId ? (
                <SearchEngineMark engineId={searchEngineId} className="h-8 w-8" />
              ) : (
                <SiteIcon
                  iconKey={siteInfo?.iconKey ?? ''}
                  label={readerData?.title ?? siteInfo?.title ?? tab.title}
                  accentHex={siteInfo?.accentHex ?? '#00D4FF'}
                  size="lg"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Globe className="h-3.5 w-3.5 shrink-0 text-[#00D4FF]" />
                <span className="truncate font-mono">{tab.url}</span>
              </div>
              <h1 className="mt-1 break-words font-display text-xl font-semibold text-white sm:text-2xl">
                {searchQuery
                  ? `“${searchQuery}”`
                  : readerData?.title || siteInfo?.title || tab.title}
              </h1>
              {(readerData?.description || siteInfo?.description) && !searchQuery && (
                <p className="mt-1.5 text-sm leading-relaxed text-slate-300">
                  {readerData?.description || siteInfo?.description}
                </p>
              )}
            </div>
          </div>

          {/* Search engine quick-switch strip */}
          {searchQuery && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs text-slate-400">{t.tryOtherEngine}:</span>
              {SEARCH_ENGINE_ORDER.map((id) => {
                const cfg = SEARCH_ENGINES[id];
                const isActive = id === searchEngineId;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onNavigate(searchQuery, id)}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all active:scale-95 ${
                      isActive
                        ? 'bg-[#1C2541] text-white ring-1 ring-[#00D4FF]/60'
                        : 'bg-[#050811]/70 text-slate-400 ring-1 ring-white/5 hover:bg-[#1C2541] hover:text-white'
                    }`}
                  >
                    <SearchEngineMark engineId={id} className="h-3.5 w-3.5" />
                    <span>{cfg.name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-300">
              <Loader2 className="h-7 w-7 animate-spin text-[#00D4FF]" />
              <span className="text-sm">{t.loadingPage}</span>
            </div>
          )}

          {/* LIVE IN-APP SEARCH RESULTS */}
          {!loading && searchQuery && (
            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                <Search className="h-3.5 w-3.5 text-[#00D4FF]" />
                <span>{t.liveSearchResults}</span>
              </div>

              {searchResults.length > 0 ? (
                <div className="space-y-2.5">
                  {searchResults.map((res, idx) => (
                    <button
                      key={`${res.url}-${idx}`}
                      type="button"
                      onClick={() => onNavigate(res.url)}
                      className="group block w-full cursor-pointer rounded-xl bg-[#050811]/75 p-4 text-left ring-1 ring-white/5 transition-all hover:-translate-y-0.5 hover:bg-[#1C2541]/85 hover:ring-[#00D4FF]/45"
                    >
                      <div className="truncate font-mono text-[11px] text-[#00D4FF]">
                        {extractDomain(res.url)}
                      </div>
                      <div className="mt-0.5 font-display text-base font-semibold text-white group-hover:text-[#00D4FF]">
                        {res.title}
                      </div>
                      {res.snippet && (
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">
                          {res.snippet}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl bg-[#050811]/70 p-5 text-sm text-slate-300 ring-1 ring-white/5">
                  <p>{t.noSearchResults}</p>
                  <a
                    href={tab.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3A86FF] to-[#00D4FF] px-4 py-2 text-xs font-semibold text-[#050811]"
                  >
                    <span>{t.openInBrowser}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>
          )}

          {/* LIVE IN-APP READER VIEW */}
          {!loading && !searchQuery && readerData && (
            <div className="mt-5 space-y-5">
              {readerData.heroImage && (
                <img
                  src={readerData.heroImage}
                  alt={readerData.title}
                  referrerPolicy="no-referrer"
                  className="max-h-64 w-full rounded-xl object-cover ring-1 ring-white/10"
                />
              )}

              {readerData.paragraphs.length > 0 ? (
                <article className="space-y-3 text-sm leading-relaxed text-slate-200">
                  {readerData.paragraphs.slice(0, 14).map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </article>
              ) : readerData.links.length === 0 ? (
                <p className="text-sm text-slate-400">{t.readerUnavailable}</p>
              ) : null}

              {readerData.links.length > 0 && (
                <div className="border-t border-white/10 pt-5">
                  <div className="mb-3 text-xs font-semibold text-slate-400">
                    {t.linksOnDomain(domain)}
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {readerData.links.slice(0, 12).map((link, idx) => (
                      <button
                        key={`${link.url}-${idx}`}
                        type="button"
                        onClick={() => onNavigate(link.url)}
                        className="group flex cursor-pointer items-center justify-between gap-2 rounded-xl bg-[#050811]/70 px-3.5 py-2.5 text-left text-xs text-slate-200 ring-1 ring-white/5 transition-all hover:bg-[#1C2541] hover:text-[#00D4FF] hover:ring-[#00D4FF]/35"
                      >
                        <span className="truncate font-medium">{link.label}</span>
                        <span className="shrink-0 font-mono text-[10px] text-slate-500">
                          {extractDomain(link.url)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Fallback if reader couldn't fetch */}
          {!loading && !searchQuery && readerError && (
            <div className="mt-5 space-y-4">
              <p className="text-sm leading-relaxed text-slate-300">{t.readerUnavailable}</p>
              {siteInfo && siteInfo.quickLinks.length > 0 && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {siteInfo.quickLinks.map((lnk) => (
                    <button
                      key={lnk.url}
                      type="button"
                      onClick={() => onNavigate(lnk.url)}
                      className="flex cursor-pointer items-center justify-between rounded-xl bg-[#050811]/70 px-4 py-3 text-left text-xs font-medium text-slate-200 ring-1 ring-white/10 hover:bg-[#1C2541] hover:text-[#00D4FF]"
                    >
                      <span>{lnk.label}</span>
                      <Globe className="h-3.5 w-3.5 text-[#00D4FF]" />
                    </button>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap gap-2.5 pt-2">
                <a
                  href={tab.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#3A86FF] to-[#00D4FF] px-4 py-2 text-xs font-semibold text-[#050811]"
                >
                  <span>{t.openInBrowser}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={onOpenPackagingDrawer}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#1C2541] px-4 py-2 text-xs font-medium text-slate-200 hover:bg-[#243054]"
                >
                  <Package className="h-3.5 w-3.5" />
                  <span>SteamOS AppImage</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
