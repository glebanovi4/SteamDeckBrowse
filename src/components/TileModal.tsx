import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SpeedDialTile } from '../types/browser';
import { TILE_ACCENT_OPTIONS } from '../data/defaults';
import { Translations } from '../data/i18n';
import { validateTileInput } from '../utils/url';
import { createId } from '../utils/browserState';

interface TileModalProps {
  isOpen: boolean;
  editingTile: SpeedDialTile | null;
  onClose: () => void;
  onSave: (tile: SpeedDialTile) => void;
  t: Translations;
}

const PRESET_SUGGESTIONS = [
  { title: 'Steam Store', url: 'https://store.steampowered.com', accentHex: '#3A86FF', category: 'Steam' },
  { title: 'GamingOnLinux', url: 'https://www.gamingonlinux.com', accentHex: '#2EC4B6', category: 'News' },
  { title: 'GitHub', url: 'https://github.com', accentHex: '#00D4FF', category: 'Dev' },
  { title: 'Wikipedia', url: 'https://en.wikipedia.org', accentHex: '#9D4EDD', category: 'Reference' },
];

export const TileModal: React.FC<TileModalProps> = ({
  isOpen,
  editingTile,
  onClose,
  onSave,
  t,
}) => {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [accentHex, setAccentHex] = useState(TILE_ACCENT_OPTIONS[0].hex);
  const [errors, setErrors] = useState<{ title?: string; url?: string }>({});

  useEffect(() => {
    if (!isOpen) return;
    if (editingTile) {
      setTitle(editingTile.title);
      setUrl(editingTile.url);
      setSubtitle(editingTile.subtitle ?? '');
      setAccentHex(editingTile.accentHex);
    } else {
      setTitle('');
      setUrl('');
      setSubtitle('');
      setAccentHex('#00D4FF');
    }
    setErrors({});
  }, [isOpen, editingTile]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateTileInput(title, url);
    if (!result.valid || !result.sanitizedUrl || !result.cleanTitle) {
      setErrors(result.errors);
      return;
    }

    onSave({
      id: editingTile ? editingTile.id : createId('tile'),
      title: result.cleanTitle,
      url: result.sanitizedUrl,
      subtitle: subtitle.trim() || undefined,
      category: editingTile?.category ?? 'Custom',
      accentHex,
      iconKey: editingTile?.iconKey ?? '',
      isDefault: editingTile?.isDefault ?? false,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#050811]/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tile-modal-heading"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#0B132B] p-6 shadow-2xl ring-1 ring-[#3A86FF]/35 animate-deck-fade-in">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="tile-modal-heading" className="font-display text-xl font-semibold text-white">
            {editingTile ? t.editTile : t.addCustomSite}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-[#1C2541] hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="tile-title-input" className="mb-1.5 block text-xs font-medium text-slate-300">
              {t.siteName}
            </label>
            <input
              id="tile-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="e.g. GamingOnLinux"
              className="w-full rounded-xl bg-[#050811] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-rose-400" role="alert">
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="tile-url-input" className="mb-1.5 block text-xs font-medium text-slate-300">
              {t.websiteUrl}
            </label>
            <input
              id="tile-url-input"
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (errors.url) setErrors((prev) => ({ ...prev, url: undefined }));
              }}
              placeholder="https://www.gamingonlinux.com"
              className="w-full rounded-xl bg-[#050811] px-3.5 py-2.5 font-mono text-sm text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
            />
            {errors.url && (
              <p className="mt-1 text-xs text-rose-400" role="alert">
                {errors.url}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="tile-subtitle-input" className="mb-1.5 block text-xs font-medium text-slate-300">
              {t.shortLabelOpt}
            </label>
            <input
              id="tile-subtitle-input"
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="e.g. Linux Gaming News"
              maxLength={28}
              className="w-full rounded-xl bg-[#050811] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 ring-1 ring-white/10 focus:outline-none focus:ring-[#00D4FF]"
            />
          </div>

          <div>
            <span className="mb-2 block text-xs font-medium text-slate-300">{t.tileAccent}</span>
            <div className="flex flex-wrap items-center gap-2">
              {TILE_ACCENT_OPTIONS.map((opt) => (
                <button
                  key={opt.hex}
                  type="button"
                  onClick={() => setAccentHex(opt.hex)}
                  aria-label={`Select ${opt.label} accent`}
                  aria-pressed={accentHex === opt.hex}
                  className={`h-8 w-8 cursor-pointer rounded-lg transition-transform hover:scale-105 ${
                    accentHex === opt.hex ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0B132B]' : ''
                  }`}
                  style={{ backgroundColor: opt.hex }}
                />
              ))}
            </div>
          </div>

          {!editingTile && (
            <div className="border-t border-white/10 pt-3">
              <span className="mb-2 block text-xs text-slate-400">{t.quickPresets}</span>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_SUGGESTIONS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => {
                      setTitle(preset.title);
                      setUrl(preset.url);
                      setAccentHex(preset.accentHex);
                      setErrors({});
                    }}
                    className="cursor-pointer rounded-lg bg-[#1C2541] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:bg-[#243054] hover:text-[#00D4FF]"
                  >
                    {preset.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl bg-[#1C2541] px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-[#243054]"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-xl bg-gradient-to-r from-[#3A86FF] to-[#00D4FF] px-5 py-2 text-sm font-semibold text-[#050811] transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {editingTile ? t.saveChanges : t.addTile}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
