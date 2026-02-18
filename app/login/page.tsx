'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../providers';

const EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { sendMagicLink } = useAuth();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const msg = searchParams.get('message');
    if (msg) {
      setErrorMessage(decodeURIComponent(msg));
      setStatus('error');
      router.replace('/login', { scroll: false });
    }
  }, [searchParams, router]);

  const error = useMemo(() => {
    if (!email.trim()) return '請輸入 Email';
    if (!EMAIL_RE.test(email.trim())) return '請輸入有效的 Email';
    return null;
  }, [email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (error) return;
    setStatus('sending');
    setErrorMessage(null);
    try {
      const { error: err } = await sendMagicLink(email.trim());
      if (err) {
        setStatus('error');
        setErrorMessage(err.message);
        return;
      }
      setStatus('sent');
    } catch (e) {
      setStatus('error');
      setErrorMessage(e instanceof Error ? e.message : '寄送失敗，請稍後再試。');
    }
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5 sm:p-8">
        <h1 className="text-xl font-semibold tracking-tight">登入</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          輸入 Email，我們會寄送登入連結到你的信箱，點擊連結即可登入。
        </p>

        {status === 'sent' ? (
          <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800 dark:border-green-800 dark:bg-green-950/40 dark:text-green-200">
            已寄出登入信至 <strong>{email}</strong>，請到信箱點擊連結完成登入。
          </div>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-4 text-sm outline-none ring-0 focus:border-zinc-400 dark:border-white/10 dark:bg-black/40 dark:focus:border-white/30"
                placeholder="your@email.com"
                autoComplete="email"
                disabled={status === 'sending'}
              />
              {error ? (
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              ) : errorMessage ? (
                <p className="text-sm text-red-600 dark:text-red-400">{errorMessage}</p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={!!error || status === 'sending'}
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-zinc-900 px-4 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-black"
            >
              {status === 'sending' ? '寄送中…' : '寄送登入連結'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/10 dark:bg-white/5"><p className="text-sm text-zinc-500">載入中…</p></div>}>
      <LoginContent />
    </Suspense>
  );
}
