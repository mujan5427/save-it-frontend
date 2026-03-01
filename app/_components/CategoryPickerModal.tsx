'use client';

import { useEffect, useState } from 'react';
import { fetchCategories } from '@/utils/categories';
import { assignBookmarkToCategory } from '@/utils/bookmarks';
import { useTranslations } from '../[lang]/I18nProvider';

export interface CategoryPickerModalProps {
  bookmarkId: string;
  currentCategoryId: string | null;
  creatorEmail: string;
  onClose: () => void;
  onAssigned: () => void;
}

export function CategoryPickerModal({
  bookmarkId,
  currentCategoryId,
  creatorEmail,
  onClose,
  onAssigned,
}: CategoryPickerModalProps) {
  const { t } = useTranslations();
  const [categories, setCategories] = useState<{ id: string; name: string }[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .finally(() => setLoading(false));
  }, []);

  async function assign(categoryId: string | null) {
    setAssigning(true);
    try {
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
          <h2 className="text-lg font-semibold">{t('categoryPicker.title')}</h2>
        </div>
        <div className="max-h-96 overflow-y-auto p-2">
          {loading ? (
            <p className="p-4 text-sm text-zinc-500">{t('categoryPicker.loading')}</p>
          ) : (
            <>
              <button
                type="button"
                onClick={() => assign(null)}
                disabled={assigning}
                className="w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-white/10 disabled:opacity-50"
              >
                {currentCategoryId === null ? '✓ ' : ''}{t('categoryPicker.removeCategory')}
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
            {t('categoryPicker.close')}
          </button>
        </div>
      </div>
    </div>
  );
}
