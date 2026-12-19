import React, { useState } from 'react';
import {
  ExternalLink,
  Mail,
  Package,
  Sparkles,
  Tag,
  Wallet,
  X,
} from 'lucide-react';
import {
  MailState,
  SteamDealItem,
  SteamProfile,
} from '../types/browser';
import { Translations } from '../data/i18n';
import { countUnreadForMailbox } from '../utils/mail';
import { DECK_LOGO_SRC } from '../data/defaults';

interface DeckyOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  t: Translations;
  steamProfile: SteamProfile;
  steamDeals: SteamDealItem[];
  steamNewReleases: SteamDealItem[];
  mailState: MailState;
  onOpenUrl: (url: string) => void;
  onOpenMailDrawer: () => void;
  onOpenPackagingDrawer: () => void;
}

type DeckyTab = 'deals' | 'new' | 'mail';

export const DeckyOverlay: React.FC<DeckyOverlayProps> = ({
  isOpen,
  onClose,
  t,
  steamProfile,
  steamDeals,
  steamNewReleases,
  mailState,
  onOpenUrl,
  onOpenMailDrawer,
  onOpenPackagingDrawer,
}) => {
  const [activeTab, setActiveTab] = useState<DeckyTab>('deals');

  if (!isOpen) return null;

  const activeEmail = mailState.activeEmail;
  const unread = countUnreadForMailbox(mailState, activeEmail);
  const inboxPreview = activeEmail
    ? mailState.messages
        .filter((m) => m.mailboxEmail === activeEmail && m.folder === 'inbox')
        .sort((a, b) => b.timestamp - a.timestamp)
        .slice(0, 6)
    : [];

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        data-gamepad-scope="decky"
        aria-label={t.deckyTitle}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-[340px] flex-col border-l border-[#00D4FF]/30 bg-[#0B111E]/97 shadow-[-16px_0_48px_rgba(0,0,0,0.65)] animate-deck-drawer-in"
      >
        {/* Decky QAM Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#050811]/90 px-4 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={DECK_LOGO_SRC}
              alt="DeckBrowse Decky plugin"
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-lg object-contain ring-1 ring-[#00D4FF]/40"
            />
            <div className="min-w-0">
              <div className="truncate font-display text-sm font-semibold text-white">
                {t.deckyTitle}
              </div>
              <div className="truncate text-[10px] text-slate-400">
                {t.deckySubtitle}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${t.deckyTitle}`}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 hover:bg-[#1C2541] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Optional Steam Wallet Status Bar */}
        {steamProfile.signedIn && (
          <div className="flex items-center justify-between border-b border-white/10 bg-[#111B33]/80 px-4 py-2 text-xs">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Wallet className="h-3.5 w-3.5 text-[#00D4FF]" />
              <span className="truncate">{steamProfile.accountName}</span>
            </span>
            <span className="font-mono font-semibold text-[#00D4FF] tabular-nums">
              {steamProfile.walletBalance}
            </span>
          </div>
        )}

        {/* 3 Decky Plugin Tabs: Deals / New / Mail */}
        <div className="grid grid-cols-3 gap-1 border-b border-white/10 bg-[#070D1B] p-2">
          <button
            type="button"
            onClick={() => setActiveTab('deals')}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
              activeTab === 'deals'
                ? 'bg-[#00D4FF] text-[#050811]'
                : 'bg-[#0B132B] text-slate-300 hover:bg-[#1C2541]'
            }`}
          >
            <Tag className="h-3.5 w-3.5" />
            <span>{t.deckyDealsTab}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('new')}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
              activeTab === 'new'
                ? 'bg-[#00D4FF] text-[#050811]'
                : 'bg-[#0B132B] text-slate-300 hover:bg-[#1C2541]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t.deckyNewTab}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('mail')}
            className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-all ${
              activeTab === 'mail'
                ? 'bg-[#00D4FF] text-[#050811]'
                : 'bg-[#0B132B] text-slate-300 hover:bg-[#1C2541]'
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            <span>{t.deckyMailTab}</span>
            {unread > 0 && (
              <span
                className={`rounded px-1 text-[10px] font-bold tabular-nums ${
                  activeTab === 'mail' ? 'bg-[#050811] text-[#00D4FF]' : 'bg-[#00D4FF] text-[#050811]'
                }`}
              >
                {unread}
              </span>
            )}
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto deck-scroll p-3 space-y-2">
          {activeTab === 'deals' && (
            <>
              {steamDeals.map((game) => (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => {
                    onOpenUrl(game.storeUrl);
                    onClose();
                  }}
                  className="group flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl bg-[#131C33] p-3 text-left ring-1 ring-white/10 transition-all hover:bg-[#1C2541] hover:ring-[#00D4FF]/55"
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
                      <div className="text-[11px] font-bold text-emerald-400">
                        -{game.discountPercent}%
                      </div>
                    )}
                    <div className="text-white">{game.finalPrice}</div>
                  </div>
                </button>
              ))}
            </>
          )}

          {activeTab === 'new' && (
            <>
              {steamNewReleases.map((game) => (
                <button
                  key={game.id}
                  type="button"
                  onClick={() => {
                    onOpenUrl(game.storeUrl);
                    onClose();
                  }}
                  className="group flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl bg-[#131C33] p-3 text-left ring-1 ring-white/10 transition-all hover:bg-[#1C2541] hover:ring-[#3A86FF]/60"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-white group-hover:text-[#00D4FF]">
                      {game.name}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">
                      {game.platforms}
                    </div>
                  </div>
                  <div className="shrink-0 font-mono text-xs font-semibold text-[#00D4FF] tabular-nums">
                    {game.finalPrice}
                  </div>
                </button>
              ))}
            </>
          )}

          {activeTab === 'mail' && (
            <div className="space-y-2">
              {!activeEmail || inboxPreview.length === 0 ? (
                <div className="rounded-xl bg-[#131C33] p-4 text-center">
                  <Mail className="mx-auto mb-2 h-6 w-6 text-slate-500" />
                  <p className="text-xs text-slate-300">{t.deckyNoMail}</p>
                  <button
                    type="button"
                    onClick={() => {
                      onOpenMailDrawer();
                      onClose();
                    }}
                    className="mt-3 w-full cursor-pointer rounded-xl bg-[#00D4FF] py-2 text-xs font-semibold text-[#050811]"
                  >
                    {t.deckyOpenMail}
                  </button>
                </div>
              ) : (
                <>
                  {inboxPreview.map((msg) => (
                    <button
                      key={msg.id}
                      type="button"
                      onClick={() => {
                        if (msg.linkedUrl) onOpenUrl(msg.linkedUrl);
                        else onOpenMailDrawer();
                        onClose();
                      }}
                      className="flex w-full cursor-pointer flex-col gap-1 rounded-xl bg-[#131C33] p-3 text-left ring-1 ring-white/10 hover:bg-[#1C2541] hover:ring-[#00D4FF]/45"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[11px] font-semibold text-[#00D4FF]">
                          {msg.fromName}
                        </span>
                        {!msg.read && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#00D4FF]" />
                        )}
                      </div>
                      <div className="truncate text-xs font-semibold text-white">
                        {msg.subject}
                      </div>
                      <div className="line-clamp-2 text-[11px] text-slate-400">
                        {msg.body}
                      </div>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      onOpenMailDrawer();
                      onClose();
                    }}
                    className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#1C2541] py-2 text-xs font-semibold text-white hover:bg-[#3A86FF]"
                  >
                    <span>{t.deckyOpenMail}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer action to inspect/download real Decky Loader plugin files */}
        <div className="border-t border-white/10 bg-[#050811]/90 p-3">
          <button
            type="button"
            onClick={() => {
              onOpenPackagingDrawer();
              onClose();
            }}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#1C2541] py-2 text-xs font-medium text-slate-200 hover:bg-[#243054] hover:text-[#00D4FF]"
          >
            <Package className="h-3.5 w-3.5" />
            <span>{t.deckyPluginFiles}</span>
          </button>
        </div>
      </aside>
    </div>
  );
};
