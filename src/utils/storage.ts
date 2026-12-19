import {
  DEFAULT_BOOKMARKS,
  DEFAULT_DOWNLOADS,
  DEFAULT_ENABLED_EXTENSIONS,
  DEFAULT_SETTINGS,
  DEFAULT_SPEED_DIAL_TILES,
  DEFAULT_STEAM_PROFILE,
  STORAGE_KEY,
} from '../data/defaults';
import { ExtensionId, MailAccount, MailMessage, PersistedBrowserState, SearchEngineId } from '../types/browser';
import { createEmptyMailState } from './mail';

export function getDefaultPersistedState(): PersistedBrowserState {
  return {
    searchEngine: SearchEngineId.Google,
    speedDialTiles: DEFAULT_SPEED_DIAL_TILES,
    bookmarks: DEFAULT_BOOKMARKS,
    history: [],
    downloads: DEFAULT_DOWNLOADS,
    extensions: DEFAULT_ENABLED_EXTENSIONS,
    steamProfile: DEFAULT_STEAM_PROFILE,
    mail: createEmptyMailState(),
    settings: DEFAULT_SETTINGS,
  };
}

export function loadPersistedState(): PersistedBrowserState {
  if (typeof window === 'undefined') {
    return getDefaultPersistedState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultPersistedState();
    const parsed = JSON.parse(raw) as Partial<PersistedBrowserState>;
    const validEngine = Object.values(SearchEngineId).includes(parsed.searchEngine as SearchEngineId)
      ? (parsed.searchEngine as SearchEngineId)
      : SearchEngineId.Google;

    const mergedSettings = {
      ...DEFAULT_SETTINGS,
      ...(parsed.settings ?? {}),
      defaultSearchEngine: validEngine,
      language: parsed.settings?.language === 'en' ? 'en' : 'ru',
    } as PersistedBrowserState['settings'];

    return {
      searchEngine: validEngine,
      speedDialTiles:
        Array.isArray(parsed.speedDialTiles) && parsed.speedDialTiles.length > 0
          ? parsed.speedDialTiles
          : DEFAULT_SPEED_DIAL_TILES,
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : DEFAULT_BOOKMARKS,
      history: Array.isArray(parsed.history) ? parsed.history : [],
      downloads: Array.isArray(parsed.downloads) ? parsed.downloads : DEFAULT_DOWNLOADS,
      extensions: Array.isArray(parsed.extensions)
        ? (parsed.extensions as ExtensionId[])
        : DEFAULT_ENABLED_EXTENSIONS,
      steamProfile: {
        ...DEFAULT_STEAM_PROFILE,
        ...(parsed.steamProfile ?? {}),
      },
      mail: {
        activeEmail:
          typeof parsed.mail?.activeEmail === 'string' ? parsed.mail.activeEmail : null,
        accounts: Array.isArray(parsed.mail?.accounts)
          ? (parsed.mail.accounts as MailAccount[])
          : [],
        messages: Array.isArray(parsed.mail?.messages)
          ? (parsed.mail.messages as MailMessage[])
          : [],
      },
      settings: mergedSettings,
    };
  } catch {
    return getDefaultPersistedState();
  }
}

export function savePersistedState(state: PersistedBrowserState): void {
  if (typeof window === 'undefined') return;
  try {
    // Security: ensure no accidental password field is ever persisted for Steam or Mail
    const safeSteam = {
      signedIn: Boolean(state.steamProfile.signedIn),
      accountName: state.steamProfile.accountName,
      region: state.steamProfile.region,
      walletBalance: state.steamProfile.walletBalance,
      level: state.steamProfile.level,
      lastSignedIn: state.steamProfile.lastSignedIn,
    };
    const safeMail = {
      activeEmail: state.mail.activeEmail,
      accounts: state.mail.accounts.map((a) => ({
        email: a.email,
        displayName: a.displayName,
        provider: a.provider,
        createdAt: a.createdAt,
      })),
      messages: state.mail.messages.slice(0, 120),
    };
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...state, steamProfile: safeSteam, mail: safeMail }),
    );
  } catch {
    // Ignore storage quota errors silently
  }
}

export function clearPersistedState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
