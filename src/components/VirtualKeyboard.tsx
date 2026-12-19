import React from 'react';
import { CornerDownLeft, Delete, Space, X } from 'lucide-react';
import { Translations } from '../data/i18n';

export const KB_ROWS: string[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '.'],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', '/'],
  ['SHIFT', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ':', '?', 'BKSP'],
  ['.com', '.org', 'SPACE', '.ru', 'GO'],
];

export const KB_ROWS_RU: string[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '.'],
  ['й', 'ц', 'у', 'к', 'е', 'н', 'г', 'ш', 'щ', 'з', 'х'],
  ['ф', 'ы', 'в', 'а', 'п', 'р', 'о', 'л', 'д', 'ж', 'э'],
  ['SHIFT', 'я', 'ч', 'с', 'м', 'и', 'т', 'ь', 'б', 'ю', 'BKSP'],
  ['.ru', '.com', 'SPACE', 'EN/RU', 'GO'],
];

interface VirtualKeyboardProps {
  isOpen: boolean;
  targetLabel: string;
  kbLang: 'en' | 'ru';
  onToggleKbLang: () => void;
  shifted: boolean;
  onToggleShift: () => void;
  cursor: { row: number; col: number };
  onCursorChange: (pos: { row: number; col: number }) => void;
  onKey: (key: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onSubmit: () => void;
  onClose: () => void;
  t: Translations;
}

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  isOpen,
  targetLabel,
  kbLang,
  onToggleKbLang,
  shifted,
  onToggleShift,
  cursor,
  onCursorChange,
  onKey,
  onBackspace,
  onClear,
  onSubmit,
  onClose,
  t,
}) => {
  if (!isOpen) return null;

  const rows = kbLang === 'ru' ? KB_ROWS_RU : KB_ROWS;

  const handlePress = (token: string, rIdx: number, cIdx: number) => {
    onCursorChange({ row: rIdx, col: cIdx });
    if (token === 'SHIFT') {
      onToggleShift();
    } else if (token === 'BKSP') {
      onBackspace();
    } else if (token === 'SPACE') {
      onKey(' ');
    } else if (token === 'GO') {
      onSubmit();
    } else if (token === 'EN/RU') {
      onToggleKbLang();
    } else {
      onKey(shifted ? token.toUpperCase() : token);
      if (shifted && token.length === 1) onToggleShift();
    }
  };

  return (
    <div
      data-virtual-keyboard="true"
      className="relative z-40 border-t border-[#3A86FF]/35 bg-[#070C1B]/96 px-3 pt-2.5 pb-3 shadow-[0_-18px_42px_rgba(0,0,0,0.65)] backdrop-blur-xl animate-deck-kb-in"
      role="region"
      aria-label="Steam Deck on-screen keyboard"
    >
      <div className="mx-auto max-w-4xl space-y-1.5">
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>
              {t.typingInto} <span className="font-medium text-[#00D4FF]">{targetLabel}</span>
            </span>
            <span className="hidden text-slate-600 md:inline">·</span>
            <span className="hidden text-[11px] text-slate-400 md:inline">{t.kbGamepadHint}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleKbLang}
              className="cursor-pointer rounded-lg bg-[#1C2541] px-2.5 py-1 font-mono text-xs font-semibold text-[#00D4FF] hover:bg-[#243054] active:scale-95 transition-all"
            >
              {kbLang.toUpperCase()}
            </button>
            <button
              type="button"
              onClick={onClear}
              className="cursor-pointer rounded-lg px-2.5 py-1 text-xs font-medium text-slate-400 hover:bg-[#1C2541] hover:text-white active:scale-95 transition-all"
            >
              {t.kbClear}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex cursor-pointer items-center gap-1 rounded-lg bg-[#1C2541] px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-[#243054] hover:text-[#00D4FF] active:scale-95 transition-all"
              aria-label={t.kbHide}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.kbHide}</span>
            </button>
          </div>
        </div>

        {rows.map((row, rIdx) => (
          <div
            key={rIdx}
            className={`flex gap-1.5 ${rIdx === 2 ? 'px-2 sm:px-3' : ''}`}
          >
            {row.map((token, cIdx) => {
              const isFocused = cursor.row === rIdx && cursor.col === cIdx;
              const isSpecial = token === 'SHIFT' || token === 'BKSP' || token === 'GO' || token === 'SPACE' || token === 'EN/RU';
              const label =
                token === 'SHIFT'
                  ? t.kbShift
                  : token === 'SPACE'
                    ? t.kbSpace
                    : token === 'GO'
                      ? t.kbGo
                      : token === 'BKSP'
                        ? ''
                        : shifted && token.length === 1
                          ? token.toUpperCase()
                          : token;

              let widthClass = 'flex-1';
              if (token === 'SPACE') widthClass = 'flex-[3.5]';
              else if (token === 'GO') widthClass = 'px-5 shrink-0';
              else if (token === 'SHIFT' || token === 'BKSP') widthClass = 'w-14 sm:w-16 shrink-0';
              else if (token.startsWith('.') || token === 'EN/RU') widthClass = 'px-3 shrink-0';

              const colorClass =
                token === 'GO'
                  ? 'bg-gradient-to-r from-[#3A86FF] to-[#00D4FF] text-[#050811] font-semibold'
                  : token === 'SHIFT' && shifted
                    ? 'bg-[#00D4FF] text-[#050811] font-semibold'
                    : isSpecial
                      ? 'bg-[#0B132B] text-slate-200 ring-1 ring-white/10'
                      : 'bg-[#1C2541] text-slate-100 ring-1 ring-white/10';

              return (
                <button
                  key={`${rIdx}-${cIdx}-${token}`}
                  type="button"
                  onClick={() => handlePress(token, rIdx, cIdx)}
                  onMouseEnter={() => onCursorChange({ row: rIdx, col: cIdx })}
                  aria-label={token === 'BKSP' ? 'Backspace' : label || token}
                  className={`deck-btn-sheen flex h-10 sm:h-11 min-w-[30px] cursor-pointer items-center justify-center gap-1 rounded-xl text-xs sm:text-sm font-medium transition-all duration-100 active:scale-95 select-none ${widthClass} ${colorClass} ${
                    isFocused
                      ? 'gamepad-focused scale-[1.06] ring-2 ring-[#00D4FF] z-10'
                      : 'hover:bg-[#243054] hover:ring-[#00D4FF]/45'
                  } ${rIdx === 0 || token.startsWith('.') ? 'font-mono' : ''}`}
                >
                  {token === 'BKSP' ? (
                    <Delete className="h-4 w-4" aria-hidden="true" />
                  ) : token === 'SPACE' ? (
                    <>
                      <Space className="h-4 w-4" aria-hidden="true" />
                      <span className="text-xs">{label}</span>
                    </>
                  ) : token === 'GO' ? (
                    <>
                      <CornerDownLeft className="h-4 w-4" aria-hidden="true" />
                      <span>{label}</span>
                    </>
                  ) : (
                    <span>{label}</span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
