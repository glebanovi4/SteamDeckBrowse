import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  Inbox,
  LogOut,
  Mail,
  PenSquare,
  Plus,
  Search,
  Send,
  Star,
  Trash2,
} from 'lucide-react';
import {
  AppLanguage,
  MailFolder,
  MailMessage,
  MailState,
} from '../types/browser';
import { Translations } from '../data/i18n';
import {
  countUnreadForMailbox,
  detectWebmailProvider,
  isValidEmail,
} from '../utils/mail';

interface MailPanelProps {
  mailState: MailState;
  language: AppLanguage;
  t: Translations;
  onRegisterOrOpen: (email: string, displayName: string) => void;
  onSwitchAccount: (email: string) => void;
  onSignOutMail: () => void;
  onSendMessage: (to: string, subject: string, body: string) => void;
  onMarkRead: (id: string, read: boolean) => void;
  onToggleStar: (id: string) => void;
  onDeleteMessage: (id: string) => void;
  onOpenUrl: (url: string) => void;
}

export const MailPanel: React.FC<MailPanelProps> = ({
  mailState,
  language,
  t,
  onRegisterOrOpen,
  onSwitchAccount,
  onSignOutMail,
  onSendMessage,
  onMarkRead,
  onToggleStar,
  onDeleteMessage,
  onOpenUrl,
}) => {
  const [emailInput, setEmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [showRegisterForm, setShowRegisterForm] = useState(false);

  const [folder, setFolder] = useState<MailFolder>('inbox');
  const [searchText, setSearchText] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);
  const [toInput, setToInput] = useState('');
  const [subjectInput, setSubjectInput] = useState('');
  const [bodyInput, setBodyInput] = useState('');

  const activeAccount = mailState.accounts.find(
    (a) => a.email === mailState.activeEmail,
  );
  const detectedProvider = detectWebmailProvider(
    showRegisterForm || !activeAccount ? emailInput : activeAccount.email,
  );

  const mailboxMessages = useMemo(() => {
    if (!activeAccount) return [];
    const needle = searchText.trim().toLowerCase();
    return mailState.messages
      .filter((m) => m.mailboxEmail === activeAccount.email)
      .filter((m) => {
        if (folder === 'starred') return Boolean(m.starred);
        return m.folder === folder;
      })
      .filter((m) => {
        if (!needle) return true;
        return (
          m.subject.toLowerCase().includes(needle) ||
          m.from.toLowerCase().includes(needle) ||
          m.fromName.toLowerCase().includes(needle) ||
          m.body.toLowerCase().includes(needle)
        );
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [activeAccount, mailState.messages, folder, searchText]);

  const selectedMessage: MailMessage | null =
    selectedId ? mailboxMessages.find((m) => m.id === selectedId) ?? null : null;

  const unreadCount = countUnreadForMailbox(mailState, activeAccount?.email ?? null);

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(emailInput)) {
      setFormError(t.mailErrorEmail);
      return;
    }
    if (!passwordInput.trim()) {
      setFormError(t.mailErrorPass);
      return;
    }
    setFormError(null);
    onRegisterOrOpen(emailInput.trim(), nameInput.trim());
    // Clear password immediately so it never lingers in state or storage
    setPasswordInput('');
    setShowRegisterForm(false);
    setSelectedId(null);
    setComposing(false);
  };

  const handleComposeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(toInput)) {
      setFormError(t.mailErrorEmail);
      return;
    }
    if (!bodyInput.trim()) return;
    setFormError(null);
    onSendMessage(toInput.trim(), subjectInput.trim(), bodyInput.trim());
    setToInput('');
    setSubjectInput('');
    setBodyInput('');
    setComposing(false);
    setFolder('sent');
  };

  const formatTime = (ts: number) => {
    try {
      const d = new Date(ts);
      const today = new Date();
      if (d.toDateString() === today.toDateString()) {
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }
      return d.toLocaleDateString(language === 'ru' ? 'ru-RU' : 'en-US', {
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return '';
    }
  };

  // Registration / Sign-in screen
  if (!activeAccount || showRegisterForm) {
    return (
      <div className="space-y-4">
        {activeAccount && (
          <button
            type="button"
            onClick={() => setShowRegisterForm(false)}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-[#00D4FF]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.mailBackToList}</span>
          </button>
        )}

        <form
          onSubmit={handleRegisterSubmit}
          noValidate
          className="space-y-3.5 rounded-2xl bg-[#0B132B] p-4 ring-1 ring-[#3A86FF]/30"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#050811] ring-1 ring-[#00D4FF]/35">
              <Mail className="h-5 w-5 text-[#00D4FF]" />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-white">
                {t.mailSignInTitle}
              </h3>
              <p className="text-[11px] text-slate-400">{t.mailTitle}</p>
            </div>
          </div>

          <div>
            <label htmlFor="mail-email-input" className="mb-1 block text-xs font-medium text-slate-300">
              {t.mailEmailLabel}
            </label>
            <input
              id="mail-email-input"
              type="email"
              value={emailInput}
              onChange={(e) => {
                setEmailInput(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="player@gmail.com"
              autoComplete="off"
              className="w-full rounded-xl bg-[#050811] px-3 py-2 text-sm text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
            />
          </div>

          <div>
            <label htmlFor="mail-name-input" className="mb-1 block text-xs font-medium text-slate-300">
              {t.mailNameLabel}
            </label>
            <input
              id="mail-name-input"
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="DeckPlayer"
              autoComplete="off"
              className="w-full rounded-xl bg-[#050811] px-3 py-2 text-sm text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
            />
          </div>

          <div>
            <label htmlFor="mail-pass-input" className="mb-1 block text-xs font-medium text-slate-300">
              {t.mailPasswordLabel}
            </label>
            <input
              id="mail-pass-input"
              type="password"
              value={passwordInput}
              onChange={(e) => {
                setPasswordInput(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="••••••••"
              autoComplete="new-password"
              className="w-full rounded-xl bg-[#050811] px-3 py-2 text-sm text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
            />
          </div>

          {formError && (
            <p className="text-xs text-rose-400" role="alert">
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="deck-btn-sheen w-full cursor-pointer rounded-xl bg-gradient-to-r from-[#3A86FF] to-[#00D4FF] py-2.5 text-sm font-semibold text-[#050811] transition-transform hover:scale-[1.01] active:scale-95"
          >
            {t.mailRegisterBtn}
          </button>

          {detectedProvider && (
            <button
              type="button"
              onClick={() => onOpenUrl(detectedProvider.url)}
              className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#1C2541] py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-[#243054] hover:text-[#00D4FF]"
            >
              <span>{t.mailOpenWebmail(detectedProvider.name)}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          )}

          <p className="text-[11px] leading-relaxed text-slate-500">
            {t.mailNotice}
          </p>
        </form>

        {/* Existing registered local mailboxes */}
        {mailState.accounts.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-slate-400">
              {t.mailSwitchAccount}
            </div>
            {mailState.accounts.map((acc) => {
              const unread = countUnreadForMailbox(mailState, acc.email);
              return (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => {
                    onSwitchAccount(acc.email);
                    setShowRegisterForm(false);
                  }}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl bg-[#0B132B]/85 px-3 py-2.5 text-left ring-1 ring-white/5 hover:bg-[#1C2541] hover:ring-[#00D4FF]/45"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-white">
                      {acc.displayName}
                    </div>
                    <div className="truncate font-mono text-[11px] text-slate-400">
                      {acc.email}
                    </div>
                  </div>
                  {unread > 0 && (
                    <span className="shrink-0 rounded-md bg-[#00D4FF] px-1.5 py-0.5 text-[10px] font-bold text-[#050811] tabular-nums">
                      {unread}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Compose view
  if (composing) {
    return (
      <form onSubmit={handleComposeSubmit} noValidate className="space-y-3 animate-deck-fade-in">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setComposing(false);
              setFormError(null);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-[#00D4FF]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.mailBackToList}</span>
          </button>
          <span className="truncate font-mono text-[11px] text-slate-500">
            {activeAccount.email}
          </span>
        </div>

        <div className="space-y-2.5 rounded-2xl bg-[#0B132B] p-3.5 ring-1 ring-white/10">
          <div>
            <label htmlFor="mail-to" className="mb-1 block text-xs text-slate-300">
              {t.mailToLabel}
            </label>
            <input
              id="mail-to"
              type="email"
              value={toInput}
              onChange={(e) => {
                setToInput(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder={activeAccount.email}
              className="w-full rounded-xl bg-[#050811] px-3 py-2 text-xs text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
            />
          </div>
          <div>
            <label htmlFor="mail-subject" className="mb-1 block text-xs text-slate-300">
              {t.mailSubjectLabel}
            </label>
            <input
              id="mail-subject"
              type="text"
              value={subjectInput}
              onChange={(e) => setSubjectInput(e.target.value)}
              className="w-full rounded-xl bg-[#050811] px-3 py-2 text-xs text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
            />
          </div>
          <div>
            <label htmlFor="mail-body" className="mb-1 block text-xs text-slate-300">
              {t.mailBodyLabel}
            </label>
            <textarea
              id="mail-body"
              rows={5}
              value={bodyInput}
              onChange={(e) => setBodyInput(e.target.value)}
              className="w-full resize-none rounded-xl bg-[#050811] px-3 py-2 text-xs leading-relaxed text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
            />
          </div>

          {formError && (
            <p className="text-xs text-rose-400" role="alert">
              {formError}
            </p>
          )}

          <button
            type="submit"
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#3A86FF] to-[#00D4FF] py-2 text-xs font-semibold text-[#050811]"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{t.mailSendBtn}</span>
          </button>
        </div>
      </form>
    );
  }

  // Message Reader View
  if (selectedMessage) {
    return (
      <div className="space-y-3 animate-deck-fade-in">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-[#00D4FF]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.mailBackToList}</span>
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onToggleStar(selectedMessage.id)}
              aria-label={t.mailStarred}
              className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-[#1C2541] ${
                selectedMessage.starred ? 'text-amber-400' : 'text-slate-400'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${selectedMessage.starred ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => {
                onDeleteMessage(selectedMessage.id);
                setSelectedId(null);
              }}
              aria-label="Delete message"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-rose-500/20 hover:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <article className="space-y-3 rounded-2xl bg-[#0B132B] p-4 ring-1 ring-white/10">
          <div>
            <h3 className="font-display text-sm font-semibold leading-snug text-white">
              {selectedMessage.subject}
            </h3>
            <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-slate-400">
              <span className="truncate">
                {selectedMessage.fromName} ({selectedMessage.from})
              </span>
              <span className="shrink-0 tabular-nums">
                {formatTime(selectedMessage.timestamp)}
              </span>
            </div>
          </div>

          <div className="whitespace-pre-line border-t border-white/10 pt-3 text-xs leading-relaxed text-slate-200">
            {selectedMessage.body}
          </div>

          {selectedMessage.linkedUrl && (
            <button
              type="button"
              onClick={() => onOpenUrl(selectedMessage.linkedUrl!)}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1C2541] py-2 text-xs font-semibold text-[#00D4FF] hover:bg-[#3A86FF] hover:text-white"
            >
              <span>{t.mailOpenLink}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          )}
        </article>
      </div>
    );
  }

  // Main Inbox View
  return (
    <div className="space-y-3.5">
      {/* Active Mailbox Card */}
      <div className="rounded-2xl bg-gradient-to-br from-[#1C2541] to-[#0B132B] p-3.5 ring-1 ring-[#00D4FF]/30">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="truncate font-display text-sm font-semibold text-white">
              {activeAccount.displayName}
            </div>
            <div className="truncate font-mono text-[11px] text-slate-400">
              {activeAccount.email}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setShowRegisterForm(true)}
              aria-label={t.mailAddAccount}
              title={t.mailAddAccount}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-[#050811]/70 text-slate-300 hover:text-[#00D4FF]"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onSignOutMail}
              aria-label={t.mailSignOut}
              title={t.mailSignOut}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-[#050811]/70 text-slate-300 hover:text-rose-300"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setComposing(true);
              setFormError(null);
            }}
            className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#3A86FF] to-[#00D4FF] py-2 text-xs font-semibold text-[#050811]"
          >
            <PenSquare className="h-3.5 w-3.5" />
            <span>{t.mailCompose}</span>
          </button>
          {detectedProvider && (
            <button
              type="button"
              onClick={() => onOpenUrl(detectedProvider.url)}
              className="flex cursor-pointer items-center gap-1 rounded-xl bg-[#050811]/80 px-2.5 py-2 text-[11px] font-medium text-slate-200 hover:text-[#00D4FF]"
              title={t.mailOpenWebmail(detectedProvider.name)}
            >
              <span>{detectedProvider.name}</span>
              <ExternalLink className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Folder Tabs */}
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#050811] p-1">
        {(
          [
            { id: 'inbox', label: t.mailInbox, icon: <Inbox className="h-3.5 w-3.5" />, badge: unreadCount },
            { id: 'sent', label: t.mailSent, icon: <Send className="h-3.5 w-3.5" />, badge: 0 },
            { id: 'starred', label: t.mailStarred, icon: <Star className="h-3.5 w-3.5" />, badge: 0 },
          ] as const
        ).map((tab) => {
          const active = folder === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFolder(tab.id)}
              className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#1C2541] text-[#00D4FF]'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.icon}
              <span className="truncate">{tab.label}</span>
              {tab.badge > 0 && (
                <span className="ml-0.5 text-[10px] font-bold text-[#00D4FF] tabular-nums">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
        <label htmlFor="mail-search" className="sr-only">{t.mailSearchPlaceholder}</label>
        <input
          id="mail-search"
          type="text"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder={t.mailSearchPlaceholder}
          className="w-full rounded-xl bg-[#050811] py-2 pr-3 pl-9 text-xs text-slate-100 placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
        />
      </div>

      {/* Messages List */}
      {mailboxMessages.length === 0 ? (
        <p className="py-10 text-center text-xs text-slate-500">{t.mailEmpty}</p>
      ) : (
        <ul className="space-y-2">
          {mailboxMessages.map((msg) => (
            <li key={msg.id}>
              <button
                type="button"
                onClick={() => {
                  setSelectedId(msg.id);
                  if (!msg.read) onMarkRead(msg.id, true);
                }}
                className={`group flex w-full cursor-pointer flex-col gap-1 rounded-xl p-3 text-left ring-1 transition-all hover:bg-[#1C2541] active:scale-[0.99] ${
                  msg.read
                    ? 'bg-[#0B132B]/75 ring-white/5'
                    : 'bg-[#101C3B] ring-[#00D4FF]/35'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`truncate text-xs ${
                      msg.read ? 'font-medium text-slate-300' : 'font-semibold text-white'
                    }`}
                  >
                    {msg.fromName}
                  </span>
                  <span className="shrink-0 text-[10px] text-slate-500 tabular-nums">
                    {formatTime(msg.timestamp)}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {!msg.read && (
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#00D4FF]" aria-hidden="true" />
                  )}
                  <span className="truncate text-xs font-medium text-slate-100 group-hover:text-[#00D4FF]">
                    {msg.subject}
                  </span>
                </div>
                <div className="line-clamp-1 text-[11px] text-slate-400">
                  {msg.body}
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
