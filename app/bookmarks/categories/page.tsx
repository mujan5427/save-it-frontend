'use client';

import { useAuth } from '../../providers';
import { fetchCategories, createCategory, updateCategory, deleteCategories } from '@/utils/categories';
import { fetchBookmarks } from '@/utils/bookmarks';
import type { Category } from '@/types/bookmark';
import type { Bookmark } from '@/types/bookmark';
import { useEffect, useState, useCallback, useMemo, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { BookmarkListRow } from '../../_components/BookmarkListRow';

export default function CategoriesPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[40vh] items-center justify-center"><p className="text-sm text-zinc-500 dark:text-zinc-400">載入中…</p></div>}>
      <CategoriesPageContent />
    </Suspense>
  );
}

function categoryCoverImage(categoryId: string, bookmarks: Bookmark[]): string | null {
  const b = bookmarks.find((x) => x.category_id === categoryId);
  if (!b) return null;
  if (b.custom_cover_photo_url?.trim()) return b.custom_cover_photo_url.trim();
  const cdnBase = (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_CDN_URL)
    ? String(process.env.NEXT_PUBLIC_CDN_URL).replace(/\/$/, '')
    : '';
  const isThreads = b.url?.includes('threads.com') ?? false;
  if (isThreads && b.thumbnail_url && cdnBase) return `${cdnBase}/${b.thumbnail_url}`;
  return b.cover_photo_url ?? null;
}

function CategoriesPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryId = searchParams.get('category');
  const { user, isLoading: authLoading } = useAuth();
  const email = user?.email ?? null;
  const [categories, setCategories] = useState<Category[]>([]);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bookmarkSelectMode, setBookmarkSelectMode] = useState(false);
  const [selectedBookmarkIds, setSelectedBookmarkIds] = useState<Set<string>>(new Set());

  const reload = useCallback(() => {
    if (!email) return;
    setLoading(true);
    Promise.all([fetchCategories(), fetchBookmarks(email)])
      .then(([cats, bms]) => {
        setCategories(cats);
        setBookmarks(bms);
      })
      .finally(() => setLoading(false));
  }, [email]);

  useEffect(() => {
    if (authLoading) return;
    if (!user?.email) {
      router.replace('/login');
      return;
    }
    reload();
  }, [user?.email, authLoading, router, reload]);

  const categoryBookmarks = useMemo(
    () => (categoryId ? bookmarks.filter((b) => b.category_id === categoryId) : []),
    [categoryId, bookmarks]
  );
  const categoryName = useMemo(
    () => (categoryId ? categories.find((c) => c.id === categoryId)?.name ?? '分類' : ''),
    [categoryId, categories]
  );

  const handleSelectChange = useCallback((id: string, selected: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (selected) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const handleBookmarkSelectChange = useCallback((id: string, selected: boolean) => {
    setSelectedBookmarkIds((prev) => {
      const next = new Set(prev);
      if (selected) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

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
        <p className="text-sm text-zinc-500 dark:text-zinc-400">載入中…</p>
      </div>
    );
  }

  if (categoryId) {
    return (
      <div className="w-full space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href="/bookmarks/categories"
              className="shrink-0 text-sm text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              ← 上一頁
            </Link>
            <h1 className="min-w-0 truncate text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-2xl">
              {categoryName}
            </h1>
          </div>
          {categoryBookmarks.length > 0 ? (
            bookmarkSelectMode ? (
              <div className="flex items-center gap-2">
                <button type="button" onClick={toggleBookmarkSelectAll} className="text-sm text-zinc-600 dark:text-zinc-400">
                  {selectedBookmarkIds.size >= categoryBookmarks.length ? '取消全選' : '全選'}
                </button>
                <button
                  type="button"
                  onClick={() => { setBookmarkSelectMode(false); setSelectedBookmarkIds(new Set()); }}
                  className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm dark:border-white/10"
                >
                  取消
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setBookmarkSelectMode(true)}
                className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm dark:border-white/10"
              >
                選擇
              </button>
            )
          ) : null}
        </div>
        {categoryBookmarks.length === 0 && !loading ? (
          <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-white/10 dark:bg-white/5">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">此分類尚無書籤。</p>
            <Link href="/bookmarks" className="mt-2 inline-block text-sm text-zinc-600 underline dark:text-zinc-400">前往書籤列表</Link>
          </div>
        ) : loading ? (
          <ul className="flex flex-col gap-3">
            {[1, 2, 3].map((i) => (
              <li key={i} className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3 dark:border-white/10 dark:bg-white/5">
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
                    <CategoryDetailRowActions
                      bookmark={bookmark}
                      creatorEmail={email!}
                      onEdited={reload}
                      onDeleted={reload}
                      onCategoryChange={reload}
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
            onCancel={() => { setSelectedBookmarkIds(new Set()); setBookmarkSelectMode(false); }}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-2xl">
          書籤分類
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
                  {selectedIds.size >= categories.length ? '取消全選' : '全選'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectMode(false);
                    setSelectedIds(new Set());
                  }}
                  className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm dark:border-white/10"
                >
                  取消
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setSelectMode(true)}
                className="rounded-md border border-zinc-200 px-3 py-1.5 text-sm dark:border-white/10"
              >
                選擇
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
            尚無分類，點擊「新增分類」建立。
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {categories.map((c) => (
            <li key={c.id}>
              <CategoryCard
                category={c}
                coverImage={categoryCoverImage(c.id, bookmarks)}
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
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
      >
        新增分類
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
      setError(err instanceof Error ? err.message : '建立失敗');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" aria-hidden onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-white/10 dark:bg-zinc-900">
        <h2 className="mb-4 text-lg font-semibold">新增分類</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              分類名稱
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-100"
              placeholder="例如：工作"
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
              {saving ? '建立中…' : '建立'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-200 px-4 py-2 text-sm dark:border-white/10"
            >
              取消
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CategoryCard({
  category,
  coverImage,
  selectMode,
  selected,
  onSelectChange,
  onUpdated,
}: {
  category: Category;
  coverImage: string | null;
  selectMode: boolean;
  selected: boolean;
  onSelectChange: (id: string, selected: boolean) => void;
  onUpdated: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  return (
    <div className="group relative">
      <Link
        href={`/bookmarks/categories?category=${category.id}`}
        className="block"
        onClick={(e) => {
          if (selectMode || (e.target as HTMLElement).closest('button, input')) {
            e.preventDefault();
          }
        }}
      >
        <div
          className="relative aspect-square w-full overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 shadow-sm transition hover:border-zinc-300 dark:border-white/10 dark:bg-zinc-800 dark:hover:border-white/20"
          style={
            coverImage
              ? { backgroundImage: `url(${coverImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }
              : undefined
          }
        >
          {coverImage ? (
            <div className="absolute inset-0 bg-black/40" />
          ) : null}
          <div className="absolute inset-0 flex items-center justify-center p-2">
            <span
              className={
                coverImage
                  ? 'text-center text-sm font-medium text-white drop-shadow-md'
                  : 'text-center text-sm font-medium text-zinc-900 dark:text-zinc-100'
              }
            >
              {category.name}
            </span>
          </div>
        </div>
      </Link>
      {selectMode ? (
        <label
          className="absolute left-2 top-2 cursor-pointer rounded bg-white/90 p-1 dark:bg-black/60"
          onClick={(e) => e.preventDefault()}
        >
          <input
            type="checkbox"
            checked={selected}
            onChange={(e) => onSelectChange(category.id, e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-500 dark:border-zinc-600 dark:bg-zinc-800"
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
            className="rounded bg-white/90 p-1 text-zinc-600 hover:bg-white dark:bg-black/60 dark:text-zinc-300 dark:hover:bg-black/80"
            aria-label="更多"
          >
            ⋮
          </button>
          {menuOpen ? (
            <>
              <div
                className="fixed inset-0 z-40"
                aria-hidden
                onClick={() => setMenuOpen(false)}
              />
              <div
                className="absolute right-0 top-full z-50 mt-1 min-w-[100px] rounded-lg border border-zinc-200 bg-white py-1 shadow-lg dark:border-white/10 dark:bg-zinc-900"
                role="menu"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    setEditOpen(true);
                  }}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-white/10"
                >
                  編輯名稱
                </button>
              </div>
            </>
          ) : null}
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
      setError(err instanceof Error ? err.message : '更新失敗');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" aria-hidden onClick={onClose} />
      <div className="relative w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-white/10 dark:bg-zinc-900">
        <h2 className="mb-4 text-lg font-semibold">編輯分類名稱</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              名稱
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
              {saving ? '儲存中…' : '儲存'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-zinc-200 px-4 py-2 text-sm dark:border-white/10"
            >
              取消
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
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  if (confirming) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-black">
        <p className="mb-3 text-sm text-zinc-700 dark:text-zinc-300">
          確定要刪除 {count} 個分類？該分類下的書籤將移出分類。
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
            {loading ? '刪除中…' : '確定刪除'}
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
            取消
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-black">
      <div className="flex items-center justify-between">
        <span className="text-sm text-zinc-700 dark:text-zinc-300">
          已選 {count} 項
        </span>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
        >
          刪除
        </button>
      </div>
    </div>
  );
}

function CategoryDetailRowActions({
  bookmark,
  creatorEmail,
  onEdited,
  onDeleted,
  onCategoryChange,
}: {
  bookmark: Bookmark;
  creatorEmail: string;
  onEdited: () => void;
  onDeleted: () => void;
  onCategoryChange: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [categoryPickerOpen, setCategoryPickerOpen] = useState(false);

  return (
    <>
      <div className="relative">
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); setMenuOpen((v) => !v); }}
          className="rounded p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-white/10 dark:hover:text-zinc-300"
          aria-label="更多"
        >
          <span className="inline-block align-middle">⋮</span>
        </button>
        {menuOpen ? (
          <>
            <div className="fixed inset-0 z-40" aria-hidden onClick={() => setMenuOpen(false)} />
            <div className="absolute right-0 top-full z-50 mt-1 min-w-[140px] rounded-lg border border-zinc-200 bg-white py-1 shadow-lg dark:border-white/10 dark:bg-zinc-900" role="menu">
              <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); setEditOpen(true); }} className="w-full px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-white/10">編輯</button>
              <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); setCategoryPickerOpen(true); }} className="w-full px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-white/10">加入分類</button>
              <button
                type="button"
                role="menuitem"
                onClick={async () => {
                  setMenuOpen(false);
                  if (typeof window === 'undefined') return;
                  if (!window.confirm('確定要刪除此書籤？')) return;
                  const { deleteBookmarks } = await import('@/utils/bookmarks');
                  await deleteBookmarks([bookmark.id], creatorEmail);
                  onDeleted();
                }}
                className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
              >
                刪除
              </button>
            </div>
          </>
        ) : null}
      </div>
      {editOpen ? <EditBookmarkModalInCategories bookmark={bookmark} creatorEmail={creatorEmail} onClose={() => setEditOpen(false)} onSaved={() => { setEditOpen(false); onEdited(); }} /> : null}
      {categoryPickerOpen ? <CategoryPickerModalInCategories bookmarkId={bookmark.id} currentCategoryId={bookmark.category_id ?? null} creatorEmail={creatorEmail} onClose={() => setCategoryPickerOpen(false)} onAssigned={() => { setCategoryPickerOpen(false); onCategoryChange(); }} /> : null}
    </>
  );
}

function bookmarkImageSrcForModal(b: Bookmark): string {
  if (b.custom_cover_photo_url?.trim()) return b.custom_cover_photo_url.trim();
  const cdnBase = (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_CDN_URL) ? String(process.env.NEXT_PUBLIC_CDN_URL).replace(/\/$/, '') : '';
  const isThreads = b.url?.includes('threads.com') ?? false;
  if (isThreads && b.thumbnail_url && cdnBase) return `${cdnBase}/${b.thumbnail_url}`;
  return b.cover_photo_url ?? '';
}

function EditBookmarkModalInCategories({ bookmark, creatorEmail, onClose, onSaved }: { bookmark: Bookmark; creatorEmail: string; onClose: () => void; onSaved: () => void }) {
  const [customTitle, setCustomTitle] = useState(bookmark.custom_title ?? bookmark.title ?? '');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const currentImage = bookmarkImageSrcForModal(bookmark);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const { updateBookmarkCustom, uploadImage } = await import('@/utils/bookmarks');
      let custom_cover_photo_url: string | null = bookmark.custom_cover_photo_url ?? null;
      if (imageFile) custom_cover_photo_url = await uploadImage(imageFile, creatorEmail);
      await updateBookmarkCustom(bookmark.id, creatorEmail, { custom_title: customTitle.trim() || null, custom_cover_photo_url });
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : '儲存失敗');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" aria-hidden onClick={onClose} />
      <div className="relative w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-white/10 dark:bg-zinc-900">
        <h2 className="mb-4 text-lg font-semibold">編輯書籤</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">標題</label>
            <input type="text" value={customTitle} onChange={(e) => setCustomTitle(e.target.value)} className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-100" placeholder="自訂標題" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">圖片</label>
            <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setImageFile(f); setImagePreview(URL.createObjectURL(f)); } else { setImageFile(null); setImagePreview(null); } }} className="w-full text-sm text-zinc-600 dark:text-zinc-400" />
            <div className="mt-2 aspect-video w-32 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
              {imagePreview ? <img src={imagePreview} alt="" className="h-full w-full object-cover" /> : currentImage ? <img src={currentImage} alt="" className="h-full w-full object-cover" /> : <div className="flex h-full w-full items-center justify-center text-zinc-400">預覽</div>}
            </div>
          </div>
          {error ? <p className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}
          <div className="flex gap-2">
            <button type="submit" disabled={saving} className="rounded-lg bg-zinc-900 px-4 py-2 text-sm text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200">{saving ? '儲存中…' : '儲存'}</button>
            <button type="button" onClick={onClose} className="rounded-lg border border-zinc-200 px-4 py-2 text-sm dark:border-white/10">取消</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CategoryPickerModalInCategories({ bookmarkId, currentCategoryId, creatorEmail, onClose, onAssigned }: { bookmarkId: string; currentCategoryId: string | null; creatorEmail: string; onClose: () => void; onAssigned: () => void }) {
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  useEffect(() => {
    import('@/utils/categories').then(({ fetchCategories }) =>
      fetchCategories().then(setCategories).finally(() => setLoading(false))
    );
  }, []);
  async function assign(categoryId: string | null) {
    setAssigning(true);
    try {
      const { assignBookmarkToCategory } = await import('@/utils/bookmarks');
      await assignBookmarkToCategory(bookmarkId, creatorEmail, categoryId);
      onAssigned();
    } finally {
      setAssigning(false);
    }
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" aria-hidden onClick={onClose} />
      <div className="relative max-h-[80vh] w-full max-w-sm overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-white/10 dark:bg-zinc-900">
        <div className="border-b border-zinc-200 p-4 dark:border-white/10"><h2 className="text-lg font-semibold">加入分類</h2></div>
        <div className="max-h-96 overflow-y-auto p-2">
          {loading ? <p className="p-4 text-sm text-zinc-500">載入中…</p> : (
            <>
              <button type="button" onClick={() => assign(null)} disabled={assigning} className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-white/10 disabled:opacity-50">{currentCategoryId === null ? '✓ ' : ''}移出分類</button>
              {categories.map((c) => (
                <button key={c.id} type="button" onClick={() => assign(c.id)} disabled={assigning} className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-white/10 disabled:opacity-50">{currentCategoryId === c.id ? '✓ ' : ''}{c.name}</button>
              ))}
            </>
          )}
        </div>
        <div className="border-t border-zinc-200 p-2 dark:border-white/10">
          <button type="button" onClick={onClose} className="w-full rounded-lg border border-zinc-200 py-2 text-sm dark:border-white/10">關閉</button>
        </div>
      </div>
    </div>
  );
}

function BatchDeleteBookmarksBar({ count, onConfirm, onCancel }: { count: number; onConfirm: () => Promise<void>; onCancel: () => void }) {
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  if (confirming) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-black">
        <p className="mb-3 text-sm text-zinc-700 dark:text-zinc-300">確定要刪除 {count} 個書籤？</p>
        <div className="flex gap-2">
          <button type="button" disabled={loading} onClick={async () => { setLoading(true); try { await onConfirm(); } finally { setLoading(false); } }} className="rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700 disabled:opacity-50">{loading ? '刪除中…' : '確定刪除'}</button>
          <button type="button" disabled={loading} onClick={() => { setConfirming(false); onCancel(); }} className="rounded-md border border-zinc-200 px-4 py-2 text-sm dark:border-white/10">取消</button>
        </div>
      </div>
    );
  }
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-black">
      <div className="flex items-center justify-between">
        <span className="text-sm text-zinc-700 dark:text-zinc-300">已選 {count} 項</span>
        <button type="button" onClick={() => setConfirming(true)} className="rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700">刪除</button>
      </div>
    </div>
  );
}
