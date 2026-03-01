'use client';

import { useAuth } from '../../providers';
import { fetchBookmarks } from '@/utils/bookmarks';
import type { Bookmark } from '@/types/bookmark';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { BookmarkListRow } from '../../_components/BookmarkListRow';
import { BookmarkRowActions } from '../../_components/BookmarkRowActions';
import { useTranslations } from '../I18nProvider';

function useBookmarksList(userEmail: string | null) {
  const { t } = useTranslations();
  const [list, setList] = useState<Bookmark[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    if (!userEmail) return;
    setLoading(true);
    setError(null);
    fetchBookmarks(userEmail)
      .then(setList)
      .catch((e) => setError(e instanceof Error ? e.message : t('bookmarks.loadFailed')))
      .finally(() => setLoading(false));
  }, [userEmail, t]);

  useEffect(() => {
    if (!userEmail) return;
    reload();
  }, [userEmail, reload]);

  return { list, loading, error, reload };
}

export default function BookmarksPage() {
  const router = useRouter();
  const { locale, t } = useTranslations();
  const { user, isLoading: authLoading } = useAuth();
  const email = user?.email ?? null;
  const { list, loading, error, reload } = useBookmarksList(email);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (authLoading) return;
    if (!user?.email) {
      router.replace(`/${locale}/login`);
      return;
    }
  }, [user?.email, authLoading, router, locale]);

  const handleSelectChange = useCallback((id: string, selected: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (selected) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    if (!list) return;
    if (selectedIds.size >= list.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(list.map((b) => b.id)));
    }
  }, [list, selectedIds.size]);

  if (authLoading || (!user && !error)) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('bookmarks.loading')}</p>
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
          {t('bookmarks.backToHome')}
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-2xl">
          {t('bookmarks.myBookmarks')}
        </h1>
        <div className="flex items-center gap-2">
          {list && list.length > 0 ? (
            selectMode ? (
              <>
                <button
                  type="button"
                  onClick={toggleSelectAll}
                  className="text-sm text-zinc-600 dark:text-zinc-400"
                >
                  {selectedIds.size >= list.length ? t('bookmarks.cancelSelectAll') : t('bookmarks.selectAll')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectMode(false);
                    setSelectedIds(new Set());
                  }}
                  className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm dark:border-white/10"
                >
                  {t('common.cancel')}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setSelectMode(true)}
                className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm dark:border-white/10"
              >
                {t('bookmarks.select')}
              </button>
            )
          ) : null}
        </div>
      </div>

      {list && list.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-white/10 dark:bg-white/5">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {t('bookmarks.emptyList')}
          </p>
        </div>
      ) : loading ? (
        <ul className="flex flex-col gap-3">
          {[1, 2, 3].map((i) => (
            <li
              key={i}
              className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3 dark:border-white/10 dark:bg-white/5"
            >
              <div className="h-4 w-4 shrink-0 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-4 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
              </div>
              <div className="h-24 w-40 shrink-0 animate-pulse rounded-lg bg-zinc-100 dark:bg-zinc-800" />
            </li>
          ))}
        </ul>
      ) : list ? (
        <ul className="flex flex-col gap-3">
          {list.map((b) => (
            <li key={b.id}>
              <BookmarkListRow
                bookmark={b}
                selectMode={selectMode}
                selected={selectedIds.has(b.id)}
                onSelectChange={handleSelectChange}
                linkToUrl={!selectMode}
                renderActions={(bookmark) => (
                  <BookmarkRowActions
                    bookmark={bookmark}
                    creatorEmail={email!}
                    onEdited={reload}
                    onDeleted={reload}
                    onCategoryChange={reload}
                    disabled={selectMode}
                  />
                )}
              />
            </li>
          ))}
        </ul>
      ) : null}

      {selectMode && list && selectedIds.size > 0 ? (
        <BatchDeleteBar
          count={selectedIds.size}
          onConfirm={async () => {
            if (!email) return;
            const { deleteBookmarks } = await import('@/utils/bookmarks');
            await deleteBookmarks(Array.from(selectedIds), email);
            setSelectedIds(new Set());
            setSelectMode(false);
            reload();
          }}
          onCancel={() => {
            setSelectedIds(new Set());
            setSelectMode(false);
          }}
        />
      ) : null}
    </div>
  );
}

function BatchDeleteBar({
  count,
  onConfirm,
  onCancel,
}: {
  count: number;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}) {
  const { t } = useTranslations();
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  if (confirming) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-black">
        <p className="mb-3 text-sm text-zinc-700 dark:text-zinc-300">
          {t('bookmarks.confirmDeleteCount', { count })}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              try {
                await onConfirm();
              } finally {
                setLoading(false);
              }
            }}
            className="rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700 disabled:opacity-50"
          >
            {loading ? t('bookmarks.deleting') : t('bookmarks.deleteConfirm')}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setConfirming(false);
              onCancel();
            }}
            className="rounded-md border border-zinc-200 px-4 py-2 text-sm dark:border-white/10"
          >
            {t('common.cancel')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-black">
      <div className="flex items-center justify-between">
        <span className="text-sm text-zinc-700 dark:text-zinc-300">
          {t('bookmarks.selectedCount', { count })}
        </span>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
        >
          {t('bookmarks.batchDelete')}
        </button>
      </div>
    </div>
  );
}
