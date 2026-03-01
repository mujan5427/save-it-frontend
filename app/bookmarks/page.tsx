'use client';

import { useAuth } from '../providers';
import { fetchBookmarks } from '@/utils/bookmarks';
import type { Bookmark } from '@/types/bookmark';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { BookmarkListRow } from '../_components/BookmarkListRow';

function useBookmarksList(userEmail: string | null) {
  const [list, setList] = useState<Bookmark[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(() => {
    if (!userEmail) return;
    setLoading(true);
    setError(null);
    fetchBookmarks(userEmail)
      .then(setList)
      .catch((e) => setError(e instanceof Error ? e.message : '載入失敗'))
      .finally(() => setLoading(false));
  }, [userEmail]);

  useEffect(() => {
    if (!userEmail) return;
    reload();
  }, [userEmail, reload]);

  return { list, loading, error, reload };
}

export default function BookmarksPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const email = user?.email ?? null;
  const { list, loading, error, reload } = useBookmarksList(email);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (authLoading) return;
    if (!user?.email) {
      router.replace('/login');
      return;
    }
  }, [user?.email, authLoading, router]);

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
        <p className="text-sm text-zinc-500 dark:text-zinc-400">載入中…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        <Link
          href="/"
          className="inline-block text-sm text-zinc-600 underline dark:text-zinc-400"
        >
          返回首頁
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-2xl">
          我的書籤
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
                  {selectedIds.size >= list.length ? '取消全選' : '全選'}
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
        </div>
      </div>

      {list && list.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-white/10 dark:bg-white/5">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            尚無書籤，儲存連結後會顯示在這裡。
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
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);

  if (confirming) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-black">
        <p className="mb-3 text-sm text-zinc-700 dark:text-zinc-300">
          確定要刪除 {count} 個書籤？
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

function BookmarkRowActions({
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
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setMenuOpen((v) => !v);
          }}
          className="rounded p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-white/10 dark:hover:text-zinc-300"
          aria-label="更多"
        >
          <span className="inline-block align-middle">⋮</span>
        </button>
        {menuOpen ? (
          <>
            <div
              className="fixed inset-0 z-40"
              aria-hidden
              onClick={() => setMenuOpen(false)}
            />
            <div
              className="absolute right-0 top-full z-50 mt-1 min-w-[140px] rounded-lg border border-zinc-200 bg-white py-1 shadow-lg dark:border-white/10 dark:bg-zinc-900"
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
                編輯
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  setCategoryPickerOpen(true);
                }}
                className="w-full px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-white/10"
              >
                加入分類
              </button>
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
      {editOpen ? (
        <EditBookmarkModal
          bookmark={bookmark}
          creatorEmail={creatorEmail}
          onClose={() => setEditOpen(false)}
          onSaved={() => {
            setEditOpen(false);
            onEdited();
          }}
        />
      ) : null}
      {categoryPickerOpen ? (
        <CategoryPickerModal
          bookmarkId={bookmark.id}
          currentCategoryId={bookmark.category_id ?? null}
          creatorEmail={creatorEmail}
          onClose={() => setCategoryPickerOpen(false)}
          onAssigned={() => {
            setCategoryPickerOpen(false);
            onCategoryChange();
          }}
        />
      ) : null}
    </>
  );
}

function EditBookmarkModal({
  bookmark,
  creatorEmail,
  onClose,
  onSaved,
}: {
  bookmark: Bookmark;
  creatorEmail: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [customTitle, setCustomTitle] = useState(
    bookmark.custom_title ?? bookmark.title ?? '',
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentImage = bookmarkImageSrc(bookmark);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    if (file) {
      setImageFile(file);
      const url = URL.createObjectURL(file);
      setImagePreview(url);
    } else {
      setImageFile(null);
      setImagePreview(null);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const { updateBookmarkCustom, uploadImage } =
        await import('@/utils/bookmarks');
      let custom_cover_photo_url: string | null =
        bookmark.custom_cover_photo_url ?? null;
      if (imageFile) {
        const url = await uploadImage(imageFile, creatorEmail);
        custom_cover_photo_url = url;
      }
      await updateBookmarkCustom(bookmark.id, creatorEmail, {
        custom_title: customTitle.trim() || null,
        custom_cover_photo_url,
      });
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : '儲存失敗');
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
      <div className="relative w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-white/10 dark:bg-zinc-900">
        <h2 className="mb-4 text-lg font-semibold">編輯書籤</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              標題
            </label>
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-100"
              placeholder="自訂標題"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              圖片
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full text-sm text-zinc-600 dark:text-zinc-400"
            />
            <div className="mt-2 aspect-video w-32 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : currentImage ? (
                <img
                  src={currentImage}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-zinc-400">
                  預覽
                </div>
              )}
            </div>
          </div>
          {error ? (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          ) : null}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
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

function bookmarkImageSrc(b: Bookmark): string {
  if (b.custom_cover_photo_url?.trim()) return b.custom_cover_photo_url.trim();
  const cdnBase =
    typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_CDN_URL
      ? String(process.env.NEXT_PUBLIC_CDN_URL).replace(/\/$/, '')
      : '';
  const isThreads = b.url?.includes('threads.com') ?? false;
  if (isThreads && b.thumbnail_url && cdnBase)
    return `${cdnBase}/${b.thumbnail_url}`;
  return b.cover_photo_url ?? '';
}

function CategoryPickerModal({
  bookmarkId,
  currentCategoryId,
  creatorEmail,
  onClose,
  onAssigned,
}: {
  bookmarkId: string;
  currentCategoryId: string | null;
  creatorEmail: string;
  onClose: () => void;
  onAssigned: () => void;
}) {
  const [categories, setCategories] = useState<{ id: string; name: string }[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    import('@/utils/categories').then(({ fetchCategories }) =>
      fetchCategories()
        .then(setCategories)
        .finally(() => setLoading(false)),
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
      <div
        className="absolute inset-0 bg-black/50"
        aria-hidden
        onClick={onClose}
      />
      <div className="relative max-h-[80vh] w-full max-w-sm overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl dark:border-white/10 dark:bg-zinc-900">
        <div className="border-b border-zinc-200 p-4 dark:border-white/10">
          <h2 className="text-lg font-semibold">加入分類</h2>
        </div>
        <div className="max-h-96 overflow-y-auto p-2">
          {loading ? (
            <p className="p-4 text-sm text-zinc-500">載入中…</p>
          ) : (
            <>
              <button
                type="button"
                onClick={() => assign(null)}
                disabled={assigning}
                className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-white/10 disabled:opacity-50"
              >
                {currentCategoryId === null ? '✓ ' : ''}移出分類
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => assign(c.id)}
                  disabled={assigning}
                  className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-white/10 disabled:opacity-50"
                >
                  {currentCategoryId === c.id ? '✓ ' : ''}
                  {c.name}
                </button>
              ))}
            </>
          )}
        </div>
        <div className="border-t border-zinc-200 p-2 dark:border-white/10">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-lg border border-zinc-200 py-2 text-sm dark:border-white/10"
          >
            關閉
          </button>
        </div>
      </div>
    </div>
  );
}
