'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { matchLocale } from '../../[lang]/dictionaries';

function AuthConfirmRedirectContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  useEffect(() => {
    const locale = matchLocale(navigator.language);
    const qs = searchParams.toString();
    router.replace(
      qs ? `/${locale}/auth/confirm?${qs}` : `/${locale}/auth/confirm`,
    );
  }, [router, searchParams]);
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>
    </div>
  );
}

/** Redirect legacy /auth/confirm to /[locale]/auth/confirm (preserves query string). */
export default function AuthConfirmRedirectPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>
        </div>
      }
    >
      <AuthConfirmRedirectContent />
    </Suspense>
  );
}
