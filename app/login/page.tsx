'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { matchLocale } from '../[lang]/dictionaries';

function LoginRedirectContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  useEffect(() => {
    const locale = matchLocale(navigator.language);
    const qs = searchParams.toString();
    router.replace(qs ? `/${locale}/login?${qs}` : `/${locale}/login`);
  }, [router, searchParams]);
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>
    </div>
  );
}

/** Redirect legacy /login to /[locale]/login. */
export default function LoginRedirectPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>
        </div>
      }
    >
      <LoginRedirectContent />
    </Suspense>
  );
}
