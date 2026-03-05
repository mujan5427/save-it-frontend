'use client';

import { useAuth } from '../../../providers';
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategories,
} from '@/utils/categories';
import { fetchBookmarksByCategory } from '@/utils/bookmarks';
import type { Category } from '@/types/bookmark';
import type { Bookmark } from '@/types/bookmark';
import { useEffect, useState, useCallback, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Sheet } from 'react-modal-sheet';
import { BookmarkListRow } from '../../../_components/BookmarkListRow';
import { BookmarkRowActions } from '../../../_components/BookmarkRowActions';
import { useTranslations } from '../../I18nProvider';

const DESKTOP_BREAKPOINT_PX = 1024;

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(true);
  useEffect(() => {
    const m = window.matchMedia(`(min-width: ${DESKTOP_BREAKPOINT_PX}px)`);
    setIsDesktop(m.matches);
    const listener = () => setIsDesktop(m.matches);
    m.addEventListener('change', listener);
    return () => m.removeEventListener('change', listener);
  }, []);
  return isDesktop;
}

export default function CategoriesPage() {
  const { t } = useTranslations();
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {t('categories.loading')}
          </p>
        </div>
      }
    >
      <CategoriesPageContent />
    </Suspense>
  );
}

function CategoriesPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryId = searchParams.get('category');
  const { locale, t } = useTranslations();
  const { user, isLoading: authLoading } = useAuth();
  const email = user?.email ?? null;
  const [categories, setCategories] = useState<Category[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bookmarkSelectMode, setBookmarkSelectMode] = useState(false);
  const [selectedBookmarkIds, setSelectedBookmarkIds] = useState<Set<string>>(
    new Set(),
  );

  const reload = useCallback(() => {
    if (!email) return;
    setLoading(true);
    if (categoryId) {
      fetchBookmarksByCategory(categoryId, email)
        .then((bms) => setBookmarks(bms))
        .finally(() => setLoading(false));
    } else {
      fetchCategories()
        .then((cats) => {
          setCategories(cats);
          setBookmarks([]);
        })
        .finally(() => setLoading(false));
    }
  }, [email, categoryId]);

  useEffect(() => {
    if (authLoading) return;
    if (!user?.email) {
      router.replace(`/${locale}/login`);
      return;
    }
    reload();
  }, [user?.email, authLoading, router, reload, locale]);

  const categoryBookmarks = useMemo(
    () =>
      categoryId ? bookmarks.filter((b) => b.category_id === categoryId) : [],
    [categoryId, bookmarks],
  );
  const categoryName = useMemo(
    () =>
      categoryId
        ? (bookmarks[0]?.category_name ??
          categories.find((c) => c.id === categoryId)?.name ??
          t('categories.categoryDefault'))
        : '',
    [categoryId, bookmarks, categories, t],
  );

  const handleSelectChange = useCallback((id: string, selected: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (selected) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const handleBookmarkSelectChange = useCallback(
    (id: string, selected: boolean) => {
      setSelectedBookmarkIds((prev) => {
        const next = new Set(prev);
        if (selected) next.add(id);
        else next.delete(id);
        return next;
      });
    },
    [],
  );

  const toggleSelectAll = useCallback(() => {
    if (selectedIds.size >= categories.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(categories.map((c) => c.id)));
    }
  }, [categories, selectedIds.size]);

  const toggleBookmarkSelectAll = useCallback(() => {
    if (selectedBookmarkIds.size >= categoryBookmarks.length) {
      setSelectedBookmarkIds(new Set());
    } else {
      setSelectedBookmarkIds(new Set(categoryBookmarks.map((b) => b.id)));
    }
  }, [categoryBookmarks, selectedBookmarkIds.size]);

  if (authLoading || !user) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {t('categories.loading')}
        </p>
      </div>
    );
  }

  if (categoryId) {
    return (
      <div className="w-full space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
            <Link
              href={`/${locale}/bookmarks/categories`}
              className="shrink-0 text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              ← {t('common.back')}
            </Link>
            <h1 className="min-w-0 truncate text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-2xl">
              {categoryName}
            </h1>
          </div>
          {categoryBookmarks.length > 0 ? (
            bookmarkSelectMode ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleBookmarkSelectAll}
                  className="text-sm text-zinc-600 dark:text-zinc-400"
                >
                  {selectedBookmarkIds.size >= categoryBookmarks.length
                    ? t('categories.cancelSelectAll')
                    : t('categories.selectAll')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBookmarkSelectMode(false);
                    setSelectedBookmarkIds(new Set());
                  }}
                  className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm dark:border-white/10"
                >
                  {t('common.cancel')}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setBookmarkSelectMode(true)}
                className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm dark:border-white/10"
              >
                {t('bookmarks.select')}
              </button>
            )
          ) : null}
        </div>
        {categoryBookmarks.length === 0 && !loading ? (
          <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-white/10 dark:bg-white/5">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {t('categories.emptyBookmarks')}
            </p>
            <Link
              href={`/${locale}/bookmarks`}
              className="mt-2 inline-block text-sm text-zinc-600 underline dark:text-zinc-400"
            >
              {t('categories.goToBookmarks')}
            </Link>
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
        ) : (
          <ul className="flex flex-col gap-3">
            {categoryBookmarks.map((b) => (
              <li key={b.id}>
                <BookmarkListRow
                  bookmark={b}
                  selectMode={bookmarkSelectMode}
                  selected={selectedBookmarkIds.has(b.id)}
                  onSelectChange={handleBookmarkSelectChange}
                  linkToUrl={!bookmarkSelectMode}
                  renderActions={(bookmark) => (
                    <BookmarkRowActions
                      bookmark={bookmark}
                      creatorEmail={email!}
                      onEdited={reload}
                      onDeleted={reload}
                      onCategoryChange={reload}
                      disabled={bookmarkSelectMode}
                    />
                  )}
                />
              </li>
            ))}
          </ul>
        )}
        {bookmarkSelectMode && selectedBookmarkIds.size > 0 ? (
          <BatchDeleteBookmarksBar
            count={selectedBookmarkIds.size}
            onConfirm={async () => {
              if (!email) return;
              const { deleteBookmarks } = await import('@/utils/bookmarks');
              await deleteBookmarks(Array.from(selectedBookmarkIds), email);
              setSelectedBookmarkIds(new Set());
              setBookmarkSelectMode(false);
              reload();
            }}
            onCancel={() => {
              setSelectedBookmarkIds(new Set());
              setBookmarkSelectMode(false);
            }}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-2xl">
          {t('categories.title')}
        </h1>
        <div className="flex items-center gap-2">
          {categories.length > 0 ? (
            selectMode ? (
              <>
                <button
                  type="button"
                  onClick={toggleSelectAll}
                  className="text-sm text-zinc-600 dark:text-zinc-400"
                >
                  {selectedIds.size >= categories.length
                    ? t('categories.cancelSelectAll')
                    : t('categories.selectAll')}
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
          <CreateCategoryButton onCreated={reload} />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="aspect-square animate-pulse rounded-2xl bg-zinc-100 dark:bg-zinc-800"
            />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-white/10 dark:bg-white/5">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            {t('categories.emptyCategories')}
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {categories.map((c) => (
            <li key={c.id}>
              <CategoryCard
                category={c}
                selectMode={selectMode}
                selected={selectedIds.has(c.id)}
                onSelectChange={handleSelectChange}
                onUpdated={reload}
              />
            </li>
          ))}
        </ul>
      )}

      {selectMode && selectedIds.size > 0 ? (
        <BatchDeleteCategoriesBar
          count={selectedIds.size}
          onConfirm={async () => {
            await deleteCategories(Array.from(selectedIds));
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

function CreateCategoryButton({ onCreated }: { onCreated: () => void }) {
  const { t } = useTranslations();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        {t('categories.addCategory')}
      </button>
      {open ? (
        <CreateCategoryModal
          onClose={() => setOpen(false)}
          onCreated={() => {
            setOpen(false);
            onCreated();
          }}
        />
      ) : null}
    </>
  );
}

function CreateCategoryModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const { t } = useTranslations();
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setError(null);
    setSaving(true);
    try {
      await createCategory(trimmed);
      onCreated();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t('categories.createFailed'),
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50"
        aria-hidden
        onClick={onClose}
      />
      <div className="relative w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-white/10 dark:bg-zinc-900">
        <h2 className="mb-4 text-lg font-semibold">
          {t('categories.createCategory')}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {t('categories.categoryNameLabel')}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-100"
              placeholder={t('categories.placeholderName')}
              autoFocus
            />
          </div>
          {error ? (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          ) : null}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {saving ? t('categories.creating') : t('categories.create')}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-200 px-4 py-2 text-sm dark:border-white/10"
            >
              {t('common.cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CategoryCard({
  category,
  selectMode,
  selected,
  onSelectChange,
  onUpdated,
}: {
  category: Category;
  selectMode: boolean;
  selected: boolean;
  onSelectChange: (id: string, selected: boolean) => void;
  onUpdated: () => void;
}) {
  const { locale, t } = useTranslations();
  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const isDesktop = useIsDesktop();

  const closeMenu = () => setMenuOpen(false);
  const openEdit = () => {
    setMenuOpen(false);
    setEditOpen(true);
  };

  return (
    <div className="group relative">
      <Link
        href={`/${locale}/bookmarks/categories?category=${category.id}`}
        className="block"
        onClick={(e) => {
          if (
            selectMode ||
            (e.target as HTMLElement).closest('button, input, label')
          ) {
            e.preventDefault();
          }
        }}
      >
        <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 p-2 shadow-sm transition hover:border-zinc-300 dark:border-white/10 dark:bg-zinc-800 dark:hover:border-white/20">
          <span className="text-center text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {category.name}
          </span>
        </div>
      </Link>
      {selectMode ? (
        <label className="absolute left-2 top-2 flex cursor-pointer items-center rounded bg-white/90 p-1 dark:bg-black/60">
          <input
            type="checkbox"
            checked={selected}
            onChange={(e) => onSelectChange(category.id, e.target.checked)}
            className="h-4 w-4 shrink-0 rounded border-zinc-300 text-zinc-900 accent-zinc-900 focus:ring-zinc-500 dark:border-zinc-600 dark:bg-zinc-700 dark:text-white dark:accent-zinc-100"
          />
        </label>
      ) : null}
      {!selectMode ? (
        <div className="absolute right-2 top-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              setMenuOpen((v) => !v);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-[8px] bg-white/90 text-zinc-600 hover:bg-white dark:bg-black/60 dark:text-zinc-300 dark:hover:bg-black/80"
            aria-label={t('common.more')}
          >
            ⋮
          </button>
          {isDesktop ? (
            menuOpen ? (
              <>
                <div
                  className="fixed inset-0 z-40"
                  aria-hidden
                  onClick={closeMenu}
                />
                <div
                  className="absolute right-0 top-full z-50 mt-1 min-w-[100px] rounded-lg border border-zinc-200 bg-white py-1 shadow-lg dark:border-white/10 dark:bg-zinc-900"
                  role="menu"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={openEdit}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-white/10"
                  >
                    {t('categories.editName')}
                  </button>
                </div>
              </>
            ) : null
          ) : (
            <Sheet isOpen={menuOpen} onClose={closeMenu} detent="content">
              <Sheet.Container className="!max-h-[70vh] !rounded-t-2xl border-t border-zinc-200 bg-white dark:border-white/10 dark:bg-zinc-900">
                <Sheet.Header className="pb-1 pt-3" />
                <Sheet.Content className="px-0 pb-6 pt-0">
                  <div className="border-t border-zinc-200 dark:border-white/10">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={openEdit}
                      className="w-full px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-white/10"
                    >
                      {t('categories.editName')}
                    </button>
                  </div>
                </Sheet.Content>
              </Sheet.Container>
              <Sheet.Backdrop onTap={closeMenu} />
            </Sheet>
          )}
        </div>
      ) : null}
      {editOpen ? (
        <EditCategoryModal
          category={category}
          onClose={() => setEditOpen(false)}
          onSaved={() => {
            setEditOpen(false);
            onUpdated();
          }}
        />
      ) : null}
    </div>
  );
}

function EditCategoryModal({
  category,
  onClose,
  onSaved,
}: {
  category: Category;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t } = useTranslations();
  const [name, setName] = useState(category.name);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setError(null);
    setSaving(true);
    try {
      await updateCategory(category.id, trimmed);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('categories.updating'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50"
        aria-hidden
        onClick={onClose}
      />
      <div className="relative w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-white/10 dark:bg-zinc-900">
        <h2 className="mb-4 text-lg font-semibold">
          {t('categories.editCategoryName')}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {t('categories.nameLabel')}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>
          {error ? (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          ) : null}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              {saving ? t('categories.saving') : t('common.save')}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-200 px-4 py-2 text-sm dark:border-white/10"
            >
              {t('common.cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function BatchDeleteCategoriesBar({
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
          {t('categories.deleteCategoriesConfirm', { count })}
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
            {loading ? t('categories.deleting') : t('categories.confirmDelete')}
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
          {t('categories.selectedCount', { count })}
        </span>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
        >
          {t('categories.delete')}
        </button>
      </div>
    </div>
  );
}

function BatchDeleteBookmarksBar({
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
          {t('categories.deleteConfirmCount', { count })}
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
            {loading ? t('categories.deleting') : t('categories.confirmDelete')}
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
          {t('categories.selectedCount', { count })}
        </span>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
        >
          {t('categories.delete')}
        </button>
      </div>
    </div>
  );
}
