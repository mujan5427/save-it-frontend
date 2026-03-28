'use client';

import { useTranslations } from '../[lang]/I18nProvider';

export function NoteIdentifierModal({
  identifier,
  onClose,
}: {
  identifier: string;
  onClose: () => void;
}) {
  const { t } = useTranslations();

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
        aria-labelledby="note-identifier-title"
      >
        <h2
          id="note-identifier-title"
          className="mb-4 text-base font-semibold text-zinc-950 dark:text-zinc-50"
        >
          {t('notes.identifierModalTitle')}
        </h2>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          {t('notes.identifierLabel')}
        </p>
        <p className="mb-4 select-all font-mono text-2xl font-bold tracking-widest text-zinc-950 dark:text-zinc-50">
          {identifier}
        </p>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm dark:border-white/10"
          >
            {t('notes.closeModal')}
          </button>
        </div>
      </div>
    </div>
  );
}
