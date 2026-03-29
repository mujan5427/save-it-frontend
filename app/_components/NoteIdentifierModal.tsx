'use client';

import { useCallback } from 'react';
import { toast } from 'sonner';
import { useTranslations } from '../[lang]/I18nProvider';

function ClipboardCopyIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={className ?? 'size-5'}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16.5 8.25V6a2.25 2.25 0 0 0-2.25-2.25H6A2.25 2.25 0 0 0 3.75 6v8.25A2.25 2.25 0 0 0 6 16.5h2.25m8.25-8.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-7.5A2.25 2.25 0 0 1 8.25 18v-1.5m8.25-8.25h-6a2.25 2.25 0 0 0-2.25 2.25v6"
      />
    </svg>
  );
}

export function NoteIdentifierModal({
  identifier,
  onClose,
}: {
  identifier: string;
  onClose: () => void;
}) {
  const { t } = useTranslations();

  const copyIdentifier = useCallback(() => {
    navigator.clipboard.writeText(identifier).then(
      () => toast.success(t('home.hero.copied')),
      () => toast.error(t('home.hero.copyFailed')),
    );
  }, [identifier, t]);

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
        <div className="mb-4 flex min-w-0 items-center gap-2">
          <p className="min-w-0 flex-1 select-all font-mono text-2xl font-bold tracking-widest text-zinc-950 dark:text-zinc-50">
            {identifier}
          </p>
          <button
            type="button"
            onClick={copyIdentifier}
            className="shrink-0 rounded-md p-1.5 text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-200"
            aria-label={t('notes.copyIdentifierLabel')}
          >
            <ClipboardCopyIcon className="h-6 w-6" />
          </button>
        </div>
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
