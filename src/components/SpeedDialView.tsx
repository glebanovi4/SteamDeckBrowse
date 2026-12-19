import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  Cpu,
  Flame,
  Gamepad2,
  Keyboard,
  Newspaper,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Tag,
  Trash2,
} from 'lucide-react';
import {
  AppLanguage,
  FreeGameItem,
  HomebrewRomItem,
  NewsArticle,
  SearchEngineId,
  SpeedDialTile,
  SteamDealItem,
} from '../types/browser';
import {
  DECK_LOGO_SRC,
  FREE_OPENSOURCE_GAMES,
  HOMEBREW_ROMS_AND_EMULATORS,
} from '../data/defaults';
import { Translations } from '../data/i18n';
import { SEARCH_ENGINE_ORDER, SEARCH_ENGINES, extractDomain } from '../utils/url';
import { DeckBackgroundPattern } from './DeckBackgroundPattern';
import { SearchEngineMark, SiteIcon } from './SiteIcon';

interface SpeedDialViewProps {
  language: AppLanguage;
  t: Translations;
  searchEngine: SearchEngineId;
  onChangeSearchEngine: (engine: SearchEngineId) => void;
  searchValue: string;
  onSearchValueChange: (val: string) => void;
  onSubmitSearch: (raw: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  tiles: SpeedDialTile[];
  onLaunchTile: (tile: SpeedDialTile) => void;
  onOpenUrl: (url: string) => void;
  onAddTileClick: () => void;
  onEditTileClick: (tile: SpeedDialTile) => void;
  onDeleteTileClick: (tileId: string) => void;
  onToggleKeyboard: () => void;
  onFocusKeyboardTarget: () => void;
  focusedTileIndex: number | null;
  showControlHints: boolean;
  validationError: string | null;
  steamDeals: SteamDealItem[];
  steamNewReleases: SteamDealItem[];
  newsItems: NewsArticle[];
}

export const SpeedDialView: React.FC<SpeedDialViewProps> = ({
  language,
  t,
  searchEngine,
  onChangeSearchEngine,
  searchValue,
  onSearchValueChange,
  onSubmitSearch,
  searchInputRef,
  tiles,
  onLaunchTile,
  onOpenUrl,
  onAddTileClick,
  onEditTileClick,
  onDeleteTileClick,
  onToggleKeyboard,
  onFocusKeyboardTarget,
  focusedTileIndex,
  showControlHints,
  validationError,
  steamDeals,
  steamNewReleases,
  newsItems,
}) => {
  const [hoveredTileId, setHoveredTileId] = useState<string | null>(null);
  const activeEngine = SEARCH_ENGINES[searchEngine];

  const uniqueDeals = useMemo(() => {
    const seen = new Set<number>();
    return steamDeals.filter((g) => (seen.has(g.id) ? false : (seen.add(g.id), true)));
  }, [steamDeals]);

  const uniqueNewReleases = useMemo(() => {
    const seen = new Set<number>();
    return steamNewReleases.filter((g) => (seen.has(g.id) ? false : (seen.add(g.id), true)));
  }, [steamNewReleases]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitSearch(searchValue);
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-y-auto deck-scroll">
      <DeckBackgroundPattern />

      {/* Above-the-fold Speed Dial Hero (tuned cleanly for 1280x800) */}
      <div className="relative z-10 mx-auto flex min-h-full w-full max-w-5xl shrink-0 flex-col px-3.5 py-4 sm:px-8 sm:py-5">
        <div className="flex flex-1 flex-col items-center justify-center">
          {/* Animated Brand Emblem & Title */}
          <div className="mb-4 flex flex-col items-center text-center animate-deck-fade-in">
            <div className="mb-2.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0B132B]/90 p-1.5 animate-deck-logo-pulse animate-deck-float">
              <img
                src={DECK_LOGO_SRC}
                alt="DeckBrowse emblem"
                referrerPolicy="no-referrer"
                className="h-full w-full rounded-[10px] object-contain"
              />
            </div>
            <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl [text-wrap:balance]">
              Deck<span className="text-[#00D4FF]">Browse</span>
            </h1>
            <p className="mt-1 text-xs text-slate-400 sm:text-sm">
              {t.tagline}
            </p>
          </div>

          {/* Central Prominent Search Bar with Inline Engine Switcher */}
          <div className="mb-5 w-full max-w-2xl">
            <form
              onSubmit={handleSubmit}
              className="group relative flex flex-col rounded-2xl bg-[#0B132B]/92 p-2 shadow-[0_14px_40px_rgba(0,0,0,0.45)] ring-1 ring-[#3A86FF]/25 transition-all duration-200 focus-within:ring-[#00D4FF]/70 focus-within:shadow-[0_0_32px_rgba(0,212,255,0.2)] backdrop-blur-md"
            >
              <div className="mb-2 flex items-center justify-between gap-2 px-0.5 sm:px-1.5">
                <div
                  className="flex min-w-0 flex-1 items-center gap-1 rounded-xl bg-[#050811]/75 p-1 sm:flex-initial"
                  role="tablist"
                  aria-label={t.defaultEngineLabel}
                >
                  {SEARCH_ENGINE_ORDER.map((id) => {
                    const cfg = SEARCH_ENGINES[id];
                    const active = id === searchEngine;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => onChangeSearchEngine(id)}
                        className={`flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] font-medium transition-all duration-150 whitespace-nowrap active:scale-95 sm:flex-initial sm:px-3 sm:text-xs ${
                          active
                            ? 'bg-[#1C2541] text-white shadow-[0_0_14px_rgba(0,212,255,0.22)] ring-1 ring-[#00D4FF]/50'
                            : 'text-slate-400 hover:bg-[#1C2541]/55 hover:text-slate-200'
                        }`}
                      >
                        <SearchEngineMark engineId={id} className="h-3.5 w-3.5 shrink-0" />
                        <span className="sm:hidden">{cfg.shortLabel}</span>
                        <span className="hidden sm:inline">{cfg.name}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={onToggleKeyboard}
                  className="hidden cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 transition-all hover:bg-[#1C2541] hover:text-[#00D4FF] active:scale-95 sm:flex whitespace-nowrap shrink-0"
                  aria-label={t.keyboard}
                >
                  <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.keyboard}</span>
                </button>
              </div>

              <div className="flex items-center gap-2 rounded-xl bg-[#050811]/80 px-2.5 py-1 ring-1 ring-white/5 focus-within:ring-[#00D4FF]/45 sm:px-3 sm:py-1.5">
                <Search className="h-4 w-4 shrink-0 text-[#00D4FF] sm:h-5 sm:w-5" aria-hidden="true" />
                <label htmlFor="speed-dial-search" className="sr-only">
                  {t.searchPlaceholder(activeEngine.name)}
                </label>
                <input
                  ref={searchInputRef}
                  id="speed-dial-search"
                  type="text"
                  value={searchValue}
                  onChange={(e) => onSearchValueChange(e.target.value)}
                  onFocus={onFocusKeyboardTarget}
                  placeholder={t.searchPlaceholder(activeEngine.name)}
                  autoComplete="off"
                  className="min-w-0 flex-1 bg-transparent py-1.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none sm:py-2 sm:text-base"
                />
                <button
                  type="submit"
                  className="deck-btn-sheen cursor-pointer rounded-xl bg-gradient-to-r from-[#3A86FF] to-[#00D4FF] px-3.5 py-1.5 text-xs font-semibold text-[#050811] transition-all duration-150 hover:scale-[1.03] active:scale-95 whitespace-nowrap shrink-0 sm:px-5 sm:py-2 sm:text-sm"
                >
                  {t.search}
                </button>
              </div>

              {validationError && (
                <p className="mt-2 px-2 text-xs text-rose-400" role="alert">
                  {validationError}
                </p>
              )}
            </form>
          </div>

          {/* Speed Dial Tiles Grid */}
          <section className="w-full" aria-label={t.speedDial}>
            <div className="mb-2.5 flex items-center justify-between px-1">
              <h2 className="font-display text-sm font-semibold text-slate-300">
                {t.speedDial}
              </h2>
              <span className="text-xs text-slate-500 tabular-nums">
                {t.shortcutsCount(tiles.length)}
              </span>
            </div>

            <div
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
              data-testid="speed-dial-grid"
            >
              {tiles.map((tile, idx) => {
                const isGamepadFocused = focusedTileIndex === idx;
                const isHovered = hoveredTileId === tile.id;
                return (
                  <div
                    key={tile.id}
                    onMouseEnter={() => setHoveredTileId(tile.id)}
                    onMouseLeave={() => setHoveredTileId(null)}
                    style={{ animationDelay: `${Math.min(idx * 35, 240)}ms` }}
                    className={`group relative rounded-2xl bg-[#0B132B]/86 transition-all duration-200 ring-1 animate-deck-fade-in hover:-translate-y-1 hover:bg-[#1C2541]/94 active:scale-[0.98] ${
                      isGamepadFocused
                        ? 'gamepad-focused ring-[#00D4FF] -translate-y-1 bg-[#1C2541]/95'
                        : 'ring-white/10 hover:ring-[#00D4FF]/60 hover:shadow-[0_14px_32px_rgba(0,212,255,0.18)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onLaunchTile(tile)}
                      className="flex w-full cursor-pointer flex-col items-start gap-2 rounded-2xl p-3.5 text-left focus-visible:outline-2 focus-visible:outline-[#00D4FF]"
                      aria-label={`Open ${tile.title}`}
                    >
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 group-hover:rotate-[-2deg]"
                        style={{
                          backgroundColor: `${tile.accentHex}1A`,
                          boxShadow: isHovered || isGamepadFocused ? `0 0 20px ${tile.accentHex}45` : 'none',
                        }}
                      >
                        <SiteIcon
                          iconKey={tile.iconKey}
                          label={tile.title}
                          accentHex={tile.accentHex}
                          size="md"
                        />
                      </div>

                      <div className="w-full min-w-0">
                        <div className="truncate font-display text-sm font-semibold text-white sm:text-[15px]">
                          {tile.title}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-slate-400">
                          {tile.subtitle || extractDomain(tile.url)}
                        </div>
                      </div>
                    </button>

                    <div
                      className={`absolute top-2 right-2 flex items-center gap-1 transition-opacity duration-150 ${
                        isHovered || isGamepadFocused
                          ? 'opacity-100'
                          : 'opacity-0 group-focus-within:opacity-100'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditTileClick(tile);
                        }}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-[#050811]/85 text-slate-300 transition-colors hover:bg-[#3A86FF]/35 hover:text-white"
                        aria-label={`Edit ${tile.title}`}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteTileClick(tile.id);
                        }}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-[#050811]/85 text-slate-300 transition-colors hover:bg-rose-500/25 hover:text-rose-300"
                        aria-label={`Remove ${tile.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Add Custom Site Tile */}
              <button
                type="button"
                onClick={onAddTileClick}
                className={`deck-btn-sheen group flex min-h-[104px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-[#3A86FF]/45 bg-[#0B132B]/45 p-3.5 text-center transition-all duration-200 hover:-translate-y-1 hover:border-[#00D4FF] hover:bg-[#1C2541]/65 active:scale-[0.98] ${
                  tiles.length % 2 === 0 ? 'col-span-2' : 'col-span-1'
                } ${
                  tiles.length % 3 === 0 ? 'sm:col-span-3' : tiles.length % 3 === 1 ? 'sm:col-span-2' : 'sm:col-span-1'
                } ${
                  tiles.length % 4 === 2
                    ? 'lg:col-span-2 lg:flex-row lg:gap-3.5'
                    : tiles.length % 4 === 1
                      ? 'lg:col-span-3 lg:flex-row lg:gap-3.5'
                      : tiles.length % 4 === 0
                        ? 'lg:col-span-4 lg:flex-row lg:gap-3.5'
                        : 'lg:col-span-1'
                } ${
                  focusedTileIndex === tiles.length ? 'gamepad-focused border-[#00D4FF]' : ''
                }`}
                aria-label={t.addCustomSite}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1C2541] text-[#00D4FF] transition-all duration-200 group-hover:scale-110 group-hover:bg-[#00D4FF] group-hover:text-[#050811]">
                  <Plus className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className={tiles.length % 4 !== 3 ? 'lg:text-left' : ''}>
                  <span className="block font-display text-sm font-semibold text-slate-200 group-hover:text-white whitespace-nowrap">
                    {t.addSite}
                  </span>
                  <span className="block text-xs text-slate-400">{t.customShortcut}</span>
                </span>
              </button>
            </div>
          </section>

          {/* Scroll cue */}
          <div className="mt-4 flex items-center justify-center text-xs text-slate-500">
            <a
              href="#deck-home-feed"
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1 transition-colors hover:text-[#00D4FF]"
            >
              <ChevronDown className="h-4 w-4 animate-bounce" aria-hidden="true" />
              <span>{t.feedDealsHeading} · {t.feedRomsHeading} · {t.feedNewsHeading}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Scrollable Gaming Discovery Feed */}
      <div
        id="deck-home-feed"
        className="relative z-10 mx-auto w-full max-w-5xl space-y-10 px-3.5 pb-12 pt-4 sm:px-8"
      >
        {/* 1. Steam Deals */}
        <section aria-label={t.feedDealsHeading}>
          <div className="mb-4 flex items-end justify-between gap-4 border-b border-white/10 pb-2.5">
            <div>
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
                <Tag className="h-4 w-4 text-[#00D4FF]" aria-hidden="true" />
                <span>{t.feedDealsHeading}</span>
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">{t.feedDealsSub}</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenUrl('https://store.steampowered.com/specials')}
              className="cursor-pointer text-xs font-medium text-[#00D4FF] hover:underline whitespace-nowrap shrink-0"
            >
              {t.goToSteam} →
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {uniqueDeals.map((game) => (
              <button
                key={game.id}
                type="button"
                onClick={() => onOpenUrl(game.storeUrl)}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-[#0B132B]/90 text-left ring-1 ring-white/10 transition-all duration-200 hover:-translate-y-1 hover:bg-[#1C2541] hover:ring-[#00D4FF]/55 hover:shadow-[0_14px_28px_rgba(0,212,255,0.16)] active:scale-[0.98]"
              >
                <div className="relative flex h-28 w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#1C2541] via-[#0B132B] to-[#050811]">
                  {game.imageUrl ? (
                    <img
                      src={game.imageUrl}
                      alt={game.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <SiteIcon iconKey="steam" label={game.name} accentHex="#00D4FF" size="lg" />
                  )}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B132B] via-transparent to-transparent" />
                </div>

                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <div>
                    <div className="truncate font-display text-sm font-semibold text-white group-hover:text-[#00D4FF]">
                      {game.name}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-400">
                      {game.platforms}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 text-xs tabular-nums">
                    {game.discountPercent > 0 ? (
                      <span className="font-mono font-semibold text-emerald-400">
                        -{game.discountPercent}%
                      </span>
                    ) : (
                      <span className="text-slate-500">{t.openStorePage}</span>
                    )}
                    <div className="flex items-center gap-2 font-mono">
                      {game.discountPercent > 0 && (
                        <span className="text-slate-500 line-through">{game.originalPrice}</span>
                      )}
                      <span className="font-semibold text-white">{game.finalPrice}</span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 2. New Releases */}
        <section aria-label={t.feedNewHeading}>
          <div className="mb-3 flex items-center gap-2 border-b border-white/10 pb-2">
            <Sparkles className="h-4 w-4 text-[#3A86FF]" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-white">
              {t.feedNewHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {uniqueNewReleases.map((game) => (
              <button
                key={game.id}
                type="button"
                onClick={() => onOpenUrl(game.storeUrl)}
                className="group flex cursor-pointer flex-col justify-between rounded-2xl bg-[#0B132B]/85 p-3.5 text-left ring-1 ring-white/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1C2541] hover:ring-[#3A86FF]/60 active:scale-[0.98]"
              >
                <div>
                  <div className="truncate font-display text-sm font-semibold text-white group-hover:text-[#00D4FF]">
                    {game.name}
                  </div>
                  <div className="mt-1 text-xs text-slate-400">{game.platforms}</div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 font-mono text-xs tabular-nums">
                  <span className="whitespace-nowrap text-[#00D4FF]">{t.openStorePage}</span>
                  <span className="whitespace-nowrap font-semibold text-white">{game.finalPrice}</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 3. Free & Open-Source Games */}
        <section aria-label={t.feedFreeHeading}>
          <div className="mb-3 border-b border-white/10 pb-2.5">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
              <Flame className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span>{t.feedFreeHeading}</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">{t.feedFreeSub}</p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {FREE_OPENSOURCE_GAMES.map((game: FreeGameItem) => (
              <button
                key={game.id}
                type="button"
                onClick={() => onOpenUrl(game.url)}
                className="group flex cursor-pointer items-start gap-3.5 rounded-2xl bg-[#0B132B]/88 p-4 text-left ring-1 ring-white/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1C2541] hover:ring-emerald-400/45 active:scale-[0.98]"
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-110"
                  style={{ backgroundColor: `${game.accentHex}20` }}
                >
                  <Gamepad2 className="h-5 w-5" style={{ color: game.accentHex }} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-display text-sm font-semibold text-white group-hover:text-[#00D4FF]">
                      {game.name}
                    </span>
                    <span className="shrink-0 text-[11px] font-medium text-emerald-400">
                      {game.license}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {language === 'ru' ? game.descriptionRu : game.descriptionEn}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 4. Emulators & Legal Homebrew ROMs */}
        <section aria-label={t.feedRomsHeading}>
          <div className="mb-3 border-b border-white/10 pb-2.5">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
              <Cpu className="h-4 w-4 text-[#9D4EDD]" aria-hidden="true" />
              <span>{t.feedRomsHeading}</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">{t.feedRomsSub}</p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {HOMEBREW_ROMS_AND_EMULATORS.map((item: HomebrewRomItem) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenUrl(item.url)}
                className="group flex cursor-pointer flex-col justify-between rounded-2xl bg-[#0B132B]/85 p-4 text-left ring-1 ring-white/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1C2541] hover:ring-[#9D4EDD]/55 active:scale-[0.98]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-display text-sm font-semibold text-white group-hover:text-[#00D4FF]">
                      {item.name}
                    </span>
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: item.accentHex }}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-1.5 text-xs text-slate-400">
                    {item.platform} · {item.emulator}
                  </div>
                </div>
                <div className="mt-3 text-[11px] font-medium text-slate-300">
                  {item.license}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 5. SteamDeckBase.org News Feed */}
        <section aria-label={t.feedNewsHeading}>
          <div className="mb-3 flex items-end justify-between gap-4 border-b border-white/10 pb-2.5">
            <div>
              <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-white">
                <Newspaper className="h-4 w-4 text-[#00D4FF]" aria-hidden="true" />
                <span>{t.feedNewsHeading}</span>
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">{t.feedNewsSub}</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenUrl('https://steamdeckbase.org/')}
              className="cursor-pointer text-xs font-medium text-[#00D4FF] hover:underline whitespace-nowrap shrink-0"
            >
              steamdeckbase.org →
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {newsItems.map((art, i) => (
              <button
                key={`${art.url}-${i}`}
                type="button"
                onClick={() => onOpenUrl(art.url)}
                className="group flex cursor-pointer flex-col justify-between rounded-2xl bg-[#0B132B]/90 p-4 text-left ring-1 ring-white/10 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1C2541] hover:ring-[#00D4FF]/50 active:scale-[0.98]"
              >
                <div>
                  <div className="text-[11px] font-mono text-slate-500">
                    {art.date}
                  </div>
                  <h3 className="mt-1.5 font-display text-sm font-semibold leading-snug text-white group-hover:text-[#00D4FF]">
                    {art.title}
                  </h3>
                  {art.excerpt && (
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-400">
                      {art.excerpt}
                    </p>
                  )}
                </div>
                <span className="mt-3 text-xs font-medium text-[#00D4FF]">
                  {t.readInDeckBrowse} →
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Quiet Bottom Steam Deck Controls Hint Bar */}
      {showControlHints && (
        <footer className="sticky bottom-0 z-20 mt-auto border-t border-white/10 bg-[#050811]/85 px-4 py-2 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-slate-400">
            <span>
              <kbd className="mr-1.5 rounded bg-[#1C2541] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#00D4FF]">
                L1 / R1
              </kbd>
              {t.hintTabs}
            </span>
            <span>
              <kbd className="mr-1.5 rounded bg-[#1C2541] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#00D4FF]">
                Y
              </kbd>
              {t.hintSearch}
            </span>
            <span>
              <kbd className="mr-1.5 rounded bg-[#1C2541] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#00D4FF]">
                X
              </kbd>
              {t.hintNewTab}
            </span>
            <span>
              <kbd className="mr-1.5 rounded bg-[#1C2541] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#00D4FF]">
                B
              </kbd>
              {t.hintBack}
            </span>
            <span>
              <kbd className="mr-1.5 rounded bg-[#1C2541] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#00D4FF]">
                D-Pad
              </kbd>
              {t.hintNavigate}
            </span>
            <span>
              <kbd className="mr-1.5 rounded bg-[#1C2541] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#00D4FF]">
                View
              </kbd>
              {t.hintKeyboard}
            </span>
          </div>
        </footer>
      )}
    </div>
  );
};
