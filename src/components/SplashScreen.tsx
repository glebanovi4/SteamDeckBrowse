import React from 'react';
import { DECK_LOGO_SRC } from '../data/defaults';
import { Translations } from '../data/i18n';

interface SplashScreenProps {
  onDismiss: () => void;
  t: Translations;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onDismiss, t }) => {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050811] select-none"
      role="status"
      aria-label="Starting DeckBrowse"
    >
      <div
        className="pointer-events-none absolute h-[460px] w-[460px] rounded-full opacity-40 blur-3xl animate-deck-float"
        style={{
          background:
            'radial-gradient(circle, rgba(0,212,255,0.46) 0%, rgba(58,134,255,0.22) 45%, rgba(5,8,17,0) 75%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-6 px-6 animate-deck-pop-in">
        <div className="relative flex h-28 w-28 items-center justify-center rounded-[28px] bg-[#0B132B] p-2 animate-deck-logo-pulse animate-deck-float">
          <img
            src={DECK_LOGO_SRC}
            alt="DeckBrowse logo"
            referrerPolicy="no-referrer"
            className="h-full w-full rounded-[22px] object-contain"
          />
        </div>

        <div className="text-center">
          <h1 className="font-display text-4xl font-semibold tracking-tight text-white">
            Deck<span className="text-[#00D4FF]">Browse</span>
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            {t.splashSubtitle}
          </p>
        </div>

        <div className="mt-2 h-1 w-56 overflow-hidden rounded-full bg-[#1C2541]">
          <div className="h-full w-full rounded-full bg-gradient-to-r from-[#3A86FF] to-[#00D4FF] animate-deck-splash-bar" />
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="deck-btn-sheen mt-1 cursor-pointer rounded-xl bg-[#1C2541]/70 px-4 py-1.5 text-xs font-medium text-slate-300 transition-all hover:bg-[#1C2541] hover:text-[#00D4FF] active:scale-95 whitespace-nowrap shrink-0"
        >
          {t.skipIntro}
        </button>
      </div>
    </div>
  );
};
