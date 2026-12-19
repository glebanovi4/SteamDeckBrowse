export enum SearchEngineId {
  Google = 'google',
  Yandex = 'yandex',
  DuckDuckGo = 'duckduckgo',
}

export enum DrawerId {
  None = 'none',
  Steam = 'steam',
  Mail = 'mail',
  Bookmarks = 'bookmarks',
  History = 'history',
  Downloads = 'downloads',
  Extensions = 'extensions',
  Decky = 'decky',
  Controls = 'controls',
  Packaging = 'packaging',
  Settings = 'settings',
}

export enum AccentPreset {
  ElectricCyan = 'cyan',
  CobaltBlue = 'blue',
  GlacierIce = 'ice',
}

export type AppLanguage = 'en' | 'ru';

export type ExtensionId =
  | 'new-year-theme'
  | 'oled-black'
  | 'compact-tabs'
  | 'tracker-shield'
  | 'high-focus';

export interface ExtensionItem {
  id: ExtensionId;
  nameEn: string;
  nameRu: string;
  descEn: string;
  descRu: string;
  category: 'Theme' | 'Privacy' | 'Deck UX';
  version: string;
  enabled: boolean;
}

export interface SteamProfile {
  signedIn: boolean;
  accountName: string;
  region: string;
  walletBalance: string;
  level: number;
  lastSignedIn?: number;
}

export type MailFolder = 'inbox' | 'sent' | 'starred';

export interface MailMessage {
  id: string;
  mailboxEmail: string;
  folder: 'inbox' | 'sent';
  from: string;
  fromName: string;
  to: string;
  subject: string;
  body: string;
  timestamp: number;
  read: boolean;
  starred?: boolean;
  linkedUrl?: string;
}

export interface MailAccount {
  email: string;
  displayName: string;
  provider: string;
  createdAt: number;
}

export interface MailState {
  activeEmail: string | null;
  accounts: MailAccount[];
  messages: MailMessage[];
}

export interface SteamDealItem {
  id: number;
  name: string;
  discountPercent: number;
  originalPrice: string;
  finalPrice: string;
  imageUrl?: string;
  storeUrl: string;
  platforms: string;
  tag?: 'deal' | 'new';
}

export interface FreeGameItem {
  id: string;
  name: string;
  genre: string;
  license: string;
  descriptionEn: string;
  descriptionRu: string;
  url: string;
  accentHex: string;
}

export interface HomebrewRomItem {
  id: string;
  name: string;
  platform: string;
  emulator: string;
  license: string;
  url: string;
  accentHex: string;
}

export interface NewsArticle {
  title: string;
  url: string;
  date: string;
  excerpt: string;
  source: string;
}

export interface SearchEngineConfig {
  id: SearchEngineId;
  name: string;
  shortLabel: string;
  searchUrlTemplate: string;
  homeUrl: string;
  accentColor: string;
  placeholder: string;
}

export interface SpeedDialTile {
  id: string;
  title: string;
  url: string;
  category: string;
  accentHex: string;
  iconKey: string;
  subtitle?: string;
  isDefault?: boolean;
}

export interface BrowserTab {
  id: string;
  title: string;
  url: string; // '' means Speed Dial / New Tab
  historyStack: string[];
  historyIndex: number;
  isLoading: boolean;
  isPinned?: boolean;
  searchQuery?: string;
  searchEngineId?: SearchEngineId;
  inlinePreview?: boolean;
  lastUpdated: number;
}

export interface BookmarkItem {
  id: string;
  title: string;
  url: string;
  folder: string;
  createdAt: number;
}

export interface HistoryEntry {
  id: string;
  title: string;
  url: string;
  visitedAt: number;
  searchEngineId?: SearchEngineId;
}

export interface DownloadItem {
  id: string;
  filename: string;
  sourceUrl: string;
  sizeLabel: string;
  status: 'completed' | 'queued' | 'paused';
  category: 'AppImage' | 'Mod' | 'Driver' | 'Archive' | 'Other';
  timestamp: number;
}

export interface BrowserSettings {
  language: AppLanguage;
  defaultSearchEngine: SearchEngineId;
  zoomPercent: number;
  showSplashOnLaunch: boolean;
  reduceMotion: boolean;
  showControlHints: boolean;
  borderlessHint: boolean;
  compactTabs: boolean;
  accentPreset: AccentPreset;
  userAgentPreset: 'steamos' | 'desktop-linux' | 'chrome-windows';
}

export interface PersistedBrowserState {
  searchEngine: SearchEngineId;
  speedDialTiles: SpeedDialTile[];
  bookmarks: BookmarkItem[];
  history: HistoryEntry[];
  downloads: DownloadItem[];
  extensions: ExtensionId[];
  steamProfile: SteamProfile;
  mail: MailState;
  settings: BrowserSettings;
}

export interface SiteQuickLink {
  label: string;
  url: string;
}

export interface KnownSiteInfo {
  domain: string;
  title: string;
  description: string;
  category: string;
  accentHex: string;
  iconKey: string;
  quickLinks: SiteQuickLink[];
}

export interface GamepadMappingItem {
  button: string;
  actionEn: string;
  actionRu: string;
  keyboardFallback: string;
  context: string;
}

export interface DeckBrowseElectronBridge {
  isElectron: boolean;
  platform: string;
  arch: string;
  setFullscreen: (enabled: boolean) => Promise<boolean>;
  toggleFullscreen: () => Promise<boolean>;
  minimize: () => void;
  close: () => void;
  openExternal: (url: string) => Promise<void>;
  getVersion: () => Promise<string>;
}

declare global {
  interface Window {
    deckBrowse?: DeckBrowseElectronBridge;
  }
}
