'use client';

import { useState } from 'react';
import type { Bookmark } from '@/types/bookmark';
import { updateBookmarkCustom, uploadImage } from '@/utils/bookmarks';
import { useAuth } from '../providers';
import { useTranslations } from '../[lang]/I18nProvider';

const cdnBase = (process.env.NEXT_PUBLIC_CDN_URL ?? '').replace(/\/$/, '');

function bookmarkImageSrcForPreview(b: Bookmark): string {
  const customCoverPhotoUrl = b.custom_cover_photo_url?.trim();
  if (customCoverPhotoUrl) {
    return cdnBase
      ? `${cdnBase}/${customCoverPhotoUrl.replace(/^\//, '')}`
      : customCoverPhotoUrl;
  }
  const thumbnailUrl = b.thumbnail_url?.trim();
  if (thumbnailUrl) {
    return cdnBase
      ? `${cdnBase}/${thumbnailUrl.replace(/^\//, '')}`
      : thumbnailUrl;
  }
  return b.cover_photo_url ?? '';
}

export interface EditBookmarkModalProps {
  bookmark: Bookmark;
  onClose: () => void;
  onSaved: () => void;
}

export function EditBookmarkModal({
  bookmark,
  onClose,
  onSaved,
}: EditBookmarkModalProps) {
  const { user } = useAuth();
  const { t } = useTranslations();
  const [customTitle, setCustomTitle] = useState(
    bookmark.custom_title ?? bookmark.title ?? '',
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentImage = bookmarkImageSrcForPreview(bookmark);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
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
      let custom_cover_photo_url: string | null =
        bookmark.custom_cover_photo_url ?? null;
      if (imageFile) {
        if (!user) throw new Error(t('editBookmark.saveFailed'));
        const url = await uploadImage(imageFile);
        custom_cover_photo_url = url;
      }
      await updateBookmarkCustom(bookmark.id, {
        custom_title: customTitle.trim() || null,
        custom_cover_photo_url,
      });
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('editBookmark.saveFailed'));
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
        <h2 className="mb-4 text-lg font-semibold">{t('editBookmark.title')}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {t('editBookmark.titleLabel')}
            </label>
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm dark:border-white/10 dark:bg-zinc-800 dark:text-zinc-100"
              placeholder={t('editBookmark.customTitlePlaceholder')}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {t('editBookmark.imageLabel')}
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full cursor-pointer rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-3 py-3 text-sm text-zinc-600 hover:border-zinc-400 dark:border-zinc-600 dark:bg-zinc-800/40 dark:text-zinc-200 dark:hover:border-zinc-500"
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
                  {t('editBookmark.preview')}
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
              {saving ? t('editBookmark.saving') : t('common.save')}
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
