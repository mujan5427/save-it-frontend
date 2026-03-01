'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { matchLocale } from '../[lang]/dictionaries';

/** Redirect legacy /bookmarks to /[locale]/bookmarks. */
export default function BookmarksRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    const locale = matchLocale(navigator.language);
    router.replace(`/${locale}/bookmarks`);
  }, [router]);
  return (
    <div className="flex min-h-[40vh] items-center justify-center">
      <p className="text-sm text-zinc-500 dark:text-zinc-400">Loading…</p>
    </div>
  );
}
