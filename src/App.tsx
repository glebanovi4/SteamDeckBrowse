import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Download,
  Gamepad2,
  History,
  Home,
  LayoutGrid,
  Mail,
  Package,
  Puzzle,
  Settings,
} from 'lucide-react';
import {
  BrowserSettings,
  BrowserTab,
  DrawerId,
  ExtensionId,
  NewsArticle,
  PersistedBrowserState,
  SearchEngineId,
  SpeedDialTile,
  SteamDealItem,
} from './types/browser';
import {
  DECK_LOGO_SRC,
  FALLBACK_NEWS,
  FALLBACK_STEAM_DEALS,
  FALLBACK_STEAM_NEW,
} from './data/defaults';
import { I18N } from './data/i18n';
import {
  SEARCH_ENGINE_ORDER,
  SEARCH_ENGINES,
} from './utils/url';
import {
  canGoBack,
  canGoForward,
  closeTabById,
  createId,
  createTab,
  cycleActiveTab,
  goTabBack,
  goTabForward,
  navigateTab,
  recordHistoryEntry,
  removeSpeedDialTile,
  toggleBookmarkEntry,
  upsertSpeedDialTile,
} from './utils/browserState';
import {
  clearPersistedState,
  getDefaultPersistedState,
  loadPersistedState,
  savePersistedState,
} from './utils/storage';
import {
  countUnreadForMailbox,
  deleteMailMessage,
  markMessageRead,
  registerOrOpenMailbox,
  sendLocalMailMessage,
  toggleMessageStar,
} from './utils/mail';
import {
  activateGamepadFocusedElement,
  moveSpatialGamepadFocus,
  scrollActiveContainer,
} from './utils/gamepadFocus';
import { useGamepad } from './hooks/useGamepad';
import { SplashScreen } from './components/SplashScreen';
import { BrowserChrome } from './components/BrowserChrome';
import { SidebarDrawer } from './components/SidebarDrawer';
import { SpeedDialView } from './components/SpeedDialView';
import { WebViewport } from './components/WebViewport';
import { TileModal } from './components/TileModal';
import { KB_ROWS, KB_ROWS_RU, VirtualKeyboard } from './components/VirtualKeyboard';
import { NewYearOverlay } from './components/NewYearOverlay';
import { DeckyOverlay } from './components/DeckyOverlay';
import { SiteIcon } from './components/SiteIcon';

type KeyboardTarget = 'speed-dial' | 'omnibox';

function shouldSkipSplash(): boolean {
  if (typeof window === 'undefined') return true;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const [persisted, setPersisted] = useState<PersistedBrowserState>(() => loadPersistedState());
  const [tabs, setTabs] = useState<BrowserTab[]>(() => [createTab({}, 'tab-initial')]);
  const [activeTabId, setActiveTabId] = useState<string>('tab-initial');
  const [closedTabs, setClosedTabs] = useState<BrowserTab[]>([]);
  const [activeDrawer, setActiveDrawer] = useState<DrawerId>(DrawerId.None);
  const [omniboxValue, setOmniboxValue] = useState('');
  const [speedDialSearch, setSpeedDialSearch] = useState('');
  const [searchValidationError, setSearchValidationError] = useState<string | null>(null);
  const [tileModalOpen, setTileModalOpen] = useState(false);
  const [editingTile, setEditingTile] = useState<SpeedDialTile | null>(null);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [kbLang, setKbLang] = useState<'en' | 'ru'>(() =>
    loadPersistedState().settings.language === 'ru' ? 'ru' : 'en',
  );
  const [kbShifted, setKbShifted] = useState(false);
  const [kbCursor, setKbCursor] = useState({ row: 1, col: 0 });
  const [keyboardTarget, setKeyboardTarget] = useState<KeyboardTarget>('speed-dial');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [focusedTileIndex, setFocusedTileIndex] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Live backend data with graceful curated fallbacks
  const [steamDeals, setSteamDeals] = useState<SteamDealItem[]>(FALLBACK_STEAM_DEALS);
  const [steamNewReleases, setSteamNewReleases] = useState<SteamDealItem[]>(FALLBACK_STEAM_NEW);
  const [newsItems, setNewsItems] = useState<NewsArticle[]>(FALLBACK_NEWS);

  const [showSplash, setShowSplash] = useState<boolean>(() => {
    if (shouldSkipSplash()) return false;
    return loadPersistedState().settings.showSplashOnLaunch;
  });

  const omniboxInputRef = useRef<HTMLInputElement | null>(null);
  const speedDialSearchRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const language = persisted.settings.language;
  const t = I18N[language] ?? I18N.ru;

  const hasExtension = useCallback(
    (id: ExtensionId) => persisted.extensions.includes(id),
    [persisted.extensions],
  );

  const activeTab = useMemo(
    () => tabs.find((tItem) => tItem.id === activeTabId) ?? tabs[0],
    [tabs, activeTabId],
  );

  // Sync persisted state to localStorage
  useEffect(() => {
    savePersistedState(persisted);
  }, [persisted]);

  // Keep HTML lang attribute aligned
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Fetch live Steam deals & SteamDeckBase news from Express server
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/steam/featured?lang=${language}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (Array.isArray(data.specials) && data.specials.length > 0) {
          setSteamDeals(data.specials);
        }
        if (Array.isArray(data.newReleases) && data.newReleases.length > 0) {
          setSteamNewReleases(data.newReleases);
        }
      })
      .catch(() => {
        // Keep curated fallback
      });

    fetch('/api/news')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (Array.isArray(data.items) && data.items.length > 0) {
          setNewsItems(data.items);
        }
      })
      .catch(() => {
        // Keep curated fallback
      });

    return () => {
      cancelled = true;
    };
  }, [language]);

  // Keep omnibox synced with active tab URL
  useEffect(() => {
    setOmniboxValue(activeTab.url);
    setSearchValidationError(null);
    setKeyboardTarget(!activeTab.url ? 'speed-dial' : 'omnibox');
  }, [activeTab.id, activeTab.url]);

  // Auto-dismiss splash screen smoothly
  useEffect(() => {
    if (!showSplash) return;
    const timer = window.setTimeout(() => setShowSplash(false), 1250);
    return () => window.clearTimeout(timer);
  }, [showSplash]);

  // Track fullscreen status changes
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2200);
  }, []);

  const isCurrentBookmarked = useMemo(
    () => Boolean(activeTab.url && persisted.bookmarks.some((b) => b.url === activeTab.url)),
    [activeTab.url, persisted.bookmarks],
  );

  const handleChangeSearchEngine = useCallback(
    (engineId: SearchEngineId) => {
      setPersisted((prev) => ({
        ...prev,
        searchEngine: engineId,
        settings: { ...prev.settings, defaultSearchEngine: engineId },
      }));
      notify(`${SEARCH_ENGINES[engineId].name}`);
    },
    [notify],
  );

  const handleCycleSearchEngine = useCallback(() => {
    const idx = SEARCH_ENGINE_ORDER.indexOf(persisted.searchEngine);
    const next = SEARCH_ENGINE_ORDER[(idx + 1) % SEARCH_ENGINE_ORDER.length];
    handleChangeSearchEngine(next);
  }, [persisted.searchEngine, handleChangeSearchEngine]);

  const handleNavigate = useCallback(
    (rawInput: string, engineOverride?: SearchEngineId) => {
      const engineToUse = engineOverride ?? persisted.searchEngine;
      const result = navigateTab(tabs, activeTab.id, rawInput, engineToUse);
      if (result.error) {
        setSearchValidationError(result.error);
        notify(result.error);
        return;
      }

      setSearchValidationError(null);
      setTabs(result.tabs);
      setOmniboxValue(result.resolvedUrl);
      if (!result.resolvedUrl) {
        setSpeedDialSearch('');
      } else {
        setPersisted((prev) => ({
          ...prev,
          history: recordHistoryEntry(
            prev.history,
            result.resolvedUrl,
            result.resolvedTitle,
            result.searchEngineId,
          ),
        }));
      }
      setIsKeyboardOpen(false);
    },
    [tabs, activeTab.id, persisted.searchEngine, notify],
  );

  const handleNewTab = useCallback(() => {
    const fresh = createTab();
    setTabs((prev) => [...prev, fresh]);
    setActiveTabId(fresh.id);
    setSpeedDialSearch('');
    setFocusedTileIndex(null);
  }, []);

  const handleCloseTab = useCallback(
    (tabId: string) => {
      const res = closeTabById(tabs, activeTabId, tabId);
      setTabs(res.tabs);
      setActiveTabId(res.activeTabId);
      if (res.closedTab && res.closedTab.url) {
        setClosedTabs((prev) => [res.closedTab!, ...prev].slice(0, 10));
      }
    },
    [tabs, activeTabId],
  );

  const handleReopenClosedTab = useCallback(() => {
    if (closedTabs.length === 0) return;
    const [restored, ...rest] = closedTabs;
    setClosedTabs(rest);
    const reopened = createTab({
      url: restored.url,
      title: restored.title,
      historyStack: restored.historyStack,
      historyIndex: restored.historyIndex,
      searchQuery: restored.searchQuery,
      searchEngineId: restored.searchEngineId,
    });
    setTabs((prev) => [...prev, reopened]);
    setActiveTabId(reopened.id);
  }, [closedTabs]);

  const handleBack = useCallback(() => {
    if (tileModalOpen) {
      setTileModalOpen(false);
      return;
    }
    if (isKeyboardOpen) {
      setIsKeyboardOpen(false);
      return;
    }
    if (activeDrawer !== DrawerId.None) {
      setActiveDrawer(DrawerId.None);
      return;
    }
    setTabs((prev) => goTabBack(prev, activeTab.id));
  }, [tileModalOpen, isKeyboardOpen, activeDrawer, activeTab.id]);

  const handleForward = useCallback(() => {
    setTabs((prev) => goTabForward(prev, activeTab.id));
  }, [activeTab.id]);

  const handleReload = useCallback(() => {
    setTabs((prev) =>
      prev.map((tItem) => (tItem.id === activeTab.id ? { ...tItem, isLoading: true } : tItem)),
    );
    window.setTimeout(() => {
      setTabs((prev) =>
        prev.map((tItem) => (tItem.id === activeTab.id ? { ...tItem, isLoading: false } : tItem)),
      );
    }, 450);
  }, [activeTab.id]);

  const handleHome = useCallback(() => handleNavigate(''), [handleNavigate]);

  const handleToggleBookmark = useCallback(() => {
    if (!activeTab.url) return;
    const res = toggleBookmarkEntry(persisted.bookmarks, activeTab.url, activeTab.title);
    setPersisted((prev) => ({ ...prev, bookmarks: res.bookmarks }));
    notify(res.added ? t.bookmarked : t.bookmarkPage);
  }, [activeTab.url, activeTab.title, persisted.bookmarks, notify, t]);

  const handleUpdateSettings = useCallback((patch: Partial<BrowserSettings>) => {
    setPersisted((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
    if (patch.language) {
      setKbLang(patch.language);
    }
  }, []);

  const handleToggleExtension = useCallback(
    (id: ExtensionId) => {
      setPersisted((prev) => {
        const exists = prev.extensions.includes(id);
        const next = exists ? prev.extensions.filter((x) => x !== id) : [...prev.extensions, id];
        return { ...prev, extensions: next };
      });
    },
    [],
  );

  const handleAdjustZoom = useCallback(
    (delta: number) => {
      setPersisted((prev) => {
        const next = Math.max(80, Math.min(130, prev.settings.zoomPercent + delta));
        notify(`${next}%`);
        return { ...prev, settings: { ...prev.settings, zoomPercent: next } };
      });
    },
    [notify],
  );

  const handleToggleFullscreen = useCallback(async () => {
    if (window.deckBrowse?.isElectron) {
      const next = await window.deckBrowse.toggleFullscreen();
      setIsFullscreen(next);
      return;
    }
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      notify(language === 'ru' ? 'Полный экран доступен в AppImage' : 'Fullscreen available in AppImage');
    }
  }, [notify, language]);

  const handleFocusSearch = useCallback(() => {
    if (!activeTab.url && speedDialSearchRef.current) {
      speedDialSearchRef.current.focus();
      speedDialSearchRef.current.select();
      setKeyboardTarget('speed-dial');
    } else if (omniboxInputRef.current) {
      omniboxInputRef.current.focus();
      omniboxInputRef.current.select();
      setKeyboardTarget('omnibox');
    }
  }, [activeTab.url]);

  // Virtual Keyboard character injection
  const handleVirtualKey = useCallback(
    (char: string) => {
      if (keyboardTarget === 'speed-dial' && !activeTab.url) {
        setSpeedDialSearch((v) => v + char);
      } else {
        setOmniboxValue((v) => v + char);
      }
    },
    [keyboardTarget, activeTab.url],
  );

  const handleVirtualBackspace = useCallback(() => {
    if (keyboardTarget === 'speed-dial' && !activeTab.url) {
      setSpeedDialSearch((v) => v.slice(0, -1));
    } else {
      setOmniboxValue((v) => v.slice(0, -1));
    }
  }, [keyboardTarget, activeTab.url]);

  const handleVirtualClear = useCallback(() => {
    if (keyboardTarget === 'speed-dial' && !activeTab.url) {
      setSpeedDialSearch('');
    } else {
      setOmniboxValue('');
    }
  }, [keyboardTarget, activeTab.url]);

  const handleVirtualSubmit = useCallback(() => {
    if (keyboardTarget === 'speed-dial' && !activeTab.url) {
      handleNavigate(speedDialSearch);
    } else {
      handleNavigate(omniboxValue);
    }
  }, [keyboardTarget, activeTab.url, speedDialSearch, omniboxValue, handleNavigate]);

  // Move focus — drives Virtual Keyboard cursor when keyboard is open, else universal spatial focus across ALL UI controls
  const handleMoveFocus = useCallback(
    (dir: 'up' | 'down' | 'left' | 'right') => {
      if (isKeyboardOpen) {
        const rows = kbLang === 'ru' ? KB_ROWS_RU : KB_ROWS;
        setKbCursor((curr) => {
          let nextRow = curr.row;
          let nextCol = curr.col;
          if (dir === 'up') nextRow = (curr.row - 1 + rows.length) % rows.length;
          else if (dir === 'down') nextRow = (curr.row + 1) % rows.length;
          else if (dir === 'left') nextCol = (curr.col - 1 + rows[curr.row].length) % rows[curr.row].length;
          else if (dir === 'right') nextCol = (curr.col + 1) % rows[curr.row].length;
          const maxCol = rows[nextRow].length - 1;
          if (nextCol > maxCol) nextCol = maxCol;
          return { row: nextRow, col: nextCol };
        });
        return;
      }

      setFocusedTileIndex(null);
      moveSpatialGamepadFocus(dir);
    },
    [isKeyboardOpen, kbLang],
  );

  // Confirm focus — types highlighted key on virtual keyboard OR activates ANY focused button/tile/input/link
  const handleConfirmFocus = useCallback(() => {
    if (isKeyboardOpen) {
      const rows = kbLang === 'ru' ? KB_ROWS_RU : KB_ROWS;
      const token = rows[kbCursor.row]?.[kbCursor.col];
      if (!token) return;
      if (token === 'SHIFT') setKbShifted((s) => !s);
      else if (token === 'BKSP') handleVirtualBackspace();
      else if (token === 'SPACE') handleVirtualKey(' ');
      else if (token === 'GO') handleVirtualSubmit();
      else if (token === 'EN/RU') setKbLang((l) => (l === 'ru' ? 'en' : 'ru'));
      else {
        handleVirtualKey(kbShifted ? token.toUpperCase() : token);
        if (kbShifted && token.length === 1) setKbShifted(false);
      }
      return;
    }

    activateGamepadFocusedElement(() => setIsKeyboardOpen(true));
  }, [
    isKeyboardOpen,
    kbLang,
    kbCursor,
    kbShifted,
    handleVirtualBackspace,
    handleVirtualKey,
    handleVirtualSubmit,
  ]);

  // Steam Deck & PC Xbox Gamepad API hook (context-aware for Virtual Keyboard + universal UI focus + Decky Guide button!)
  const gamepadStatus = useGamepad({
    onPrevTab: () => setActiveTabId(cycleActiveTab(tabs, activeTabId, -1)),
    onNextTab: () => setActiveTabId(cycleActiveTab(tabs, activeTabId, 1)),
    onNewTab: () => {
      if (isKeyboardOpen) handleVirtualBackspace();
      else handleNewTab();
    },
    onFocusSearch: () => {
      if (isKeyboardOpen) handleVirtualKey(' ');
      else handleFocusSearch();
    },
    onBack: handleBack,
    onToggleBookmarks: () =>
      setActiveDrawer((d) => (d === DrawerId.Steam ? DrawerId.None : DrawerId.Steam)),
    onToggleKeyboard: () => setIsKeyboardOpen((o) => !o),
    onToggleDecky: () =>
      setActiveDrawer((d) => (d === DrawerId.Decky ? DrawerId.None : DrawerId.Decky)),
    onReload: handleReload,
    onZoomIn: () => {
      if (isKeyboardOpen) handleVirtualSubmit();
      else handleAdjustZoom(5);
    },
    onZoomOut: () => {
      if (isKeyboardOpen) setKbShifted((s) => !s);
      else handleAdjustZoom(-5);
    },
    onToggleFullscreen: handleToggleFullscreen,
    onMoveFocus: handleMoveFocus,
    onConfirmFocus: handleConfirmFocus,
    onScroll: scrollActiveContainer,
  });

  // Global keyboard shortcuts matching Steam Deck controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        handleFocusSearch();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 't' && !e.shiftKey) {
        e.preventDefault();
        handleNewTab();
      } else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        handleReopenClosedTab();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'w') {
        e.preventDefault();
        handleCloseTab(activeTabId);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsKeyboardOpen((o) => !o);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setActiveDrawer((d) => (d === DrawerId.Bookmarks ? DrawerId.None : DrawerId.Bookmarks));
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        setActiveDrawer((d) => (d === DrawerId.History ? DrawerId.None : DrawerId.History));
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        handleToggleBookmark();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'r') {
        e.preventDefault();
        handleReload();
      } else if (e.key === 'F5') {
        e.preventDefault();
        handleReload();
      } else if (e.key === 'F2' || ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'd')) {
        e.preventDefault();
        setActiveDrawer((d) => (d === DrawerId.Decky ? DrawerId.None : DrawerId.Decky));
      } else if (e.key === 'F11') {
        e.preventDefault();
        handleToggleFullscreen();
      } else if (e.ctrlKey && e.key === 'Tab') {
        e.preventDefault();
        setActiveTabId(cycleActiveTab(tabs, activeTabId, e.shiftKey ? -1 : 1));
      } else if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        handleBack();
      } else if (e.altKey && e.key === 'ArrowRight') {
        e.preventDefault();
        handleForward();
      } else if (e.key === 'Escape') {
        handleBack();
      } else if (!inInput && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleMoveFocus('right');
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handleMoveFocus('left');
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          handleMoveFocus('down');
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          handleMoveFocus('up');
        } else if (e.key === 'Enter' && (isKeyboardOpen || (focusedTileIndex !== null && !activeTab.url))) {
          e.preventDefault();
          handleConfirmFocus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeTab.url,
    activeTabId,
    tabs,
    isKeyboardOpen,
    focusedTileIndex,
    handleFocusSearch,
    handleNewTab,
    handleReopenClosedTab,
    handleCloseTab,
    handleToggleBookmark,
    handleReload,
    handleToggleFullscreen,
    handleBack,
    handleForward,
    handleMoveFocus,
    handleConfirmFocus,
  ]);

  const toggleDrawer = (drawer: DrawerId) => {
    setActiveDrawer((prev) => (prev === drawer ? DrawerId.None : drawer));
  };

  const unreadMailCount = useMemo(
    () => countUnreadForMailbox(persisted.mail, persisted.mail.activeEmail),
    [persisted.mail],
  );

  const railItems: { id: DrawerId; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: DrawerId.Steam, label: t.steamTab, icon: <SiteIcon iconKey="steam" size="sm" /> },
    { id: DrawerId.Mail, label: t.mailTab, icon: <Mail className="h-[18px] w-[18px]" />, badge: unreadMailCount },
    { id: DrawerId.Decky, label: t.deckyTab, icon: <LayoutGrid className="h-[18px] w-[18px]" /> },
    { id: DrawerId.Bookmarks, label: t.bookmarksTab, icon: <Bookmark className="h-[18px] w-[18px]" /> },
    { id: DrawerId.History, label: t.historyTab, icon: <History className="h-[18px] w-[18px]" /> },
    { id: DrawerId.Downloads, label: t.downloadsTab, icon: <Download className="h-[18px] w-[18px]" /> },
    { id: DrawerId.Extensions, label: t.extensionsTab, icon: <Puzzle className="h-[18px] w-[18px]" /> },
    { id: DrawerId.Controls, label: t.controlsTab, icon: <Gamepad2 className="h-[18px] w-[18px]" /> },
    { id: DrawerId.Packaging, label: t.packagingTab, icon: <Package className="h-[18px] w-[18px]" /> },
  ];

  const shellClasses = [
    'deck-shell-bg flex h-screen w-screen overflow-hidden bg-[#050811] text-slate-100',
    persisted.settings.reduceMotion ? 'no-motion' : '',
    hasExtension('oled-black') ? 'ext-oled' : '',
    hasExtension('high-focus') ? 'ext-high-focus' : '',
    hasExtension('new-year-theme') ? 'ext-newyear' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={shellClasses}>
      {/* Festive New Year Snowfall & Garland Extension */}
      <NewYearOverlay enabled={hasExtension('new-year-theme')} />

      {showSplash && <SplashScreen onDismiss={() => setShowSplash(false)} t={t} />}

      {/* Left Opera GX Slim Sidebar Rail */}
      <nav
        className="deck-rail-bg z-30 flex w-12 shrink-0 flex-col items-center justify-between border-r border-white/10 bg-[#050811] py-2.5 sm:w-14"
        aria-label="DeckBrowse sidebar"
      >
        <div className="flex flex-col items-center gap-1.5">
          {/* Top-left custom animated user logo */}
          <button
            type="button"
            onClick={handleHome}
            className="mb-1 flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-[#0B132B] p-1 ring-1 ring-[#00D4FF]/35 transition-all hover:scale-110 hover:ring-[#00D4FF] active:scale-95"
            aria-label="DeckBrowse Home"
            title="DeckBrowse"
          >
            <img
              src={DECK_LOGO_SRC}
              alt="DeckBrowse logo"
              referrerPolicy="no-referrer"
              className="h-full w-full rounded-[8px] object-contain"
            />
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveDrawer(DrawerId.None);
              handleHome();
            }}
            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl transition-all active:scale-95 sm:h-10 sm:w-10 ${
              !activeTab.url && activeDrawer === DrawerId.None
                ? 'bg-[#1C2541] text-[#00D4FF] ring-1 ring-[#00D4FF]/45'
                : 'text-slate-400 hover:bg-[#1C2541]/70 hover:text-white'
            }`}
            aria-label={t.speedDial}
            title={t.speedDial}
          >
            <Home className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>

          <div className="my-0.5 h-px w-7 bg-white/10" aria-hidden="true" />

          {railItems.map((item) => {
            const active = activeDrawer === item.id;
            return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleDrawer(item.id)}
                  aria-label={item.label}
                  aria-pressed={active}
                  title={item.label}
                  className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl transition-all hover:scale-105 active:scale-95 sm:h-10 sm:w-10 ${
                    active
                      ? 'bg-[#1C2541] text-[#00D4FF] shadow-[0_0_16px_rgba(0,212,255,0.22)] ring-1 ring-[#00D4FF]/55'
                      : 'text-slate-400 hover:bg-[#1C2541]/70 hover:text-white'
                  }`}
                >
                  {item.icon}
                  {item.badge && item.badge > 0 ? (
                    <span
                      className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-md bg-[#00D4FF] px-1 text-[9px] font-bold text-[#050811] tabular-nums"
                      aria-hidden="true"
                    >
                      {item.badge > 9 ? '9+' : item.badge}
                    </span>
                  ) : null}
                </button>
            );
          })}
        </div>

        {/* Bottom Settings Button */}
        <button
          type="button"
          onClick={() => toggleDrawer(DrawerId.Settings)}
          aria-label={t.settingsTab}
          aria-pressed={activeDrawer === DrawerId.Settings}
          title={t.settingsTab}
          className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl transition-all hover:rotate-45 active:scale-95 sm:h-10 sm:w-10 ${
            activeDrawer === DrawerId.Settings
              ? 'bg-[#1C2541] text-[#00D4FF] ring-1 ring-[#00D4FF]/55'
              : 'text-slate-400 hover:bg-[#1C2541]/70 hover:text-white'
          }`}
        >
          <Settings className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
      </nav>

      {/* Collapsible Animated Drawer Panel */}
      <SidebarDrawer
        activeDrawer={activeDrawer}
        onClose={() => setActiveDrawer(DrawerId.None)}
        language={language}
        t={t}
        steamProfile={persisted.steamProfile}
        onSteamSignIn={(accountName, region) => {
          const defaultWallet =
            region.includes('USD')
              ? '$42.50'
              : region.includes('EUR')
                ? '€38.90'
                : region.includes('UAH')
                  ? '1 420 ₴'
                  : '14 850 ₸';
          setPersisted((prev) => ({
            ...prev,
            steamProfile: {
              signedIn: true,
              accountName,
              region,
              walletBalance: defaultWallet,
              level: 28,
              lastSignedIn: Date.now(),
            },
          }));
          notify(`${accountName}`);
        }}
        onSteamSignOut={() => {
          setPersisted((prev) => ({
            ...prev,
            steamProfile: { ...prev.steamProfile, signedIn: false, accountName: '' },
          }));
        }}
        steamDeals={steamDeals}
        mailState={persisted.mail}
        onMailRegisterOrOpen={(email, displayName) => {
          let toastText = '';
          setPersisted((prev) => {
            const res = registerOrOpenMailbox(
              prev.mail,
              email,
              displayName,
              steamDeals,
              newsItems,
              language,
            );
            toastText = res.isNew
              ? t.mailRegisteredToast(res.account.email)
              : t.mailOpenedToast(res.account.email);
            return { ...prev, mail: res.state };
          });
          if (toastText) notify(toastText);
        }}
        onMailSwitchAccount={(email) => {
          setPersisted((prev) => ({
            ...prev,
            mail: { ...prev.mail, activeEmail: email },
          }));
          notify(t.mailOpenedToast(email));
        }}
        onMailSignOut={() => {
          setPersisted((prev) => ({
            ...prev,
            mail: { ...prev.mail, activeEmail: null },
          }));
        }}
        onMailSend={(to, subject, body) => {
          setPersisted((prev) => {
            if (!prev.mail.activeEmail) return prev;
            const res = sendLocalMailMessage(prev.mail, prev.mail.activeEmail, to, subject, body);
            return { ...prev, mail: res.state };
          });
          notify(t.mailSentToast);
        }}
        onMailMarkRead={(id, read) => {
          setPersisted((prev) => ({
            ...prev,
            mail: markMessageRead(prev.mail, id, read),
          }));
        }}
        onMailToggleStar={(id) => {
          setPersisted((prev) => ({
            ...prev,
            mail: toggleMessageStar(prev.mail, id),
          }));
        }}
        onMailDelete={(id) => {
          setPersisted((prev) => ({
            ...prev,
            mail: deleteMailMessage(prev.mail, id),
          }));
        }}
        bookmarks={persisted.bookmarks}
        onAddBookmark={(title, url, folder) => {
          setPersisted((prev) => ({
            ...prev,
            bookmarks: [
              { id: createId('bm'), title, url, folder, createdAt: Date.now() },
              ...prev.bookmarks.filter((b) => b.url !== url),
            ],
          }));
          notify(t.bookmarked);
        }}
        onRemoveBookmark={(id) =>
          setPersisted((prev) => ({
            ...prev,
            bookmarks: prev.bookmarks.filter((b) => b.id !== id),
          }))
        }
        history={persisted.history}
        onClearHistory={() => {
          setPersisted((prev) => ({ ...prev, history: [] }));
        }}
        onRemoveHistoryItem={(id) =>
          setPersisted((prev) => ({
            ...prev,
            history: prev.history.filter((h) => h.id !== id),
          }))
        }
        downloads={persisted.downloads}
        onAddDownload={(filename, sourceUrl) => {
          setPersisted((prev) => ({
            ...prev,
            downloads: [
              {
                id: createId('dl'),
                filename,
                sourceUrl,
                sizeLabel: '12.4 MB',
                status: 'queued',
                category: filename.endsWith('.AppImage') ? 'AppImage' : 'Other',
                timestamp: Date.now(),
              },
              ...prev.downloads,
            ],
          }));
        }}
        onToggleDownloadStatus={(id) => {
          setPersisted((prev) => ({
            ...prev,
            downloads: prev.downloads.map((d) =>
              d.id === id
                ? { ...d, status: d.status === 'paused' ? 'queued' : 'paused' }
                : d,
            ),
          }));
        }}
        onRemoveDownload={(id) => {
          setPersisted((prev) => ({
            ...prev,
            downloads: prev.downloads.filter((d) => d.id !== id),
          }));
        }}
        onClearCompletedDownloads={() =>
          setPersisted((prev) => ({
            ...prev,
            downloads: prev.downloads.filter((d) => d.status !== 'completed'),
          }))
        }
        enabledExtensions={persisted.extensions}
        onToggleExtension={handleToggleExtension}
        onOpenUrl={(url) => {
          handleNavigate(url);
          if (typeof window !== 'undefined' && window.innerWidth < 768) {
            setActiveDrawer(DrawerId.None);
          }
        }}
        settings={persisted.settings}
        onUpdateSettings={handleUpdateSettings}
        onChangeSearchEngine={handleChangeSearchEngine}
        onResetAllData={() => {
          clearPersistedState();
          setPersisted(getDefaultPersistedState());
        }}
        onReplaySplash={() => setShowSplash(true)}
        gamepadStatus={gamepadStatus}
      />

      {/* Main Browser Workspace */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <BrowserChrome
          tabs={tabs}
          activeTabId={activeTab.id}
          activeTab={activeTab}
          onSelectTab={(id) => {
            setActiveTabId(id);
            setFocusedTileIndex(null);
          }}
          onCloseTab={handleCloseTab}
          onNewTab={handleNewTab}
          canBack={canGoBack(activeTab)}
          canForward={canGoForward(activeTab)}
          onBack={handleBack}
          onForward={handleForward}
          onReload={handleReload}
          onHome={handleHome}
          omniboxValue={omniboxValue}
          onOmniboxChange={setOmniboxValue}
          onOmniboxSubmit={handleNavigate}
          omniboxInputRef={omniboxInputRef}
          onFocusOmniboxTarget={() => setKeyboardTarget('omnibox')}
          searchEngine={persisted.searchEngine}
          onCycleSearchEngine={handleCycleSearchEngine}
          isBookmarked={isCurrentBookmarked}
          onToggleBookmark={handleToggleBookmark}
          zoomPercent={persisted.settings.zoomPercent}
          onAdjustZoom={handleAdjustZoom}
          isKeyboardOpen={isKeyboardOpen}
          onToggleKeyboard={() => setIsKeyboardOpen((o) => !o)}
          isFullscreen={isFullscreen}
          onToggleFullscreen={handleToggleFullscreen}
          reopenAvailable={closedTabs.length > 0}
          onReopenClosedTab={handleReopenClosedTab}
          compactTabs={hasExtension('compact-tabs')}
          t={t}
        />

        <main className="relative min-h-0 flex-1 overflow-hidden">
          {!activeTab.url ? (
            <SpeedDialView
              language={language}
              t={t}
              searchEngine={persisted.searchEngine}
              onChangeSearchEngine={handleChangeSearchEngine}
              searchValue={speedDialSearch}
              onSearchValueChange={(val) => {
                setSpeedDialSearch(val);
                if (searchValidationError) setSearchValidationError(null);
              }}
              onSubmitSearch={handleNavigate}
              searchInputRef={speedDialSearchRef}
              tiles={persisted.speedDialTiles}
              onLaunchTile={(tile) => handleNavigate(tile.url)}
              onOpenUrl={(url) => handleNavigate(url)}
              onAddTileClick={() => {
                setEditingTile(null);
                setTileModalOpen(true);
              }}
              onEditTileClick={(tile) => {
                setEditingTile(tile);
                setTileModalOpen(true);
              }}
              onDeleteTileClick={(tileId) => {
                setPersisted((prev) => ({
                  ...prev,
                  speedDialTiles: removeSpeedDialTile(prev.speedDialTiles, tileId),
                }));
              }}
              onToggleKeyboard={() => setIsKeyboardOpen((o) => !o)}
              onFocusKeyboardTarget={() => setKeyboardTarget('speed-dial')}
              focusedTileIndex={focusedTileIndex}
              showControlHints={persisted.settings.showControlHints}
              validationError={searchValidationError}
              steamDeals={steamDeals}
              steamNewReleases={steamNewReleases}
              newsItems={newsItems}
            />
          ) : (
            <WebViewport
              tab={activeTab}
              isBookmarked={isCurrentBookmarked}
              onToggleBookmark={handleToggleBookmark}
              onNavigate={handleNavigate}
              onBackHome={handleHome}
              onToggleInlinePreview={() =>
                setTabs((prev) =>
                  prev.map((tItem) =>
                    tItem.id === activeTab.id ? { ...tItem, inlinePreview: !tItem.inlinePreview } : tItem,
                  ),
                )
              }
              onOpenPackagingDrawer={() => setActiveDrawer(DrawerId.Packaging)}
              zoomPercent={persisted.settings.zoomPercent}
              trackerShieldEnabled={hasExtension('tracker-shield')}
              t={t}
            />
          )}

          {toastMessage && (
            <div
              role="status"
              aria-live="polite"
              className={`pointer-events-none fixed right-5 z-50 rounded-xl bg-[#1C2541]/95 px-4 py-2 text-xs font-medium text-white shadow-xl ring-1 ring-[#00D4FF]/45 backdrop-blur-md animate-deck-pop-in ${
                isKeyboardOpen ? 'top-24' : 'bottom-14'
              }`}
            >
              {toastMessage}
            </div>
          )}
        </main>

        {/* Steam Deck Virtual On-Screen Keyboard (Gamepad-controlled!) */}
        <VirtualKeyboard
          isOpen={isKeyboardOpen}
          targetLabel={
            keyboardTarget === 'speed-dial' && !activeTab.url
              ? t.speedDial
              : language === 'ru'
                ? 'Адресная строка'
                : 'Address Bar'
          }
          kbLang={kbLang}
          onToggleKbLang={() => {
            setKbLang((l) => (l === 'ru' ? 'en' : 'ru'));
            setKbCursor({ row: 1, col: 0 });
          }}
          shifted={kbShifted}
          onToggleShift={() => setKbShifted((s) => !s)}
          cursor={kbCursor}
          onCursorChange={setKbCursor}
          onKey={handleVirtualKey}
          onBackspace={handleVirtualBackspace}
          onClear={handleVirtualClear}
          onSubmit={handleVirtualSubmit}
          onClose={() => setIsKeyboardOpen(false)}
          t={t}
        />
      </div>

      {/* Decky Loader Quick Access Menu Overlay (Deals, New Releases, Mail) */}
      <DeckyOverlay
        isOpen={activeDrawer === DrawerId.Decky}
        onClose={() => setActiveDrawer(DrawerId.None)}
        t={t}
        steamProfile={persisted.steamProfile}
        steamDeals={steamDeals}
        steamNewReleases={steamNewReleases}
        mailState={persisted.mail}
        onOpenUrl={(url) => handleNavigate(url)}
        onOpenMailDrawer={() => setActiveDrawer(DrawerId.Mail)}
        onOpenPackagingDrawer={() => setActiveDrawer(DrawerId.Packaging)}
      />

      {/* Add / Edit Speed Dial Modal */}
      <TileModal
        isOpen={tileModalOpen}
        editingTile={editingTile}
        onClose={() => {
          setTileModalOpen(false);
          setEditingTile(null);
        }}
        onSave={(tile) => {
          setPersisted((prev) => ({
            ...prev,
            speedDialTiles: upsertSpeedDialTile(prev.speedDialTiles, tile),
          }));
        }}
        t={t}
      />
    </div>
  );
}
