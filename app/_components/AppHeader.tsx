'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '../providers';
import { useTranslations } from '../[lang]/I18nProvider';
import type { Locale } from '../[lang]/dictionaries';

function firstGrapheme(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return '';
  return Array.from(trimmed)[0] ?? '';
}

function displayEmail(user: { email?: string | null } | null) {
  if (!user) return null;
  return user.email ?? null;
}

const LOCALES: { value: Locale; labelKey: 'localeZhTw' | 'localeEnUs' }[] = [
  { value: 'zh-tw', labelKey: 'localeZhTw' },
  { value: 'en-us', labelKey: 'localeEnUs' },
];

export function AppHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const { locale, t } = useTranslations();
  const { user, isLoading, logout } = useAuth();
  const email = displayEmail(user);
  const [localeMenuOpen, setLocaleMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setLocaleMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentLocaleLabel =
    locale === 'zh-tw' ? t('header.localeZhTw') : t('header.localeEnUs');

  const switchLocale = (newLocale: Locale) => {
    setLocaleMenuOpen(false);
    if (newLocale === locale) return;
    const pathWithoutLang = pathname.replace(/^\/[^/]+/, '') || '/';
    router.replace(`/${newLocale}${pathWithoutLang}`);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-200/60 bg-white/80 backdrop-blur dark:border-white/10 dark:bg-black/60">
      <div className="mx-auto flex w-full max-w-6xl flex-col px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center justify-between gap-4">
          <Link
            href={`/${locale}`}
            className="inline-flex shrink-0 items-center rounded-md p-1 text-zinc-950 hover:bg-zinc-100 dark:text-zinc-50 dark:hover:bg-white/10"
            aria-label={t('header.appName')}
          >
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-900 text-xs font-bold text-white dark:bg-white dark:text-black">
              SI
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setLocaleMenuOpen((v) => !v)}
                className="rounded-md px-2 py-1.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-50"
                aria-label={t('header.localeLabel')}
                aria-expanded={localeMenuOpen}
              >
                {currentLocaleLabel}
              </button>
              {localeMenuOpen ? (
                <div className="absolute right-0 top-full z-50 mt-1 min-w-[120px] rounded-lg border border-zinc-200 bg-white py-1 shadow-lg dark:border-white/10 dark:bg-zinc-900">
                  {LOCALES.map(({ value, labelKey }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => switchLocale(value)}
                      className={`w-full px-3 py-2 text-left text-sm hover:bg-zinc-100 dark:hover:bg-white/10 ${locale === value ? 'font-medium text-zinc-900 dark:text-zinc-100' : 'text-zinc-600 dark:text-zinc-400'}`}
                    >
                      {t(`header.${labelKey}`)}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            {isLoading ? (
              <span className="text-sm text-zinc-500 dark:text-zinc-400">
                {t('common.loading')}
              </span>
            ) : !email ? (
              <button
                type="button"
                onClick={() => router.push(`/${locale}/login`)}
                className="inline-flex items-center justify-center rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-900 shadow-sm hover:bg-zinc-50 active:bg-zinc-100 dark:border-white/10 dark:bg-white/5 dark:text-zinc-50 dark:hover:bg-white/10"
              >
                {t('header.notSignedIn')}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <div
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-zinc-900 text-sm font-semibold text-white dark:bg-white dark:text-black"
                  aria-label={t('header.signedInLabel', { email })}
                  title={email}
                >
                  {firstGrapheme(email).toUpperCase()}
                </div>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
                >
                  {t('header.logout')}
                </button>
              </div>
            )}
          </div>
        </div>

        {email ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-zinc-200/60 py-2 dark:border-white/10 sm:gap-x-4">
            <Link
              href={`/${locale}/bookmarks`}
              className="shrink-0 rounded-md px-2 py-1.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-50"
            >
              {t('header.bookmarks')}
            </Link>
            <Link
              href={`/${locale}/bookmarks/categories`}
              className="shrink-0 rounded-md px-2 py-1.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-50"
            >
              {t('header.categories')}
            </Link>
            <Link
              href={`/${locale}/notes`}
              className="shrink-0 rounded-md px-2 py-1.5 text-sm font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-zinc-50"
            >
              {t('header.notesLink')}
            </Link>
          </div>
        ) : null}
      </div>
    </header>
  );
}
