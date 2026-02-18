'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useAuth } from '../providers';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [value, setValue] = useState('');

  const error = useMemo(() => {
    if (!value.trim()) return '請輸入帳號';
    return null;
  }, [value]);

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5 sm:p-8">
        <h1 className="text-xl font-semibold tracking-tight">登入</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          輸入帳號後，右上角會顯示帳號第一個字。
        </p>

        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (error) return;
            login(value);
            router.push('/');
          }}
        >
          <div className="space-y-2">
            <label htmlFor="user" className="text-sm font-medium">
              帳號
            </label>
            <input
              id="user"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-4 text-sm outline-none ring-0 focus:border-zinc-400 dark:border-white/10 dark:bg-black/40 dark:focus:border-white/30"
              placeholder="例如：justinho"
              autoComplete="username"
            />
            {error ? (
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={!!error}
            className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-zinc-900 px-4 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-black"
          >
            登入
          </button>
        </form>
      </div>
    </div>
  );
}
