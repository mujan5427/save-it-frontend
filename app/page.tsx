'use client';

import { useAuth } from './providers';

export default function Home() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">載入中…</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {user ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          已使用 Supabase 取得 session：{user.email ?? user.id}
        </p>
      ) : (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          未登入。Supabase client 已串接（登入後會顯示 session）。
        </p>
      )}
    </div>
  );
}
