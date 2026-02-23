'use client';

import { useAuth } from '../providers';
import { apiUrl } from '@/utils/api';
import type { Bookmark, BookmarksResponse } from '@/types/bookmark';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('zh-TW', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function BookmarkCard({ b }: { b: Bookmark }) {
  const displayTitle = b.title?.trim() || b.url;
  const isLongUrl = !b.title && b.url.length > 60;

  const isThreads = b.url?.includes('threads.com') ?? false;
  const cdnBase = (process.env.NEXT_PUBLIC_CDN_URL ?? '').replace(/\/$/, '');
  const imageSrc = isThreads && b.thumbnail_url && cdnBase
    ? `${cdnBase}/${b.thumbnail_url}`
    : b.cover_photo_url ?? '';
  const showImage = !!imageSrc;

  return (
    <a
      href={b.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition hover:border-zinc-300 hover:shadow-md dark:border-white/10 dark:bg-white/5 dark:hover:border-white/20"
    >
      {showImage ? (
        <div className="relative aspect-video w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
          <img
            src={imageSrc}
            alt=""
            className="h-full w-full object-cover transition group-hover:scale-[1.02]"
          />
          {b.og_status === 'pending' && (
            <span className="absolute right-2 top-2 rounded bg-zinc-800/80 px-2 py-0.5 text-xs text-white">
              處理中
            </span>
          )}
        </div>
      ) : (
        <div className="flex aspect-video w-full items-center justify-center bg-zinc-100 dark:bg-zinc-900">
          <span className="text-3xl text-zinc-400 dark:text-zinc-500">🔗</span>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1 p-4">
        <p
          className="min-w-0 truncate text-sm font-medium text-zinc-900 dark:text-zinc-100"
          title={displayTitle}
        >
          {isLongUrl ? `${b.url.slice(0, 60)}…` : displayTitle}
        </p>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {formatDate(b.createdAt)}
        </p>
      </div>
    </a>
  );
}

export default function BookmarksPage() {
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const [list, setList] = useState<Bookmark[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user?.email) {
      router.replace('/login');
      return;
    }

    const email = encodeURIComponent(user.email);
    const url = apiUrl(`/bookmarks?creator_email=${email}`);
    if (!url || url.startsWith('https://build.invalid')) {
      setError('請設定 NEXT_PUBLIC_API_URL');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(url)
      .then((res) => res.json() as Promise<BookmarksResponse>)
      .then((json) => {
        if (cancelled) return;
        if (json.status === 'success' && Array.isArray(json.data)) {
          setList(json.data);
        } else {
          setList([]);
        }
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : '載入失敗');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.email, authLoading, router]);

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
      </div>

      {list && list.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center dark:border-white/10 dark:bg-white/5">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            尚無書籤，儲存連結後會顯示在這裡。
          </p>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-white/10 dark:bg-white/5"
            >
              <div className="aspect-video w-full animate-pulse bg-zinc-100 dark:bg-zinc-800" />
              <div className="space-y-2 p-4">
                <div className="h-4 w-3/4 animate-pulse rounded bg-zinc-200 dark:bg-zinc-700" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-zinc-100 dark:bg-zinc-800" />
              </div>
            </div>
          ))}
        </div>
      ) : list ? (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((b) => (
            <li key={b.id}>
              <BookmarkCard b={b} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
