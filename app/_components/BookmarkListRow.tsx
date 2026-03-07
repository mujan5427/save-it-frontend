'use client';

import type { Bookmark } from '@/types/bookmark';
import { formatLocalDateTime } from '@/utils/date';
import { useTranslations } from '../[lang]/I18nProvider';

function bookmarkImageSrc(b: Bookmark): string {
  const thumbnailUrl = b.thumbnail_url?.trim() ?? '';
  const coverPhotoUrl = b.custom_cover_photo_url?.trim();
  const customCoverPhotoUrl = coverPhotoUrl;
  if (customCoverPhotoUrl) {
    return `${process.env.NEXT_PUBLIC_CDN_URL}/${customCoverPhotoUrl}`;
  }

  if (thumbnailUrl) {
    return `${process.env.NEXT_PUBLIC_CDN_URL}/${thumbnailUrl}`;
  }

  return b.cover_photo_url ?? '';
}

function bookmarkDisplayTitle(b: Bookmark): string {
  const t = (b.custom_title ?? b.title ?? b.url ?? '').trim();
  return t || b.url || '';
}

export interface BookmarkListRowProps {
  bookmark: Bookmark;
  /** When true, show checkbox for batch selection */
  selectMode?: boolean;
  selected?: boolean;
  onSelectChange?: (id: string, selected: boolean) => void;
  /** Render actions (e.g. ⋮ menu) - receives bookmark and anchor element for positioning */
  renderActions?: (bookmark: Bookmark) => React.ReactNode;
  /** Optional: wrap title/description in a link; if false, row is not clickable as link */
  linkToUrl?: boolean;
}

export function BookmarkListRow({
  bookmark: b,
  selectMode,
  selected,
  onSelectChange,
  renderActions,
  linkToUrl = true,
}: BookmarkListRowProps) {
  const { t } = useTranslations();
  const imageSrc = bookmarkImageSrc(b);
  const title = bookmarkDisplayTitle(b);
  const description = (b.description ?? '').trim();
  const publisher = (b.publisher ?? '').trim();

  const ogStatusLabel =
    b.og_status === 'pending'
      ? t('bookmarkRow.ogStatus.pending')
      : b.og_status === 'processing'
        ? t('bookmarkRow.ogStatus.processing')
        : b.og_status === 'error'
          ? t('bookmarkRow.ogStatus.error')
          : b.og_status === 'done'
            ? null
            : null;

  const shouldShowOgStatusLabel =
    !!ogStatusLabel &&
    (b.og_status !== 'error' || (!publisher && !imageSrc));

  const mainContent = (
    <>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
        <p
          className="line-clamp-2 min-w-0 text-base font-medium text-zinc-900 dark:text-zinc-100"
          title={title}
        >
          {title || '—'}
        </p>
        {description ? (
          <p className="line-clamp-2 min-w-0 text-sm text-zinc-500 dark:text-zinc-400">
            {description}
          </p>
        ) : null}
        <p className="text-xs text-zinc-400 dark:text-zinc-500">
          {t('bookmarkRow.savedAt', {
            date: formatLocalDateTime(b.createdAt),
          })}
        </p>
      </div>
      <div className="relative h-24 w-40 shrink-0 overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-900">
        {imageSrc ? (
          <img src={imageSrc} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-2xl text-zinc-400 dark:text-zinc-500">
            🔗
          </div>
        )}
        {publisher ? (
          <span className="absolute right-1 top-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white">
            {publisher}
          </span>
        ) : null}
        {shouldShowOgStatusLabel ? (
          <span className="absolute right-1 top-1 rounded bg-zinc-800/80 px-1.5 py-0.5 text-[10px] text-white">
            {ogStatusLabel}
          </span>
        ) : null}
      </div>
    </>
  );

  const rowContent = (
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-zinc-200 bg-white p-3 transition hover:border-zinc-300 dark:border-white/10 dark:bg-white/5 dark:hover:border-white/20">
      {selectMode && onSelectChange ? (
        <label
          className="flex shrink-0 cursor-pointer items-center"
          onClick={(e) => e.stopPropagation()}
        >
          <input
            type="checkbox"
            checked={!!selected}
            onChange={(e) => onSelectChange(b.id, e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-500 dark:border-zinc-600 dark:bg-zinc-800"
          />
        </label>
      ) : null}
      {linkToUrl && b.url ? (
        <a
          href={b.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-w-0 flex-1 items-center gap-3"
        >
          {mainContent}
        </a>
      ) : (
        <div className="flex min-w-0 flex-1 items-center gap-3">
          {mainContent}
        </div>
      )}
      {renderActions ? (
        <div
          className="flex shrink-0 items-center"
          onClick={(e) => e.stopPropagation()}
        >
          {renderActions(b)}
        </div>
      ) : null}
    </div>
  );

  return <div className="min-w-0">{rowContent}</div>;
}
