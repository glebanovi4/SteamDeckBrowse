import {
  AppLanguage,
  MailAccount,
  MailMessage,
  MailState,
  NewsArticle,
  SteamDealItem,
} from '../types/browser';

export interface WebmailProviderInfo {
  name: string;
  url: string;
}

const KNOWN_WEBMAIL: Record<string, WebmailProviderInfo> = {
  'gmail.com': { name: 'Gmail', url: 'https://mail.google.com/' },
  'googlemail.com': { name: 'Gmail', url: 'https://mail.google.com/' },
  'yandex.ru': { name: 'Yandex Mail', url: 'https://mail.yandex.ru/' },
  'ya.ru': { name: 'Yandex Mail', url: 'https://mail.yandex.ru/' },
  'yandex.com': { name: 'Yandex Mail', url: 'https://mail.yandex.com/' },
  'mail.ru': { name: 'Mail.ru', url: 'https://e.mail.ru/' },
  'bk.ru': { name: 'Mail.ru', url: 'https://e.mail.ru/' },
  'inbox.ru': { name: 'Mail.ru', url: 'https://e.mail.ru/' },
  'list.ru': { name: 'Mail.ru', url: 'https://e.mail.ru/' },
  'outlook.com': { name: 'Outlook', url: 'https://outlook.live.com/' },
  'hotmail.com': { name: 'Outlook', url: 'https://outlook.live.com/' },
  'live.com': { name: 'Outlook', url: 'https://outlook.live.com/' },
  'proton.me': { name: 'Proton Mail', url: 'https://mail.proton.me/' },
  'protonmail.com': { name: 'Proton Mail', url: 'https://mail.proton.me/' },
  'icloud.com': { name: 'iCloud Mail', url: 'https://www.icloud.com/mail' },
};

export function createEmptyMailState(): MailState {
  return {
    activeEmail: null,
    accounts: [],
    messages: [],
  };
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidEmail(raw: string): boolean {
  const email = normalizeEmail(raw);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function detectWebmailProvider(raw: string): WebmailProviderInfo | null {
  const email = normalizeEmail(raw);
  const at = email.lastIndexOf('@');
  if (at === -1) return null;
  const domain = email.slice(at + 1);
  return KNOWN_WEBMAIL[domain] ?? null;
}

function makeMailId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function buildWelcomeMessages(
  email: string,
  displayName: string,
  steamDeals: SteamDealItem[],
  newsItems: NewsArticle[],
  lang: AppLanguage,
): MailMessage[] {
  const now = Date.now();
  const normalized = normalizeEmail(email);
  const topDeals = steamDeals.slice(0, 3);
  const topNews = newsItems[0];

  const dealLines = topDeals.length
    ? topDeals
        .map((d) =>
          d.discountPercent > 0
            ? `• ${d.name} — -${d.discountPercent}% (${d.finalPrice})`
            : `• ${d.name} — ${d.finalPrice}`,
        )
        .join('\n')
    : lang === 'ru'
      ? '• Откройте вкладку Steam или плагин Decky для просмотра свежих скидок.'
      : '• Open the Steam tab or Decky menu to browse live deals.';

  const welcomeBody =
    lang === 'ru'
      ? `Привет, ${displayName}!\n\nПочтовый ящик ${normalized} зарегистрирован локально в DeckBrowse.\n\nЗдесь вы можете:\n• Получать дайджесты скидок Steam и новостей SteamDeckBase.\n• Писать, отправлять и сохранять письма между локальными ящиками DeckBrowse.\n• Просматривать свежие письма прямо из расширения Decky.\n\nПримечание: ради безопасности сторонние ящики (Gmail, Yandex, Mail.ru) без авторизации владельца не читаются.`
      : `Welcome, ${displayName}!\n\nMailbox ${normalized} is now registered locally in DeckBrowse.\n\nHere you can:\n• Receive Steam deal digests and SteamDeckBase news alerts.\n• Compose, send, and archive messages between local DeckBrowse accounts.\n• Check unread messages directly inside the Decky Quick Access menu.\n\nNote: for privacy and security, external mailboxes (Gmail, Yandex, Mail.ru) are not accessed without owner authorization.`;

  const list: MailMessage[] = [
    {
      id: makeMailId('msg'),
      mailboxEmail: normalized,
      folder: 'inbox',
      from: 'welcome@deckbrowse.local',
      fromName: 'DeckBrowse',
      to: normalized,
      subject:
        lang === 'ru'
          ? 'Добро пожаловать в DeckBrowse Почту!'
          : 'Welcome to DeckBrowse Mail!',
      body: welcomeBody,
      timestamp: now,
      read: false,
      starred: true,
    },
    {
      id: makeMailId('msg'),
      mailboxEmail: normalized,
      folder: 'inbox',
      from: 'deals@deckbrowse.local',
      fromName: 'Steam Deals Digest',
      to: normalized,
      subject:
        lang === 'ru'
          ? 'Скидки дня для Steam Deck'
          : 'Today’s Steam Deck Deals',
      body:
        lang === 'ru'
          ? `Подборка актуальных скидок в Steam:\n\n${dealLines}\n\nНажмите кнопку ниже, чтобы открыть магазин Steam внутри DeckBrowse.`
          : `Featured Steam specials right now:\n\n${dealLines}\n\nUse the button below to open the Steam Store inside DeckBrowse.`,
      timestamp: now - 1000 * 60 * 18,
      read: false,
      linkedUrl: topDeals[0]?.storeUrl ?? 'https://store.steampowered.com/specials',
    },
  ];

  if (topNews) {
    list.push({
      id: makeMailId('msg'),
      mailboxEmail: normalized,
      folder: 'inbox',
      from: 'news@steamdeckbase.org',
      fromName: 'SteamDeckBase',
      to: normalized,
      subject: topNews.title,
      body: `${topNews.excerpt || topNews.title}\n\n${
        lang === 'ru'
          ? 'Откройте статью прямо внутри DeckBrowse.'
          : 'Open this article directly inside DeckBrowse.'
      }`,
      timestamp: now - 1000 * 60 * 95,
      read: true,
      linkedUrl: topNews.url,
    });
  }

  return list;
}

export function registerOrOpenMailbox(
  state: MailState,
  rawEmail: string,
  rawDisplayName: string,
  steamDeals: SteamDealItem[],
  newsItems: NewsArticle[],
  lang: AppLanguage,
): { state: MailState; account: MailAccount; isNew: boolean } {
  const email = normalizeEmail(rawEmail);
  const existing = state.accounts.find((a) => a.email === email);
  if (existing) {
    return {
      state: { ...state, activeEmail: existing.email },
      account: existing,
      isNew: false,
    };
  }

  const displayName = rawDisplayName.trim() || email.split('@')[0] || 'Player';
  const provider = detectWebmailProvider(email)?.name ?? 'DeckBrowse Local';
  const account: MailAccount = {
    email,
    displayName,
    provider,
    createdAt: Date.now(),
  };
  const welcome = buildWelcomeMessages(email, displayName, steamDeals, newsItems, lang);

  return {
    state: {
      activeEmail: email,
      accounts: [account, ...state.accounts],
      messages: [...welcome, ...state.messages],
    },
    account,
    isNew: true,
  };
}

export function sendLocalMailMessage(
  state: MailState,
  fromEmail: string,
  toRaw: string,
  subjectRaw: string,
  bodyRaw: string,
): { state: MailState; sentMessage: MailMessage } {
  const from = normalizeEmail(fromEmail);
  const to = normalizeEmail(toRaw);
  const sender = state.accounts.find((a) => a.email === from);
  const now = Date.now();
  const subject = subjectRaw.trim() || '(Без темы)';
  const body = bodyRaw.trim();

  const sentMessage: MailMessage = {
    id: makeMailId('msg'),
    mailboxEmail: from,
    folder: 'sent',
    from,
    fromName: sender?.displayName ?? from.split('@')[0],
    to,
    subject,
    body,
    timestamp: now,
    read: true,
  };

  const nextMessages: MailMessage[] = [sentMessage, ...state.messages];

  // Deliver to local DeckBrowse inbox if recipient is registered locally (including sending to self)
  const localRecipient = state.accounts.find((a) => a.email === to);
  if (localRecipient) {
    nextMessages.unshift({
      id: makeMailId('msg'),
      mailboxEmail: localRecipient.email,
      folder: 'inbox',
      from,
      fromName: sender?.displayName ?? from.split('@')[0],
      to,
      subject,
      body,
      timestamp: now,
      read: false,
    });
  }

  return {
    state: {
      ...state,
      messages: nextMessages,
    },
    sentMessage,
  };
}

export function markMessageRead(state: MailState, id: string, read = true): MailState {
  return {
    ...state,
    messages: state.messages.map((m) => (m.id === id ? { ...m, read } : m)),
  };
}

export function toggleMessageStar(state: MailState, id: string): MailState {
  return {
    ...state,
    messages: state.messages.map((m) =>
      m.id === id ? { ...m, starred: !m.starred } : m,
    ),
  };
}

export function deleteMailMessage(state: MailState, id: string): MailState {
  return {
    ...state,
    messages: state.messages.filter((m) => m.id !== id),
  };
}

export function countUnreadForMailbox(state: MailState, email: string | null): number {
  if (!email) return 0;
  const target = normalizeEmail(email);
  return state.messages.filter(
    (m) => m.mailboxEmail === target && m.folder === 'inbox' && !m.read,
  ).length;
}
