'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { matchLocale } from '../../[lang]/dictionaries';

function CategoriesRedirectContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  useEffect(() => {
    const locale = matchLocale(navigator.language);
    const qs = searchParams.toString();
    router.replace(
      qs ? `/${locale}/bookmarks/categories?${qs}` : `/${locale}/bookmarks/categories`,
    );
  }, [router, searchParams]);
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>
    </div>
  );
}

/** Redirect legacy /bookmarks/categories to /[locale]/bookmarks/categories. */
export default function CategoriesRedirectPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>
        </div>
      }
    >
      <CategoriesRedirectContent />
    </Suspense>
  );
}
