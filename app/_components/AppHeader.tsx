'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../providers';

function firstGrapheme(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return '';
  return Array.from(trimmed)[0] ?? '';
}

function displayEmail(user: { email?: string | null } | null) {
  if (!user) return null;
  return user.email ?? null;
}

export function AppHeader() {
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const email = displayEmail(user);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-200/60 bg-white/80 backdrop-blur dark:border-white/10 dark:bg-black/60">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 rounded-md px-2 py-1 text-sm font-semibold tracking-tight text-zinc-950 hover:bg-zinc-100 dark:text-zinc-50 dark:hover:bg-white/10"
          >
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-xs font-bold text-white dark:bg-white dark:text-black">
              SI
            </span>
            <span className="hidden sm:block">Save It</span>
          </Link>
          {email && (
            <>
              <Link
                href="/bookmarks"
                className="shrink-0 rounded-md px-2 py-1.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-50"
              >
                書籤
              </Link>
              <Link
                href="/bookmarks/categories"
                className="shrink-0 rounded-md px-2 py-1.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-50"
              >
                分類
              </Link>
            </>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {isLoading ? (
            <span className="text-sm text-zinc-500 dark:text-zinc-400">載入中…</span>
          ) : !email ? (
            <button
              type="button"
              onClick={() => router.push('/login')}
              className="inline-flex items-center justify-center rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-900 shadow-sm hover:bg-zinc-50 active:bg-zinc-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-50 dark:hover:bg-white/10"
            >
              未登入
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <div
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-zinc-900 text-sm font-semibold text-white dark:bg-white dark:text-black"
                aria-label={`已登入：${email}`}
                title={email}
              >
                {firstGrapheme(email).toUpperCase()}
              </div>
              <button
                type="button"
                onClick={() => logout()}
                className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
              >
                登出
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
