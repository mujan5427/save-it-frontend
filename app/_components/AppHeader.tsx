'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../providers';

function firstGrapheme(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return '';
  return Array.from(trimmed)[0] ?? '';
}

export function AppHeader() {
  const router = useRouter();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-200/60 bg-white/80 backdrop-blur dark:border-white/10 dark:bg-black/60">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-md px-2 py-1 text-sm font-semibold tracking-tight text-zinc-950 hover:bg-zinc-100 dark:text-zinc-50 dark:hover:bg-white/10"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-900 text-xs font-bold text-white dark:bg-white dark:text-black">
            SI
          </span>
          <span className="hidden sm:block">Save It</span>
        </Link>

        <div className="flex items-center gap-3">
          {!user ? (
            <button
              type="button"
              onClick={() => router.push('/login')}
              className="inline-flex items-center justify-center rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-900 shadow-sm hover:bg-zinc-50 active:bg-zinc-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-50 dark:hover:bg-white/10"
            >
              未登入
            </button>
          ) : (
            <div
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-zinc-900 text-sm font-semibold text-white dark:bg-white dark:text-black"
              aria-label={`已登入：${user}`}
              title={user}
            >
              {firstGrapheme(user).toUpperCase()}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
