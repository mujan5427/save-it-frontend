'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../providers';

const EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { sendOtpCode, verifyOtp } = useAuth();
  const [email, setEmail] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [status, setStatus] = useState<
    'idle' | 'sending' | 'sent' | 'verifying' | 'error'
  >('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [codeStepReached, setCodeStepReached] = useState(false);
  useEffect(() => {
    if (status === 'sent') setCodeStepReached(true);
  }, [status]);
  const showCodeStep =
    codeStepReached &&
    (status === 'sent' || status === 'verifying' || status === 'sending');

  useEffect(() => {
    const msg = searchParams.get('message');
    if (msg) {
      setErrorMessage(decodeURIComponent(msg));
      setStatus('error');
      router.replace('/login', { scroll: false });
    }
  }, [searchParams, router]);

  const emailError = useMemo(() => {
    if (!email.trim()) return '請輸入 Email';
    if (!EMAIL_RE.test(email.trim())) return '請輸入有效的 Email';
    return null;
  }, [email]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (emailError) return;
    setStatus('sending');
    setErrorMessage(null);
    try {
      const { error: err } = await sendOtpCode(email.trim());
      if (err) {
        setStatus('error');
        setErrorMessage(err.message);
        return;
      }
      setStatus('sent');
    } catch (e) {
      setStatus('error');
      setErrorMessage(
        e instanceof Error ? e.message : '寄送驗證碼失敗，請稍後再試。',
      );
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpToken.trim()) {
      setErrorMessage('請輸入驗證碼');
      return;
    }
    setStatus('verifying');
    setErrorMessage(null);
    try {
      const { error: err } = await verifyOtp(email.trim(), otpToken.trim());
      if (err) {
        setStatus('error');
        const msg = err.message ?? '';
        const isExpired =
          msg.includes('expired') ||
          msg.includes('invalid') ||
          (err as { code?: string }).code === 'otp_expired';
        setErrorMessage(
          isExpired
            ? '驗證碼已過期或無效，請點「重新寄送」取得新驗證碼。'
            : msg,
        );
        return;
      }
      router.replace('/');
    } catch (e) {
      setStatus('error');
      setErrorMessage(
        e instanceof Error ? e.message : '驗證失敗，請再試一次。',
      );
    }
  };

  const handleResend = async () => {
    setOtpToken('');
    setErrorMessage(null);
    setStatus('sending');
    const { error: err } = await sendOtpCode(email.trim());
    if (err) {
      setStatus('error');
      setErrorMessage(err.message);
    } else {
      setStatus('sent');
    }
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/5 sm:p-8">
        <h1 className="text-xl font-semibold tracking-tight">登入</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          輸入 Email，我們會寄送 6 位數驗證碼到你的信箱，輸入驗證碼即可登入。
        </p>

        {showCodeStep ? (
          <form className="mt-6 space-y-4" onSubmit={handleVerifyOtp}>
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400">
              已寄送驗證碼至 <strong>{email}</strong>，請輸入信中的 6 位數驗證碼。
            </div>
            <div className="space-y-2">
              <label htmlFor="otp" className="text-sm font-medium">
                驗證碼
              </label>
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={otpToken}
                onChange={(e) =>
                  setOtpToken(e.target.value.replace(/\D/g, ''))
                }
                className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-4 text-center text-lg tracking-[0.5em] outline-none ring-0 focus:border-zinc-400 dark:border-white/10 dark:bg-black/40 dark:focus:border-white/30"
                placeholder="000000"
                disabled={status === 'verifying'}
              />
              {errorMessage ? (
                <p className="text-sm text-red-600 dark:text-red-400">
                  {errorMessage}
                </p>
              ) : null}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleResend}
                disabled={status === 'sending'}
                className="h-11 rounded-xl border border-zinc-200 px-4 text-sm font-medium text-zinc-700 disabled:opacity-60 dark:border-white/10 dark:text-zinc-300"
              >
                重新寄送
              </button>
              <button
                type="submit"
                disabled={otpToken.length < 6 || status === 'verifying'}
                className="h-11 flex-1 rounded-xl bg-zinc-900 px-4 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-black"
              >
                {status === 'verifying' ? '驗證中…' : '驗證並登入'}
              </button>
            </div>
          </form>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={handleSendOtp}>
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
              {emailError ? (
                <p className="text-sm text-red-600 dark:text-red-400">
                  {emailError}
                </p>
              ) : errorMessage ? (
                <p className="text-sm text-red-600 dark:text-red-400">
                  {errorMessage}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={!!emailError || status === 'sending'}
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-zinc-900 px-4 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-black"
            >
              {status === 'sending' ? '寄送中…' : '寄送驗證碼'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md rounded-2xl border border-zinc-200 bg-white p-6 dark:border-white/10 dark:bg-white/5">
          <p className="text-sm text-zinc-500">載入中…</p>
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
