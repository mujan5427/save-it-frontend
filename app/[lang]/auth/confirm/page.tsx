'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { getSupabase } from '@/utils/supabase/client';
import { useTranslations } from '../../I18nProvider';

function AuthConfirmContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, t } = useTranslations();
  const [message, setMessage] = useState<string>(t('authConfirm.confirming'));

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
          (errorParam ? decodeURIComponent(errorParam) : t('authConfirm.loginFailed')),
      );
      return;
    }

    const supabase = getSupabase();

    if (code) {
      supabase.auth
        .exchangeCodeForSession(code)
        .then(({ error }) => {
          if (error) {
            const isPkceVerifierMissing = /code verifier|pkce/i.test(error.message);
            setMessage(
              isPkceVerifierMissing
                ? t('authConfirm.sameBrowser')
                : error.message || t('authConfirm.verifyFailed'),
            );
            return;
          }
          setMessage(t('authConfirm.success'));
          router.replace(`/${locale}`);
        })
        .catch(() => {
          setMessage(t('authConfirm.errorRetry'));
        });
      return;
    }

    if (tokenHash && type === 'email') {
      supabase.auth
        .verifyOtp({ token_hash: tokenHash, type: 'email' })
        .then(({ error }) => {
          if (error) {
            setMessage(error.message || t('authConfirm.verifyFailed'));
            return;
          }
          setMessage(t('authConfirm.success'));
          router.replace(`/${locale}`);
        })
        .catch(() => {
          setMessage(t('authConfirm.errorRetry'));
        });
      return;
    }

    setMessage(t('authConfirm.invalidLink'));
  }, [searchParams, router, locale, t]);

  return (
    <div className="mx-auto w-full max-w-md pt-8 text-center">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">{message}</p>
      {message === t('authConfirm.success') && (
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-500">{t('authConfirm.redirecting')}</p>
      )}
    </div>
  );
}

export default function AuthConfirmPage() {
  const { t } = useTranslations();
  return (
    <Suspense fallback={<div className="mx-auto max-w-md pt-8 text-center text-sm text-zinc-500">{t('authConfirm.confirming')}</div>}>
      <AuthConfirmContent />
    </Suspense>
  );
}
