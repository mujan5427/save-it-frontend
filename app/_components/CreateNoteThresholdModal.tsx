'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from '../[lang]/I18nProvider';

const THRESHOLD_MIN = 1;
const THRESHOLD_MAX = 30;

export function CreateNoteThresholdModal({
  open,
  initialThreshold = 1,
  onClose,
  onConfirm,
}: {
  open: boolean;
  initialThreshold?: number;
  onClose: () => void;
  onConfirm: (threshold: number) => void;
}) {
  const { t } = useTranslations();
  const [value, setValue] = useState(THRESHOLD_MIN);

  useEffect(() => {
    if (open) {
      const v = Math.min(
        THRESHOLD_MAX,
        Math.max(THRESHOLD_MIN, Math.round(initialThreshold)),
      );
      setValue(v);
    }
  }, [open, initialThreshold]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50"
        aria-hidden
        onClick={onClose}
      />
      <div
        className="relative w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-white/10 dark:bg-zinc-900"
        role="dialog"
        aria-labelledby="create-note-threshold-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="create-note-threshold-title"
          className="mb-2 text-base font-semibold text-zinc-950 dark:text-zinc-50"
        >
          {t('notes.createNoteModalTitle')}
        </h2>
        <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
          {t('notes.thresholdRangeHint')}
        </p>
        <label
          htmlFor="note-threshold-range"
          className="mb-2 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
        >
          {t('notes.thresholdLabel')}
        </label>
        <div className="mb-6 flex items-center gap-4">
          <input
            id="note-threshold-range"
            type="range"
            min={THRESHOLD_MIN}
            max={THRESHOLD_MAX}
            step={1}
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
            className="h-2 w-full flex-1 cursor-pointer appearance-none rounded-full bg-zinc-200 accent-zinc-900 dark:bg-zinc-700 dark:accent-zinc-100"
          />
          <span className="min-w-[2ch] tabular-nums text-lg font-semibold text-zinc-950 dark:text-zinc-50">
            {value}
          </span>
        </div>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm dark:border-white/10"
          >
            {t('common.cancel')}
          </button>
          <button
            type="button"
            onClick={() => onConfirm(value)}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            {t('notes.confirmCreateNote')}
          </button>
        </div>
      </div>
    </div>
  );
}
