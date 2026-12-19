import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  Download,
  ExternalLink,
  Gamepad2,
  History,
  LogOut,
  Mail,
  Package,
  Pause,
  Play,
  Plus,
  Puzzle,
  RotateCcw,
  Search,
  Settings,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import {
  AppLanguage,
  BookmarkItem,
  BrowserSettings,
  DownloadItem,
  DrawerId,
  ExtensionId,
  HistoryEntry,
  MailState,
  SearchEngineId,
  SteamDealItem,
  SteamProfile,
} from '../types/browser';
import { EXTENSIONS_CATALOG, GAMEPAD_MAPPINGS } from '../data/defaults';
import { Translations } from '../data/i18n';
import { PACKAGING_ARTIFACTS, STEAM_NON_STEAM_STEPS } from '../data/packaging';
import { SEARCH_ENGINE_ORDER, SEARCH_ENGINES, extractDomain, validateTileInput } from '../utils/url';
import { filterByQuery } from '../utils/browserState';
import { GamepadStatus } from '../hooks/useGamepad';
import { SearchEngineMark, SiteIcon } from './SiteIcon';
import { MailPanel } from './MailPanel';

interface SidebarDrawerProps {
  activeDrawer: DrawerId;
  onClose: () => void;
  language: AppLanguage;
  t: Translations;
  steamProfile: SteamProfile;
  onSteamSignIn: (accountName: string, region: string) => void;
  onSteamSignOut: () => void;
  steamDeals: SteamDealItem[];
  mailState: MailState;
  onMailRegisterOrOpen: (email: string, displayName: string) => void;
  onMailSwitchAccount: (email: string) => void;
  onMailSignOut: () => void;
  onMailSend: (to: string, subject: string, body: string) => void;
  onMailMarkRead: (id: string, read: boolean) => void;
  onMailToggleStar: (id: string) => void;
  onMailDelete: (id: string) => void;
  bookmarks: BookmarkItem[];
  onAddBookmark: (title: string, url: string, folder: string) => void;
  onRemoveBookmark: (id: string) => void;
  history: HistoryEntry[];
  onClearHistory: () => void;
  onRemoveHistoryItem: (id: string) => void;
  downloads: DownloadItem[];
  onAddDownload: (filename: string, sourceUrl: string) => void;
  onToggleDownloadStatus: (id: string) => void;
  onRemoveDownload: (id: string) => void;
  onClearCompletedDownloads: () => void;
  enabledExtensions: ExtensionId[];
  onToggleExtension: (id: ExtensionId) => void;
  onOpenUrl: (url: string) => void;
  settings: BrowserSettings;
  onUpdateSettings: (patch: Partial<BrowserSettings>) => void;
  onChangeSearchEngine: (engine: SearchEngineId) => void;
  onResetAllData: () => void;
  onReplaySplash: () => void;
  gamepadStatus: GamepadStatus;
}

export const SidebarDrawer: React.FC<SidebarDrawerProps> = ({
  activeDrawer,
  onClose,
  language,
  t,
  steamProfile,
  onSteamSignIn,
  onSteamSignOut,
  steamDeals,
  mailState,
  onMailRegisterOrOpen,
  onMailSwitchAccount,
  onMailSignOut,
  onMailSend,
  onMailMarkRead,
  onMailToggleStar,
  onMailDelete,
  bookmarks,
  onAddBookmark,
  onRemoveBookmark,
  history,
  onClearHistory,
  onRemoveHistoryItem,
  downloads,
  onAddDownload,
  onToggleDownloadStatus,
  onRemoveDownload,
  onClearCompletedDownloads,
  enabledExtensions,
  onToggleExtension,
  onOpenUrl,
  settings,
  onUpdateSettings,
  onChangeSearchEngine,
  onResetAllData,
  onReplaySplash,
  gamepadStatus,
}) => {
  const [filterText, setFilterText] = useState('');
  const [bmTitle, setBmTitle] = useState('');
  const [bmUrl, setBmUrl] = useState('');
  const [bmFolder, setBmFolder] = useState('Gaming');
  const [bmError, setBmError] = useState<string | null>(null);
  const [dlName, setDlName] = useState('');
  const [dlUrl, setDlUrl] = useState('');
  const [steamLogin, setSteamLogin] = useState('');
  const [steamPass, setSteamPass] = useState('');
  const [steamRegion, setSteamRegion] = useState('KZ / KZT');
  const [steamError, setSteamError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedArtifactId, setSelectedArtifactId] = useState(PACKAGING_ARTIFACTS[0].id);

  if (activeDrawer === DrawerId.None || activeDrawer === DrawerId.Decky) return null;

  const drawerMeta: Record<Exclude<DrawerId, DrawerId.None | DrawerId.Decky>, { title: string; icon: React.ReactNode }> = {
    [DrawerId.Steam]: { title: t.steamTab, icon: <SiteIcon iconKey="steam" size="sm" /> },
    [DrawerId.Mail]: { title: t.mailTab, icon: <Mail className="h-4 w-4 text-[#00D4FF]" /> },
    [DrawerId.Bookmarks]: { title: t.bookmarksTab, icon: <Bookmark className="h-4 w-4 text-[#00D4FF]" /> },
    [DrawerId.History]: { title: t.historyTab, icon: <History className="h-4 w-4 text-[#00D4FF]" /> },
    [DrawerId.Downloads]: { title: t.downloadsTab, icon: <Download className="h-4 w-4 text-[#00D4FF]" /> },
    [DrawerId.Extensions]: { title: t.extensionsTab, icon: <Puzzle className="h-4 w-4 text-[#00D4FF]" /> },
    [DrawerId.Controls]: { title: t.controlsTab, icon: <Gamepad2 className="h-4 w-4 text-[#00D4FF]" /> },
    [DrawerId.Packaging]: { title: t.packagingTab, icon: <Package className="h-4 w-4 text-[#00D4FF]" /> },
    [DrawerId.Settings]: { title: t.settingsTab, icon: <Settings className="h-4 w-4 text-[#00D4FF]" /> },
  };

  const currentMeta = drawerMeta[activeDrawer];

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDownloadFile = (filename: string, content: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleSteamSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!steamLogin.trim() || !steamPass.trim()) {
      setSteamError(t.steamErrorEmpty);
      return;
    }
    setSteamError(null);
    onSteamSignIn(steamLogin.trim(), steamRegion);
    // Clear password immediately so it never lingers in React state
    setSteamPass('');
  };

  const handleBookmarkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateTileInput(bmTitle, bmUrl);
    if (!res.valid || !res.cleanTitle || !res.sanitizedUrl) {
      setBmError(res.errors.title || res.errors.url || 'Enter a valid bookmark.');
      return;
    }
    onAddBookmark(res.cleanTitle, res.sanitizedUrl, bmFolder.trim() || 'Gaming');
    setBmTitle('');
    setBmUrl('');
    setBmError(null);
  };

  const handleDownloadAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dlName.trim()) return;
    const url = dlUrl.trim() || 'https://store.steampowered.com/';
    onAddDownload(dlName.trim(), url);
    setDlName('');
    setDlUrl('');
  };

  const filteredBookmarks = filterByQuery(bookmarks, filterText);
  const filteredHistory = filterByQuery(history, filterText);
  const activeArtifact =
    PACKAGING_ARTIFACTS.find((a) => a.id === selectedArtifactId) ?? PACKAGING_ARTIFACTS[0];

  const formatTime = (ts: number) => {
    try {
      return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <aside
      className="z-30 flex h-full w-full max-w-[360px] shrink-0 flex-col border-r border-white/10 bg-[#070C1B]/96 shadow-2xl backdrop-blur-lg animate-deck-drawer-in sm:w-[348px]"
      aria-label={currentMeta.title}
    >
      {/* Drawer Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          {currentMeta.icon}
          <h2 className="font-display text-base font-semibold text-white">
            {currentMeta.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-[#1C2541] hover:text-white active:scale-95"
          aria-label={`Close ${currentMeta.title}`}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Drawer Content */}
      <div className="flex-1 overflow-y-auto deck-scroll px-4 py-4">
        {/* STEAM TAB */}
        {activeDrawer === DrawerId.Steam && (
          <div className="space-y-4">
            {!steamProfile.signedIn ? (
              <form onSubmit={handleSteamSubmit} className="space-y-3.5 rounded-2xl bg-[#0B132B] p-4 ring-1 ring-[#3A86FF]/30">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#171A21] ring-1 ring-[#00D4FF]/35">
                    <SiteIcon iconKey="steam" size="md" />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-semibold text-white">
                      {t.steamSignInTitle}
                    </h3>
                    <p className="text-[11px] text-slate-400">Steam Deck Profile</p>
                  </div>
                </div>

                <div>
                  <label htmlFor="steam-login-input" className="mb-1 block text-xs font-medium text-slate-300">
                    {t.steamLoginLabel}
                  </label>
                  <input
                    id="steam-login-input"
                    type="text"
                    value={steamLogin}
                    onChange={(e) => {
                      setSteamLogin(e.target.value);
                      if (steamError) setSteamError(null);
                    }}
                    placeholder="deck_player"
                    autoComplete="off"
                    className="w-full rounded-xl bg-[#050811] px-3 py-2 text-sm text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
                  />
                </div>

                <div>
                  <label htmlFor="steam-pass-input" className="mb-1 block text-xs font-medium text-slate-300">
                    {t.steamPasswordLabel}
                  </label>
                  <input
                    id="steam-pass-input"
                    type="password"
                    value={steamPass}
                    onChange={(e) => {
                      setSteamPass(e.target.value);
                      if (steamError) setSteamError(null);
                    }}
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="w-full rounded-xl bg-[#050811] px-3 py-2 text-sm text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
                  />
                </div>

                <div>
                  <label htmlFor="steam-region-select" className="mb-1 block text-xs font-medium text-slate-300">
                    {t.steamRegionLabel}
                  </label>
                  <select
                    id="steam-region-select"
                    value={steamRegion}
                    onChange={(e) => setSteamRegion(e.target.value)}
                    className="w-full rounded-xl bg-[#050811] px-3 py-2 text-xs text-slate-200 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
                  >
                    <option value="KZ / KZT">Kazakhstan (KZT ₸)</option>
                    <option value="US / USD">United States (USD $)</option>
                    <option value="EU / EUR">Europe (EUR €)</option>
                    <option value="UA / UAH">Ukraine (UAH ₴)</option>
                  </select>
                </div>

                {steamError && (
                  <p className="text-xs text-rose-400" role="alert">
                    {steamError}
                  </p>
                )}

                <button
                  type="submit"
                  className="deck-btn-sheen w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#3A86FF] to-[#00D4FF] py-2.5 text-sm font-semibold text-[#050811] transition-transform hover:scale-[1.01] active:scale-95"
                >
                  {t.steamSignInBtn}
                </button>

                <button
                  type="button"
                  onClick={() => onOpenUrl('https://store.steampowered.com/login/')}
                  className="w-full cursor-pointer rounded-xl bg-[#1C2541] py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-[#243054] hover:text-[#00D4FF]"
                >
                  {t.steamOpenOfficialBtn}
                </button>

                <p className="text-[11px] leading-relaxed text-slate-500">
                  {t.steamSignInNotice}
                </p>
              </form>
            ) : (
              <div className="space-y-4 animate-deck-fade-in">
                {/* Signed-in Steam Wallet Card */}
                <div className="rounded-2xl bg-gradient-to-br from-[#1C2541] to-[#0B132B] p-4 ring-1 ring-[#00D4FF]/35">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#050811]/80">
                        <SiteIcon iconKey="steam" size="md" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-display text-sm font-semibold text-white">
                          {steamProfile.accountName}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {t.steamLevelLabel} {steamProfile.level} · {steamProfile.region}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onSteamSignOut}
                      className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#050811]/60 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
                      aria-label={t.steamSignOut}
                      title={t.steamSignOut}
                    >
                      <LogOut className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl bg-[#050811]/75 px-3.5 py-3">
                    <span className="flex items-center gap-2 text-xs text-slate-400">
                      <Wallet className="h-4 w-4 text-[#00D4FF]" />
                      {t.steamWalletLabel}
                    </span>
                    <span className="font-mono text-base font-semibold text-[#00D4FF] tabular-nums">
                      {steamProfile.walletBalance}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenUrl('https://store.steampowered.com/')}
                    className="deck-btn-sheen mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3A86FF] to-[#00D4FF] py-2.5 text-sm font-semibold text-[#050811] transition-transform hover:scale-[1.01] active:scale-95"
                  >
                    <span>{t.goToSteam}</span>
                    <ExternalLink className="h-4 w-4" />
                  </button>
                </div>

                {/* Games on Sale */}
                <div>
                  <h3 className="mb-2.5 text-xs font-semibold text-slate-300">
                    {t.steamDealsTitle}
                  </h3>
                  <div className="space-y-2">
                    {steamDeals.slice(0, 5).map((game) => (
                      <button
                        key={game.id}
                        type="button"
                        onClick={() => onOpenUrl(game.storeUrl)}
                        className="group flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl bg-[#0B132B]/90 px-3 py-2.5 text-left ring-1 ring-white/5 transition-all hover:bg-[#1C2541] hover:ring-[#00D4FF]/45 active:scale-[0.98]"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-white group-hover:text-[#00D4FF]">
                            {game.name}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {game.platforms}
                          </div>
                        </div>
                        <div className="shrink-0 text-right font-mono text-xs tabular-nums">
                          {game.discountPercent > 0 && (
                            <div className="text-[11px] font-semibold text-emerald-400">
                              -{game.discountPercent}%
                            </div>
                          )}
                          <div className="text-white">{game.finalPrice}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* MAIL TAB */}
        {activeDrawer === DrawerId.Mail && (
          <MailPanel
            mailState={mailState}
            language={language}
            t={t}
            onRegisterOrOpen={onMailRegisterOrOpen}
            onSwitchAccount={onMailSwitchAccount}
            onSignOutMail={onMailSignOut}
            onSendMessage={onMailSend}
            onMarkRead={onMailMarkRead}
            onToggleStar={onMailToggleStar}
            onDeleteMessage={onMailDelete}
            onOpenUrl={onOpenUrl}
          />
        )}

        {/* EXTENSIONS */}
        {activeDrawer === DrawerId.Extensions && (
          <div className="space-y-4">
            <p className="text-xs leading-relaxed text-slate-400">
              {t.extensionsIntro}
            </p>
            <div className="space-y-2.5">
              {EXTENSIONS_CATALOG.map((ext) => {
                const isOn = enabledExtensions.includes(ext.id);
                const isNewYear = ext.id === 'new-year-theme';
                return (
                  <div
                    key={ext.id}
                    className={`rounded-2xl p-3.5 ring-1 transition-all duration-200 ${
                      isOn
                        ? isNewYear
                          ? 'bg-gradient-to-br from-[#1C2541] to-[#1A1328] ring-[#FFD166]/50 shadow-[0_0_20px_rgba(255,209,102,0.16)]'
                          : 'bg-[#1C2541]/85 ring-[#00D4FF]/45'
                        : 'bg-[#0B132B]/80 ring-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-display text-sm font-semibold text-white">
                          {language === 'ru' ? ext.nameRu : ext.nameEn}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {ext.category} · v{ext.version}
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                          {language === 'ru' ? ext.descRu : ext.descEn}
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isOn}
                        aria-label={language === 'ru' ? ext.nameRu : ext.nameEn}
                        onClick={() => onToggleExtension(ext.id)}
                        className={`shrink-0 cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition-all active:scale-95 whitespace-nowrap ${
                          isOn
                            ? 'bg-[#00D4FF] text-[#050811]'
                            : 'bg-[#050811] text-slate-400 ring-1 ring-white/10 hover:text-white'
                        }`}
                      >
                        {isOn ? t.enabled : t.disabled}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* BOOKMARKS */}
        {activeDrawer === DrawerId.Bookmarks && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <label htmlFor="bm-filter" className="sr-only">{t.filterBookmarks}</label>
              <input
                id="bm-filter"
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder={t.filterBookmarks}
                className="w-full rounded-xl bg-[#050811] py-2 pr-3 pl-9 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
              />
            </div>

            <form onSubmit={handleBookmarkSubmit} noValidate className="space-y-2 rounded-xl bg-[#0B132B] p-3 ring-1 ring-white/10">
              <div className="text-xs font-semibold text-slate-300">{t.addBookmark}</div>
              <input
                type="text"
                value={bmTitle}
                onChange={(e) => {
                  setBmTitle(e.target.value);
                  if (bmError) setBmError(null);
                }}
                placeholder="Steam Deck HQ"
                aria-label={t.siteName}
                className="w-full rounded-lg bg-[#050811] px-3 py-1.5 text-xs text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
              />
              <input
                type="url"
                value={bmUrl}
                onChange={(e) => {
                  setBmUrl(e.target.value);
                  if (bmError) setBmError(null);
                }}
                placeholder="https://steamdeckhq.com"
                aria-label={t.websiteUrl}
                className="w-full rounded-lg bg-[#050811] px-3 py-1.5 font-mono text-xs text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
              />
              <div className="flex items-center gap-2">
                <select
                  value={bmFolder}
                  onChange={(e) => setBmFolder(e.target.value)}
                  aria-label="Folder"
                  className="flex-1 rounded-lg bg-[#050811] px-2.5 py-1.5 text-xs text-slate-200 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
                >
                  <option value="Gaming">Gaming</option>
                  <option value="SteamOS">SteamOS</option>
                  <option value="Deals">Deals</option>
                  <option value="Community">Community</option>
                </select>
                <button
                  type="submit"
                  className="cursor-pointer rounded-lg bg-[#00D4FF] px-3.5 py-1.5 text-xs font-semibold text-[#050811] hover:bg-[#3A86FF] hover:text-white whitespace-nowrap"
                >
                  {t.save}
                </button>
              </div>
              {bmError && (
                <p className="text-xs text-rose-400" role="alert">
                  {bmError}
                </p>
              )}
            </form>

            {filteredBookmarks.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">{t.noBookmarks}</p>
            ) : (
              <ul className="space-y-1.5">
                {filteredBookmarks.map((bm) => (
                  <li
                    key={bm.id}
                    className="group flex items-center justify-between gap-2 rounded-xl bg-[#0B132B]/80 px-3 py-2.5 ring-1 ring-white/5 transition-colors hover:bg-[#1C2541]"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenUrl(bm.url)}
                      className="min-w-0 flex-1 cursor-pointer text-left"
                    >
                      <div className="truncate text-sm font-medium text-slate-100 group-hover:text-[#00D4FF]">
                        {bm.title}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <span>{bm.folder}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate font-mono">{extractDomain(bm.url)}</span>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveBookmark(bm.id)}
                      className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-rose-500/20 hover:text-rose-300"
                      aria-label={`Remove bookmark ${bm.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* HISTORY */}
        {activeDrawer === DrawerId.History && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <label htmlFor="hist-filter" className="sr-only">{t.searchHistory}</label>
                <input
                  id="hist-filter"
                  type="text"
                  value={filterText}
                  onChange={(e) => setFilterText(e.target.value)}
                  placeholder={t.searchHistory}
                  className="w-full rounded-xl bg-[#050811] py-2 pr-3 pl-9 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
                />
              </div>
              {history.length > 0 && (
                <button
                  type="button"
                  onClick={onClearHistory}
                  className="cursor-pointer rounded-xl bg-[#1C2541] px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20 whitespace-nowrap"
                >
                  {t.clear}
                </button>
              )}
            </div>

            {filteredHistory.length === 0 ? (
              <div className="py-10 text-center">
                <History className="mx-auto mb-2.5 h-8 w-8 text-slate-600" aria-hidden="true" />
                <p className="text-sm font-medium text-slate-300">{t.noHistory}</p>
                <p className="mt-1 text-xs text-slate-500">{t.noHistorySub}</p>
              </div>
            ) : (
              <ul className="space-y-1.5">
                {filteredHistory.map((item) => (
                  <li
                    key={item.id}
                    className="group flex items-center justify-between gap-2 rounded-xl bg-[#0B132B]/80 px-3 py-2.5 ring-1 ring-white/5 transition-colors hover:bg-[#1C2541]"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenUrl(item.url)}
                      className="min-w-0 flex-1 cursor-pointer text-left"
                    >
                      <div className="truncate text-sm font-medium text-slate-100 group-hover:text-[#00D4FF]">
                        {item.title}
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <span className="tabular-nums">{formatTime(item.visitedAt)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate font-mono">{extractDomain(item.url)}</span>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveHistoryItem(item.id)}
                      className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-rose-500/20 hover:text-rose-300"
                      aria-label={`Remove ${item.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* DOWNLOADS */}
        {activeDrawer === DrawerId.Downloads && (
          <div className="space-y-4">
            <form onSubmit={handleDownloadAdd} className="space-y-2 rounded-xl bg-[#0B132B] p-3 ring-1 ring-white/10">
              <input
                type="text"
                value={dlName}
                onChange={(e) => setDlName(e.target.value)}
                placeholder={t.downloadsAddPlaceholder}
                aria-label={t.downloadsAddPlaceholder}
                className="w-full rounded-lg bg-[#050811] px-3 py-1.5 text-xs text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
              />
              <div className="flex items-center gap-2">
                <input
                  type="url"
                  value={dlUrl}
                  onChange={(e) => setDlUrl(e.target.value)}
                  placeholder={t.downloadsAddUrlPlaceholder}
                  aria-label={t.downloadsAddUrlPlaceholder}
                  className="min-w-0 flex-1 rounded-lg bg-[#050811] px-3 py-1.5 font-mono text-xs text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
                />
                <button
                  type="submit"
                  className="flex cursor-pointer items-center gap-1 rounded-lg bg-[#00D4FF] px-3 py-1.5 text-xs font-semibold text-[#050811] hover:bg-[#3A86FF] hover:text-white whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{t.downloadsAddBtn}</span>
                </button>
              </div>
            </form>

            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="tabular-nums">{downloads.length}</span>
              {downloads.some((d) => d.status === 'completed') && (
                <button
                  type="button"
                  onClick={onClearCompletedDownloads}
                  className="cursor-pointer font-medium text-slate-400 hover:text-[#00D4FF]"
                >
                  {t.downloadsClearCompleted}
                </button>
              )}
            </div>

            {downloads.length === 0 ? (
              <p className="py-10 text-center text-xs text-slate-500">{t.downloadsEmpty}</p>
            ) : (
              <ul className="space-y-2">
                {downloads.map((dl) => (
                  <li
                    key={dl.id}
                    className="rounded-xl bg-[#0B132B]/85 p-3 ring-1 ring-white/5 transition-colors hover:bg-[#1C2541]/70"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="truncate font-mono text-xs font-medium text-white">
                          {dl.filename}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-400 tabular-nums">
                          <span>{dl.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{dl.sizeLabel}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              dl.status === 'completed'
                                ? 'text-emerald-400'
                                : dl.status === 'queued'
                                  ? 'text-[#00D4FF]'
                                  : 'text-amber-400'
                            }
                          >
                            {dl.status === 'completed'
                              ? t.statusCompleted
                              : dl.status === 'queued'
                                ? t.statusQueued
                                : t.statusPaused}
                          </span>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {dl.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() => onToggleDownloadStatus(dl.id)}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-300 hover:bg-[#050811] hover:text-[#00D4FF]"
                            aria-label="Toggle download status"
                          >
                            {dl.status === 'paused' ? (
                              <Play className="h-3.5 w-3.5" />
                            ) : (
                              <Pause className="h-3.5 w-3.5" />
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onRemoveDownload(dl.id)}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-rose-500/20 hover:text-rose-300"
                          aria-label={`Remove ${dl.filename}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* STEAM DECK / XBOX CONTROLS */}
        {activeDrawer === DrawerId.Controls && (
          <div className="space-y-4">
            <div className="rounded-xl bg-[#0B132B] p-3.5 ring-1 ring-white/10">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold text-white">{t.controllerInputTitle}</span>
                <span className="shrink-0 whitespace-nowrap text-[11px] font-medium text-[#00D4FF]">
                  {gamepadStatus.connected ? t.controllerDetected : t.controllerWaiting}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {gamepadStatus.connected ? gamepadStatus.name : t.controllerWaitingDesc}
              </p>
              {gamepadStatus.connected && (
                <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-mono text-slate-400">
                  <span>{t.controllerMappingLabel}: {gamepadStatus.mapping || 'standard'}</span>
                  <span>{gamepadStatus.buttonCount} btn · {gamepadStatus.axisCount} ax</span>
                </div>
              )}
              {gamepadStatus.lastButtonLabel && (
                <div className="mt-2.5 text-xs text-slate-300">
                  {t.lastButton}:{' '}
                  <kbd className="rounded bg-[#1C2541] px-2 py-0.5 font-mono font-semibold text-[#00D4FF]">
                    {gamepadStatus.lastButtonLabel}
                  </kbd>
                </div>
              )}
            </div>

            {/* Live Xbox / Steam Deck Button & Stick Tester */}
            <div className="rounded-xl bg-[#0B132B] p-3.5 ring-1 ring-white/10">
              <div className="mb-2 text-xs font-semibold text-white">{t.controllerLiveTester}</div>
              <p className="mb-3 text-[11px] leading-relaxed text-slate-400">{t.controllerRawHint}</p>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { idx: 0, lbl: 'A' },
                  { idx: 1, lbl: 'B' },
                  { idx: 2, lbl: 'X' },
                  { idx: 3, lbl: 'Y' },
                  { idx: 4, lbl: 'LB' },
                  { idx: 5, lbl: 'RB' },
                  { idx: 6, lbl: 'LT' },
                  { idx: 7, lbl: 'RT' },
                  { idx: 8, lbl: 'View' },
                  { idx: 9, lbl: 'Menu' },
                  { idx: 10, lbl: 'L3' },
                  { idx: 11, lbl: 'R3' },
                  { idx: 12, lbl: '↑' },
                  { idx: 13, lbl: '↓' },
                  { idx: 14, lbl: '←' },
                  { idx: 15, lbl: '→' },
                ].map((btn) => {
                  const pressed = gamepadStatus.pressedButtons.includes(btn.idx);
                  return (
                    <div
                      key={btn.idx}
                      className={`flex h-8 items-center justify-center rounded-lg font-mono text-[11px] font-semibold transition-all ${
                        pressed
                          ? 'bg-[#00D4FF] text-[#050811] scale-105 shadow-[0_0_14px_rgba(0,212,255,0.5)]'
                          : 'bg-[#050811] text-slate-400 ring-1 ring-white/10'
                      }`}
                    >
                      {btn.lbl}
                    </div>
                  );
                })}
              </div>
              <div
                className={`mt-1.5 flex h-8 items-center justify-center rounded-lg font-mono text-[11px] font-semibold transition-all ${
                  gamepadStatus.pressedButtons.includes(16)
                    ? 'bg-[#00D4FF] text-[#050811] shadow-[0_0_14px_rgba(0,212,255,0.5)]'
                    : 'bg-[#050811] text-slate-400 ring-1 ring-white/10'
                }`}
              >
                Xbox / Guide (Decky)
              </div>
              {gamepadStatus.axes.length > 0 && (
                <div className="mt-2.5 grid grid-cols-2 gap-1.5 font-mono text-[10px] text-slate-400 tabular-nums">
                  <div className="rounded bg-[#050811] px-2 py-1">
                    LS: {(gamepadStatus.axes[0] ?? 0).toFixed(2)}, {(gamepadStatus.axes[1] ?? 0).toFixed(2)}
                  </div>
                  <div className="rounded bg-[#050811] px-2 py-1">
                    RS: {(gamepadStatus.axes[2] ?? 0).toFixed(2)}, {(gamepadStatus.axes[3] ?? 0).toFixed(2)}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              {GAMEPAD_MAPPINGS.map((m) => (
                <div
                  key={m.button}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[#0B132B]/70 px-3 py-2.5 ring-1 ring-white/5"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#00D4FF]">{m.button}</div>
                    <div className="mt-0.5 text-xs text-slate-300">
                      {language === 'ru' ? m.actionRu : m.actionEn}
                    </div>
                  </div>
                  <kbd className="shrink-0 rounded-md bg-[#1C2541] px-2 py-1 font-mono text-[11px] text-slate-200 whitespace-nowrap">
                    {m.keyboardFallback}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEAMOS PACKAGING */}
        {activeDrawer === DrawerId.Packaging && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {PACKAGING_ARTIFACTS.map((art) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => setSelectedArtifactId(art.id)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedArtifactId === art.id
                      ? 'bg-[#1C2541] text-[#00D4FF] ring-1 ring-[#00D4FF]/50'
                      : 'bg-[#0B132B] text-slate-400 hover:bg-[#1C2541] hover:text-slate-200'
                  }`}
                >
                  {art.label}
                </button>
              ))}
            </div>

            <div className="rounded-xl bg-[#050811] ring-1 ring-white/10">
              <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
                <span className="truncate font-mono text-xs text-slate-200">
                  {activeArtifact.filename}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(activeArtifact.id, activeArtifact.content)}
                    className="flex cursor-pointer items-center gap-1 rounded-md bg-[#1C2541] px-2 py-1 text-[11px] font-medium text-slate-200 hover:text-[#00D4FF]"
                  >
                    {copiedId === activeArtifact.id ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-400" />
                        <span>{t.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>{t.copyUrl}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleDownloadFile(
                        activeArtifact.filename,
                        activeArtifact.content,
                        activeArtifact.mimeType,
                      )
                    }
                    className="flex cursor-pointer items-center gap-1 rounded-md bg-[#00D4FF] px-2 py-1 text-[11px] font-semibold text-[#050811] hover:bg-[#3A86FF] hover:text-white"
                  >
                    <Download className="h-3 w-3" />
                    <span>{t.save}</span>
                  </button>
                </div>
              </div>
              <pre className="max-h-56 overflow-auto deck-scroll p-3 font-mono text-[11px] leading-relaxed text-slate-300">
                {activeArtifact.content}
              </pre>
            </div>

            <div className="rounded-xl bg-[#0B132B] p-3.5 ring-1 ring-white/10">
              <h3 className="text-xs font-semibold text-white">SteamOS Non-Steam Game</h3>
              <ol className="mt-2.5 list-decimal space-y-2 pl-4 text-xs leading-relaxed text-slate-300">
                {STEAM_NON_STEAM_STEPS.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {/* SETTINGS */}
        {activeDrawer === DrawerId.Settings && (
          <div className="space-y-5">
            {/* Language Switcher */}
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-200">
                {t.languageLabel}
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: 'ru', label: 'Русский' },
                    { id: 'en', label: 'English' },
                  ] as const
                ).map((langOpt) => {
                  const active = settings.language === langOpt.id;
                  return (
                    <button
                      key={langOpt.id}
                      type="button"
                      onClick={() => onUpdateSettings({ language: langOpt.id })}
                      className={`cursor-pointer rounded-xl px-3 py-2.5 text-xs font-semibold transition-all active:scale-95 ${
                        active
                          ? 'bg-[#1C2541] text-[#00D4FF] ring-1 ring-[#00D4FF]/60'
                          : 'bg-[#0B132B] text-slate-300 ring-1 ring-white/5 hover:bg-[#1C2541]'
                      }`}
                    >
                      {langOpt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-200">
                {t.defaultEngineLabel}
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                {SEARCH_ENGINE_ORDER.map((id) => {
                  const cfg = SEARCH_ENGINES[id];
                  const active = settings.defaultSearchEngine === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onChangeSearchEngine(id)}
                      className={`flex cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#1C2541] text-white ring-1 ring-[#00D4FF]/55'
                          : 'bg-[#0B132B] text-slate-300 ring-1 ring-white/5 hover:bg-[#1C2541]/70'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <SearchEngineMark engineId={id} className="h-4 w-4" />
                        <span>{cfg.name}</span>
                      </span>
                      {active && <span className="text-[#00D4FF]">{t.enabled}</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">{t.zoomLabel}</span>
                <span className="font-mono text-[#00D4FF] tabular-nums">{settings.zoomPercent}%</span>
              </div>
              <input
                type="range"
                min={80}
                max={130}
                step={5}
                value={settings.zoomPercent}
                onChange={(e) => onUpdateSettings({ zoomPercent: Number(e.target.value) })}
                aria-label={t.zoomLabel}
                className="w-full accent-[#00D4FF]"
              />
            </div>

            <div className="space-y-2.5 border-t border-white/10 pt-4">
              <label className="flex cursor-pointer items-center justify-between gap-3 text-xs text-slate-200">
                <span>{t.showSplashLabel}</span>
                <input
                  type="checkbox"
                  checked={settings.showSplashOnLaunch}
                  onChange={(e) => onUpdateSettings({ showSplashOnLaunch: e.target.checked })}
                  className="h-4 w-4 accent-[#00D4FF]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 text-xs text-slate-200">
                <span>{t.showHintsLabel}</span>
                <input
                  type="checkbox"
                  checked={settings.showControlHints}
                  onChange={(e) => onUpdateSettings({ showControlHints: e.target.checked })}
                  className="h-4 w-4 accent-[#00D4FF]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 text-xs text-slate-200">
                <span>{t.reduceMotionLabel}</span>
                <input
                  type="checkbox"
                  checked={settings.reduceMotion}
                  onChange={(e) => onUpdateSettings({ reduceMotion: e.target.checked })}
                  className="h-4 w-4 accent-[#00D4FF]"
                />
              </label>
            </div>

            <div>
              <label htmlFor="ua-preset" className="mb-1.5 block text-xs font-semibold text-slate-200">
                {t.userAgentLabel}
              </label>
              <select
                id="ua-preset"
                value={settings.userAgentPreset}
                onChange={(e) =>
                  onUpdateSettings({
                    userAgentPreset: e.target.value as BrowserSettings['userAgentPreset'],
                  })
                }
                className="w-full rounded-xl bg-[#0B132B] px-3 py-2 text-xs text-slate-200 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
              >
                <option value="steamos">SteamOS / Deck Chromium</option>
                <option value="desktop-linux">Desktop Linux (x86_64)</option>
                <option value="chrome-windows">Windows Chrome Compatibility</option>
              </select>
            </div>

            <div className="space-y-2 border-t border-white/10 pt-4">
              <button
                type="button"
                onClick={onReplaySplash}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1C2541] px-4 py-2 text-xs font-medium text-slate-200 hover:bg-[#243054] hover:text-[#00D4FF]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.replaySplash}</span>
              </button>
              <button
                type="button"
                onClick={onResetAllData}
                className="w-full cursor-pointer rounded-xl bg-rose-500/15 px-4 py-2 text-xs font-medium text-rose-300 ring-1 ring-rose-500/30 hover:bg-rose-500/25"
              >
                {t.resetData}
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
