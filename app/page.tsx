'use client';

import { useAuth } from './providers';

export default function Home() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="w-full space-y-4 py-4 sm:py-6">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">載入中…</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4 py-4 sm:py-6">
      {user ? (
        <p className="min-w-0 break-words text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
          已使用 Supabase 取得 session：{user.email ?? user.id}
        </p>
      ) : (
        <p className="text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
          未登入。Supabase client 已串接（登入後會顯示 session）。
        </p>
      )}
    </div>
  );
}
