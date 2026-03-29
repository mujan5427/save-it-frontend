'use client';

import { useAuth } from '../../providers';
import { fetchNotes } from '@/utils/notes';
import type { NoteListItem } from '@/types/note';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useTranslations } from '../I18nProvider';
import { NoteIdentifierModal } from '../../_components/NoteIdentifierModal';

function useNotesList(userEmail: string | null) {
  const { t } = useTranslations();
  const [list, setList] = useState<NoteListItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    if (!userEmail) return;
    setLoading(true);
    setError(null);
    fetchNotes()
      .then(setList)
      .catch((e) =>
        setError(e instanceof Error ? e.message : t('notes.loadFailed')),
      )
      .finally(() => setLoading(false));
  }, [userEmail, t]);

  useEffect(() => {
    if (!userEmail) return;
    reload();
  }, [userEmail, reload]);

  return { list, loading, error, reload };
}

export default function NotesPage() {
  const router = useRouter();
  const { locale, t } = useTranslations();
  const { user, isLoading: authLoading } = useAuth();
  const email = user?.email ?? null;
  const { list, loading, error } = useNotesList(email);
  const [modalNote, setModalNote] = useState<NoteListItem | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user?.email) {
      router.replace(`/${locale}/login`);
    }
  }, [user?.email, authLoading, router, locale]);

  if (authLoading || (!user && !error)) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {t('notes.loading')}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        <Link
          href={`/${locale}`}
          className="inline-block text-sm text-zinc-600 underline dark:text-zinc-400"
        >
          {t('notes.backToHome')}
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <h1 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-2xl">
        {t('notes.title')}
      </h1>

      {list && list.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-white/10 dark:bg-white/5">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {t('notes.emptyList')}
          </p>
        </div>
      ) : loading ? (
        <ul className="flex flex-col gap-3">
          {[1, 2, 3].map((i) => (
            <li
              key={i}
              className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-white/5"
            >
              <div className="h-4 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
            </li>
          ))}
        </ul>
      ) : list ? (
        <ul className="flex flex-col gap-3">
          {list.map((note) => {
            const isCreator =
              email !== null &&
              note.creator_email.toLowerCase() === email.toLowerCase();
            return (
              <li key={note.id}>
                <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-white/5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                          isCreator
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
                            : 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200'
                        }`}
                      >
                        {isCreator
                          ? t('notes.roleCreated')
                          : t('notes.roleParticipant')}
                      </span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400">
                        {note.status === 'completed'
                          ? t('notes.statusCompleted')
                          : t('notes.statusPending')}
                      </span>
                    </div>
                    <p className="text-xs tabular-nums text-zinc-600 dark:text-zinc-400">
                      {t('notes.listParticipantProgress', {
                        current: note.participant_count ?? 0,
                        threshold: note.threshold,
                      })}
                    </p>
                    {note.content_url ? (
                      <a
                        href={note.content_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block break-all text-sm text-zinc-800 underline decoration-zinc-300 underline-offset-2 hover:text-zinc-950 dark:text-zinc-200 dark:decoration-zinc-600 dark:hover:text-white"
                      >
                        {note.content_url}
                      </a>
                    ) : (
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        {t('notes.contentUrlHidden')}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalNote(note)}
                    className="shrink-0 rounded-lg border border-zinc-200 px-3 py-2 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-white/10 dark:text-zinc-200 dark:hover:bg-white/10"
                  >
                    {t('notes.showIdentifier')}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      {modalNote ? (
        <NoteIdentifierModal
          identifier={modalNote.identifier}
          onClose={() => setModalNote(null)}
        />
      ) : null}
    </div>
  );
}
