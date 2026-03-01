'use client';

import { useState } from 'react';
import type { Bookmark } from '@/types/bookmark';
import { deleteBookmarks } from '@/utils/bookmarks';
import { EditBookmarkModal } from './EditBookmarkModal';
import { CategoryPickerModal } from './CategoryPickerModal';

export interface BookmarkRowActionsProps {
  bookmark: Bookmark;
  creatorEmail: string;
  onEdited: () => void;
  onDeleted: () => void;
  onCategoryChange: () => void;
  /** 為 true 時（選擇模式）不渲染此元件 */
  disabled?: boolean;
}

export function BookmarkRowActions({
  bookmark,
  creatorEmail,
  onEdited,
  onDeleted,
  onCategoryChange,
  disabled = false,
}: BookmarkRowActionsProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [categoryPickerOpen, setCategoryPickerOpen] = useState(false);

  if (disabled) return null;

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
