import {
  BookmarkItem,
  BrowserTab,
  HistoryEntry,
  SearchEngineId,
  SpeedDialTile,
} from '../types/browser';
import { extractDomain, inferTitleFromUrl, resolveOmniboxInput } from './url';

let counter = 0;
export function createId(prefix: string): string {
  counter += 1;
  return `${prefix}-${Date.now().toString(36)}-${counter.toString(36)}`;
}

export function createTab(
  overrides: Partial<BrowserTab> = {},
  id: string = createId('tab'),
): BrowserTab {
  const initialUrl = overrides.url ?? '';
  return {
    id,
    title: overrides.title ?? (initialUrl ? inferTitleFromUrl(initialUrl) : 'Speed Dial'),
    url: initialUrl,
    historyStack: overrides.historyStack ?? [initialUrl],
    historyIndex: overrides.historyIndex ?? 0,
    isLoading: overrides.isLoading ?? false,
    isPinned: overrides.isPinned ?? false,
    searchQuery: overrides.searchQuery,
    searchEngineId: overrides.searchEngineId,
    inlinePreview: overrides.inlinePreview ?? false,
    lastUpdated: overrides.lastUpdated ?? Date.now(),
  };
}

export function navigateTab(
  tabs: BrowserTab[],
  tabId: string,
  rawInput: string,
  engineId: SearchEngineId,
): { tabs: BrowserTab[]; resolvedUrl: string; resolvedTitle: string; error?: string; searchEngineId?: SearchEngineId } {
  const resolved = resolveOmniboxInput(rawInput, engineId);
  if (resolved.kind === 'blocked') {
    return {
      tabs,
      resolvedUrl: '',
      resolvedTitle: 'Blocked Address',
      error: resolved.error,
    };
  }

  const nextTabs = tabs.map((tab) => {
    if (tab.id !== tabId) return tab;
    const baseStack = tab.historyStack.slice(0, tab.historyIndex + 1);
    const shouldPush = baseStack[baseStack.length - 1] !== resolved.url;
    const nextStack = shouldPush ? [...baseStack, resolved.url] : baseStack;
    const nextIndex = nextStack.length - 1;

    return {
      ...tab,
      url: resolved.url,
      title: resolved.title,
      historyStack: nextStack,
      historyIndex: nextIndex,
      searchQuery: resolved.searchQuery,
      searchEngineId: resolved.searchEngineId,
      inlinePreview: false,
      lastUpdated: Date.now(),
    };
  });

  return {
    tabs: nextTabs,
    resolvedUrl: resolved.url,
    resolvedTitle: resolved.title,
    searchEngineId: resolved.searchEngineId,
  };
}

export function goTabBack(tabs: BrowserTab[], tabId: string): BrowserTab[] {
  return tabs.map((tab) => {
    if (tab.id !== tabId || tab.historyIndex <= 0) return tab;
    const nextIndex = tab.historyIndex - 1;
    const nextUrl = tab.historyStack[nextIndex] ?? '';
    return {
      ...tab,
      url: nextUrl,
      title: nextUrl ? inferTitleFromUrl(nextUrl) : 'Speed Dial',
      historyIndex: nextIndex,
      inlinePreview: false,
      lastUpdated: Date.now(),
    };
  });
}

export function goTabForward(tabs: BrowserTab[], tabId: string): BrowserTab[] {
  return tabs.map((tab) => {
    if (tab.id !== tabId || tab.historyIndex >= tab.historyStack.length - 1) return tab;
    const nextIndex = tab.historyIndex + 1;
    const nextUrl = tab.historyStack[nextIndex] ?? '';
    return {
      ...tab,
      url: nextUrl,
      title: nextUrl ? inferTitleFromUrl(nextUrl) : 'Speed Dial',
      historyIndex: nextIndex,
      inlinePreview: false,
      lastUpdated: Date.now(),
    };
  });
}

export function canGoBack(tab: BrowserTab | undefined): boolean {
  return Boolean(tab && tab.historyIndex > 0);
}

export function canGoForward(tab: BrowserTab | undefined): boolean {
  return Boolean(tab && tab.historyIndex < tab.historyStack.length - 1);
}

export function closeTabById(
  tabs: BrowserTab[],
  activeTabId: string,
  tabIdToClose: string,
): { tabs: BrowserTab[]; activeTabId: string; closedTab: BrowserTab | null } {
  const index = tabs.findIndex((t) => t.id === tabIdToClose);
  if (index === -1) {
    return { tabs, activeTabId, closedTab: null };
  }
  const closedTab = tabs[index];
  if (tabs.length === 1) {
    const fresh = createTab();
    return { tabs: [fresh], activeTabId: fresh.id, closedTab };
  }

  const remaining = tabs.filter((t) => t.id !== tabIdToClose);
  let nextActive = activeTabId;
  if (activeTabId === tabIdToClose) {
    const nextIndex = Math.min(index, remaining.length - 1);
    nextActive = remaining[nextIndex].id;
  }

  return { tabs: remaining, activeTabId: nextActive, closedTab };
}

export function cycleActiveTab(tabs: BrowserTab[], activeTabId: string, delta: -1 | 1): string {
  if (tabs.length <= 1) return activeTabId;
  const idx = tabs.findIndex((t) => t.id === activeTabId);
  if (idx === -1) return tabs[0].id;
  const next = (idx + delta + tabs.length) % tabs.length;
  return tabs[next].id;
}

export function toggleBookmarkEntry(
  bookmarks: BookmarkItem[],
  url: string,
  title: string,
  folder: string = 'Gaming',
): { bookmarks: BookmarkItem[]; added: boolean } {
  if (!url) return { bookmarks, added: false };
  const normalized = url.trim();
  const existing = bookmarks.find((b) => b.url === normalized);
  if (existing) {
    return {
      bookmarks: bookmarks.filter((b) => b.id !== existing.id),
      added: false,
    };
  }
  const item: BookmarkItem = {
    id: createId('bm'),
    title: title.trim() || inferTitleFromUrl(normalized),
    url: normalized,
    folder,
    createdAt: Date.now(),
  };
  return {
    bookmarks: [item, ...bookmarks],
    added: true,
  };
}

export function recordHistoryEntry(
  history: HistoryEntry[],
  url: string,
  title: string,
  searchEngineId?: SearchEngineId,
  maxEntries: number = 100,
): HistoryEntry[] {
  if (!url) return history;
  const filtered = history.filter((item) => item.url !== url);
  const entry: HistoryEntry = {
    id: createId('hist'),
    title: title.trim() || inferTitleFromUrl(url),
    url,
    visitedAt: Date.now(),
    searchEngineId,
  };
  return [entry, ...filtered].slice(0, maxEntries);
}

export function upsertSpeedDialTile(
  tiles: SpeedDialTile[],
  nextTile: SpeedDialTile,
): SpeedDialTile[] {
  const exists = tiles.some((t) => t.id === nextTile.id);
  if (exists) {
    return tiles.map((t) => (t.id === nextTile.id ? nextTile : t));
  }
  return [...tiles, nextTile];
}

export function removeSpeedDialTile(tiles: SpeedDialTile[], tileId: string): SpeedDialTile[] {
  return tiles.filter((t) => t.id !== tileId);
}

export function filterByQuery<T extends { title: string; url: string }>(
  items: T[],
  query: string,
): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  return items.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      item.url.toLowerCase().includes(q) ||
      extractDomain(item.url).toLowerCase().includes(q),
  );
}
