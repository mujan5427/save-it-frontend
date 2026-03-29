'use client';

import { useEffect, useState } from 'react';
import { Sheet } from 'react-modal-sheet';
import type { Bookmark } from '@/types/bookmark';
import { deleteBookmarks } from '@/utils/bookmarks';
import { createNote } from '@/utils/notes';
import { EditBookmarkModal } from './EditBookmarkModal';
import { CategoryPickerModal } from './CategoryPickerModal';
import { NoteIdentifierModal } from './NoteIdentifierModal';
import { CreateNoteThresholdModal } from './CreateNoteThresholdModal';
import { useTranslations } from '../[lang]/I18nProvider';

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

export interface BookmarkRowActionsProps {
  bookmark: Bookmark;
  onEdited: () => void;
  onDeleted: () => void;
  onCategoryChange: () => void;
  /** 為 true 時（選擇模式）不渲染此元件 */
  disabled?: boolean;
}

function ActionMenuContent({
  onEdit,
  onCategory,
  onAddToNote,
  onDelete,
}: {
  onEdit: () => void;
  onCategory: () => void;
  onAddToNote: () => void;
  onDelete: () => void;
}) {
  const { t } = useTranslations();
  return (
    <>
      <button
        type="button"
        role="menuitem"
        onClick={onEdit}
        className="w-full px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-white/10"
      >
        {t('bookmarkRow.edit')}
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={onCategory}
        className="w-full px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-white/10"
      >
        {t('bookmarkRow.addToCategory')}
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={onAddToNote}
        className="w-full px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-white/10"
      >
        {t('bookmarkRow.addToNote')}
      </button>
      <button
        type="button"
        role="menuitem"
        onClick={onDelete}
        className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
      >
        {t('bookmarkRow.delete')}
      </button>
    </>
  );
}

export function BookmarkRowActions({
  bookmark,
  onEdited,
  onDeleted,
  onCategoryChange,
  disabled = false,
}: BookmarkRowActionsProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [categoryPickerOpen, setCategoryPickerOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [creatingNote, setCreatingNote] = useState(false);
  const [noteCreated, setNoteCreated] = useState<{ identifier: string } | null>(
    null,
  );
  const [noteCreateError, setNoteCreateError] = useState<string | null>(null);
  const [thresholdModalOpen, setThresholdModalOpen] = useState(false);
  const isDesktop = useIsDesktop();
  const { t } = useTranslations();

  if (disabled) return null;

  const closeMenu = () => setMenuOpen(false);

  const handleEdit = () => {
    closeMenu();
    setEditOpen(true);
  };

  const handleCategory = () => {
    closeMenu();
    setCategoryPickerOpen(true);
  };

  const handleDelete = () => {
    closeMenu();
    setDeleteConfirmOpen(true);
  };

  const handleAddToNote = () => {
    closeMenu();
    setNoteCreateError(null);
    setThresholdModalOpen(true);
  };

  const confirmCreateNote = (threshold: number) => {
    setThresholdModalOpen(false);
    setCreatingNote(true);
    createNote({ content_url: bookmark.url, threshold })
      .then((note) => {
        setNoteCreated({ identifier: note.identifier });
      })
      .catch((e) => {
        setNoteCreateError(
          e instanceof Error ? e.message : t('notes.createNoteFailed'),
        );
      })
      .finally(() => {
        setCreatingNote(false);
      });
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteBookmarks([bookmark.id]);
      setDeleteConfirmOpen(false);
      onDeleted();
    } finally {
      setDeleting(false);
    }
  };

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
          aria-label={t('common.more')}
        >
          <span className="inline-block align-middle">⋮</span>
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
                className="absolute right-0 top-full z-50 mt-1 min-w-[140px] rounded-lg border border-zinc-200 bg-white py-1 shadow-lg dark:border-white/10 dark:bg-zinc-900"
                role="menu"
              >
                <ActionMenuContent
                  onEdit={handleEdit}
                  onCategory={handleCategory}
                  onAddToNote={handleAddToNote}
                  onDelete={handleDelete}
                />
              </div>
            </>
          ) : null
        ) : (
          <Sheet isOpen={menuOpen} onClose={closeMenu} detent="content">
            <Sheet.Container className="!max-h-[70vh] !rounded-t-2xl border-t border-zinc-200 bg-white dark:border-white/10 dark:bg-zinc-900">
              <Sheet.Header className="pb-1 pt-3" />
              <Sheet.Content className="px-0 pb-6 pt-0">
                <div className="border-t border-zinc-200 dark:border-white/10">
                  <ActionMenuContent
                    onEdit={handleEdit}
                    onCategory={handleCategory}
                    onAddToNote={handleAddToNote}
                    onDelete={handleDelete}
                  />
                </div>
              </Sheet.Content>
            </Sheet.Container>
            <Sheet.Backdrop onTap={closeMenu} />
          </Sheet>
        )}
      </div>

      {creatingNote ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/30">
          <p className="rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm shadow-lg dark:border-white/10 dark:bg-zinc-900">
            {t('notes.creating')}
          </p>
        </div>
      ) : null}

      {editOpen ? (
        <EditBookmarkModal
          bookmark={bookmark}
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
          onClose={() => setCategoryPickerOpen(false)}
          onAssigned={() => {
            setCategoryPickerOpen(false);
            onCategoryChange();
          }}
        />
      ) : null}
      <CreateNoteThresholdModal
        open={thresholdModalOpen}
        initialThreshold={1}
        onClose={() => setThresholdModalOpen(false)}
        onConfirm={confirmCreateNote}
      />
      {noteCreated ? (
        <NoteIdentifierModal
          identifier={noteCreated.identifier}
          onClose={() => setNoteCreated(null)}
        />
      ) : null}
      {noteCreateError ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            aria-hidden
            onClick={() => setNoteCreateError(null)}
          />
          <div className="relative w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-white/10 dark:bg-zinc-900">
            <p className="mb-4 text-sm text-red-600 dark:text-red-400">
              {noteCreateError}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setNoteCreateError(null)}
                className="rounded-lg border border-zinc-200 px-4 py-2 text-sm dark:border-white/10"
              >
                {t('common.confirm')}
              </button>
            </div>
          </div>
        </div>
      ) : null}
      {deleteConfirmOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            aria-hidden
            onClick={() => {
              if (!deleting) setDeleteConfirmOpen(false);
            }}
          />
          <div className="relative w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-white/10 dark:bg-zinc-900">
            <p className="mb-4 text-sm text-zinc-700 dark:text-zinc-300">
              {t('bookmarkRow.confirmDeleteBookmark')}
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteConfirmOpen(false)}
                className="rounded-lg border border-zinc-200 px-4 py-2 text-sm dark:border-white/10"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? t('bookmarks.deleting') : t('bookmarks.deleteConfirm')}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
