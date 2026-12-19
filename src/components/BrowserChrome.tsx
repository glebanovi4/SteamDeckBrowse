import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Home,
  Keyboard,
  Lock,
  Maximize2,
  Minimize2,
  Plus,
  RotateCw,
  Search,
  X,
} from 'lucide-react';
import { BrowserTab, SearchEngineId } from '../types/browser';
import { KNOWN_SITES } from '../data/defaults';
import { SEARCH_ENGINE_ORDER, SEARCH_ENGINES, extractDomain } from '../utils/url';
import { Translations } from '../data/i18n';
import { SearchEngineMark, SiteIcon } from './SiteIcon';

interface BrowserChromeProps {
  tabs: BrowserTab[];
  activeTabId: string;
  activeTab: BrowserTab;
  onSelectTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  onNewTab: () => void;
  canBack: boolean;
  canForward: boolean;
  onBack: () => void;
  onForward: () => void;
  onReload: () => void;
  onHome: () => void;
  omniboxValue: string;
  onOmniboxChange: (val: string) => void;
  onOmniboxSubmit: (val: string) => void;
  omniboxInputRef: React.RefObject<HTMLInputElement | null>;
  onFocusOmniboxTarget: () => void;
  searchEngine: SearchEngineId;
  onCycleSearchEngine: () => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  zoomPercent: number;
  onAdjustZoom: (delta: number) => void;
  isKeyboardOpen: boolean;
  onToggleKeyboard: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  reopenAvailable: boolean;
  onReopenClosedTab: () => void;
  compactTabs: boolean;
  t: Translations;
}

export const BrowserChrome: React.FC<BrowserChromeProps> = ({
  tabs,
  activeTabId,
  activeTab,
  onSelectTab,
  onCloseTab,
  onNewTab,
  canBack,
  canForward,
  onBack,
  onForward,
  onReload,
  onHome,
  omniboxValue,
  onOmniboxChange,
  onOmniboxSubmit,
  omniboxInputRef,
  onFocusOmniboxTarget,
  searchEngine,
  onCycleSearchEngine,
  isBookmarked,
  onToggleBookmark,
  zoomPercent,
  onAdjustZoom,
  isKeyboardOpen,
  onToggleKeyboard,
  isFullscreen,
  onToggleFullscreen,
  reopenAvailable,
  onReopenClosedTab,
  compactTabs,
  t,
}) => {
  const activeEngine = SEARCH_ENGINES[searchEngine];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onOmniboxSubmit(omniboxValue);
  };

  const navBtnClass = (enabled: boolean) =>
    `flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-150 ${
      enabled
        ? 'cursor-pointer text-slate-300 hover:bg-[#1C2541] hover:text-[#00D4FF] active:scale-95'
        : 'cursor-not-allowed text-slate-600'
    }`;

  return (
    <header className="deck-shell-bg shrink-0 border-b border-white/10 bg-[#070C1B]">
      {/* Tab Strip */}
      <div className="flex items-end gap-1.5 px-2.5 pt-2">
        <div
          className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto hide-scrollbar pb-1"
          role="tablist"
          aria-label="Browser tabs"
        >
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabId;
            const domain = extractDomain(tab.url);
            const known = KNOWN_SITES[domain];
            return (
              <div
                key={tab.id}
                className={`group flex ${compactTabs ? 'h-8 max-w-[165px] min-w-[96px]' : 'h-9 max-w-[210px] min-w-[120px]'} shrink-0 items-center gap-2 rounded-xl px-2.5 transition-all duration-150 ${
                  isActive
                    ? 'bg-[#1C2541] text-white ring-1 ring-[#00D4FF]/50 shadow-[0_0_16px_rgba(0,212,255,0.14)]'
                    : 'bg-[#0B132B]/70 text-slate-400 hover:bg-[#1C2541]/60 hover:text-slate-200'
                }`}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectTab(tab.id)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left text-xs font-medium"
                >
                  <span className="shrink-0">
                    {tab.url ? (
                      known ? (
                        <SiteIcon iconKey={known.iconKey} accentHex={known.accentHex} size="sm" />
                      ) : tab.searchEngineId ? (
                        <SearchEngineMark engineId={tab.searchEngineId} className="h-3.5 w-3.5" />
                      ) : (
                        <Search className="h-3.5 w-3.5 text-[#00D4FF]" aria-hidden="true" />
                      )
                    ) : (
                      <Home className="h-3.5 w-3.5 text-[#00D4FF]" aria-hidden="true" />
                    )}
                  </span>
                  <span className="truncate">{tab.url ? tab.title : t.speedDial}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCloseTab(tab.id)}
                  className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-500 opacity-70 transition-colors hover:bg-white/10 hover:text-white hover:opacity-100"
                  aria-label={`Close tab ${tab.title}`}
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            );
          })}

          <button
            type="button"
            onClick={onNewTab}
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-400 transition-all hover:bg-[#1C2541] hover:text-[#00D4FF] active:scale-95"
            aria-label={t.newTab}
            title={`${t.newTab} (X / Ctrl+T)`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {reopenAvailable && (
          <button
            type="button"
            onClick={onReopenClosedTab}
            className="mb-1 hidden cursor-pointer items-center rounded-lg px-2 py-1 text-[11px] font-medium text-slate-400 transition-colors hover:bg-[#1C2541] hover:text-[#00D4FF] sm:flex whitespace-nowrap shrink-0"
            title={`${t.reopenTab} (Ctrl+Shift+T)`}
          >
            {t.reopenTab}
          </button>
        )}
      </div>

      {/* Navigation & Omnibox Row */}
      <div className="flex items-center gap-2 px-2.5 pb-2.5 pt-1">
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={onBack}
            disabled={!canBack}
            className={navBtnClass(canBack)}
            aria-label={t.back}
            title={`${t.back} (B / Alt+Left)`}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onForward}
            disabled={!canForward}
            className={navBtnClass(canForward)}
            aria-label={t.forward}
            title={`${t.forward} (Alt+Right)`}
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onReload}
            className={navBtnClass(true)}
            aria-label={t.reload}
            title={`${t.reload} (R3 / Ctrl+R)`}
          >
            <RotateCw
              className={`h-4 w-4 ${activeTab.isLoading ? 'animate-spin text-[#00D4FF]' : ''}`}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            onClick={onHome}
            className={navBtnClass(true)}
            aria-label={t.home}
            title={t.speedDial}
          >
            <Home className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Smart Omnibox */}
        <form
          onSubmit={handleSubmit}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-xl bg-[#050811] px-2 py-1 ring-1 ring-white/10 transition-all focus-within:ring-[#00D4FF]/65 focus-within:shadow-[0_0_20px_rgba(0,212,255,0.14)]"
        >
          <button
            type="button"
            onClick={onCycleSearchEngine}
            className="flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-[#0B132B] px-2 text-xs font-medium text-slate-200 ring-1 ring-white/10 transition-all hover:bg-[#1C2541] hover:text-white active:scale-95"
            aria-label={`Active search engine: ${activeEngine.name}. Click to switch`}
            title={`Switch search engine (${SEARCH_ENGINE_ORDER.map((id) => SEARCH_ENGINES[id].name).join(' / ')})`}
          >
            <SearchEngineMark engineId={searchEngine} className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{activeEngine.shortLabel}</span>
          </button>

          {activeTab.url.startsWith('https://') && (
            <Lock className="hidden h-3.5 w-3.5 shrink-0 text-emerald-400 sm:block" aria-hidden="true" />
          )}

          <label htmlFor="omnibox-input" className="sr-only">
            Address bar and search
          </label>
          <input
            ref={omniboxInputRef}
            id="omnibox-input"
            type="text"
            value={omniboxValue}
            onChange={(e) => onOmniboxChange(e.target.value)}
            onFocus={onFocusOmniboxTarget}
            placeholder={t.searchPlaceholder(activeEngine.name)}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent py-1 font-mono text-xs text-slate-100 placeholder:font-sans placeholder:text-slate-500 focus:outline-none sm:text-sm"
          />

          <button
            type="button"
            onClick={onToggleBookmark}
            disabled={!activeTab.url}
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
              activeTab.url
                ? isBookmarked
                  ? 'cursor-pointer text-[#00D4FF] hover:bg-[#1C2541]'
                  : 'cursor-pointer text-slate-400 hover:bg-[#1C2541] hover:text-white'
                : 'cursor-not-allowed text-slate-700'
            }`}
            aria-label={isBookmarked ? t.bookmarked : t.bookmarkPage}
          >
            <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>
        </form>

        {/* Display Zoom, Virtual Keyboard & Fullscreen */}
        <div className="hidden items-center gap-1 sm:flex shrink-0">
          <button
            type="button"
            onClick={() => onAdjustZoom(-5)}
            className="flex h-8 cursor-pointer items-center justify-center rounded-lg px-2 font-mono text-xs text-slate-400 hover:bg-[#1C2541] hover:text-white tabular-nums"
            aria-label={`Zoom level ${zoomPercent}%`}
            title="Zoom out (L2)"
          >
            {zoomPercent}%
          </button>
          <button
            type="button"
            onClick={onToggleKeyboard}
            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl transition-all active:scale-95 ${
              isKeyboardOpen
                ? 'bg-[#00D4FF]/20 text-[#00D4FF] ring-1 ring-[#00D4FF]/45'
                : 'text-slate-300 hover:bg-[#1C2541] hover:text-[#00D4FF]'
            }`}
            aria-label={t.keyboard}
            aria-pressed={isKeyboardOpen}
            title={`${t.keyboard} (View / Ctrl+K)`}
          >
            <Keyboard className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleFullscreen}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-slate-300 transition-all hover:bg-[#1C2541] hover:text-[#00D4FF] active:scale-95"
            aria-label={isFullscreen ? t.exitFullscreen : t.fullscreen}
            title="Fullscreen (L3 / F11)"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
