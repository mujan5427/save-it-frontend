'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { getSupabase } from '@/utils/supabase/client';

function AuthConfirmContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState<string>('正在確認登入…');

  useEffect(() => {
    const code = searchParams.get('code');
    const tokenHash = searchParams.get('token_hash');
    const type = searchParams.get('type');
    const errorCode = searchParams.get('error_code');
    const errorDesc = searchParams.get('error_description');

    const errorParam = searchParams.get('error');
    if (errorCode || errorParam !== null) {
      setMessage(
        errorDesc ||
          (errorParam ? decodeURIComponent(errorParam) : '登入失敗，請重新申請登入信。'),
      );
      return;
    }

    const supabase = getSupabase();

    // PKCE：Supabase 寄出連結為 verify?token=pkce_...&redirect_to=...，驗證後會導回 ?code=xxx
    if (code) {
      supabase.auth
        .exchangeCodeForSession(code)
        .then(({ error }) => {
          if (error) {
            const isPkceVerifierMissing = /code verifier|pkce/i.test(error.message);
            setMessage(
              isPkceVerifierMissing
                ? '請在與申請登入信相同的瀏覽器或分頁中開啟此連結，或重新申請登入信。'
                : error.message || '驗證失敗，請重新申請登入信。',
            );
            return;
          }
          setMessage('登入成功');
          router.replace('/');
        })
        .catch(() => {
          setMessage('發生錯誤，請再試一次。');
        });
      return;
    }

    // Implicit：連結帶 token_hash&type=email
    if (tokenHash && type === 'email') {
      supabase.auth
        .verifyOtp({ token_hash: tokenHash, type: 'email' })
        .then(({ error }) => {
          if (error) {
            setMessage(error.message || '驗證失敗，請重新申請登入信。');
            return;
          }
          setMessage('登入成功');
          router.replace('/');
        })
        .catch(() => {
          setMessage('發生錯誤，請再試一次。');
        });
      return;
    }

    setMessage('無效的連結，請重新申請登入信。');
  }, [searchParams, router]);

  return (
    <div className="mx-auto w-full max-w-md pt-8 text-center">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">{message}</p>
      {message.includes('成功') && (
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-500">正在導向首頁…</p>
      )}
    </div>
  );
}

export default function AuthConfirmPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md pt-8 text-center text-sm text-zinc-500">正在確認登入…</div>}>
      <AuthConfirmContent />
    </Suspense>
  );
}
