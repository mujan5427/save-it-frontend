'use client';

import { useCallback } from 'react';
import { toast } from 'sonner';
import { useAuth } from '../providers';
import { useTranslations } from './I18nProvider';

function CopyIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className="size-6"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5"
      />
    </svg>
  );
}

function CopyIconClipboard() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className="size-6"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16.5 8.25V6a2.25 2.25 0 0 0-2.25-2.25H6A2.25 2.25 0 0 0 3.75 6v8.25A2.25 2.25 0 0 0 6 16.5h2.25m8.25-8.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-7.5A2.25 2.25 0 0 1 8.25 18v-1.5m8.25-8.25h-6a2.25 2.25 0 0 0-2.25 2.25v6"
      />
    </svg>
  );
}

const HERO_EMAIL = 'hey@sa.vvee.it';
const CONTACT_EMAIL = 'hi@vvee.it';

export default function HomePage() {
  const { isLoading } = useAuth();
  const { t } = useTranslations();

  const copyHeroEmail = useCallback(() => {
    navigator.clipboard.writeText(HERO_EMAIL).then(
      () => toast.success(t('home.hero.copied')),
      () => toast.error(t('home.hero.copyFailed')),
    );
  }, [t]);

  const copyContactEmail = useCallback(() => {
    navigator.clipboard.writeText(CONTACT_EMAIL).then(
      () => toast.success(t('home.hero.copied')),
      () => toast.error(t('home.hero.copyFailed')),
    );
  }, [t]);

  if (isLoading) {
    return (
      <div className="w-full space-y-4 py-4 sm:py-6">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          {t('home.loading')}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-14 py-4 sm:py-6">
      <section className="min-w-0 space-y-2 text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
        <p className="text-lg font-bold sm:text-xl">
          {t('home.hero.howToSaveBookmarks')}
        </p>
        <p className="flex min-w-0 items-center gap-2">
          <span className="min-w-0 break-words">
            {t('home.hero.sendToEmail', { email: HERO_EMAIL })}
          </span>
          <button
            type="button"
            onClick={copyHeroEmail}
            className="shrink-0 cursor-pointer rounded p-1 text-zinc-500 transition-colors hover:bg-zinc-200 hover:text-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            aria-label={t('home.hero.copyLabel')}
          >
            <CopyIcon />
          </button>
        </p>
      </section>
      <section className="min-w-0 space-y-2 text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
        <p className="text-lg font-bold sm:text-xl">
          {t('home.retrieve.howToRetrieveBookmarks')}
        </p>
        <p>{t('home.retrieve.signInViaEmail')}</p>
        <p>{t('home.retrieve.noteWhichEmail')}</p>
        <p>{t('home.retrieve.mustUseSameEmail')}</p>
      </section>
      <section className="fixed bottom-[100px] left-0 right-0 min-w-0 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-2 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
          <p className="min-w-0 text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
            {t('home.contact.message')}
          </p>
          <p className="flex min-w-0 items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
            <span className="min-w-0 break-words">{CONTACT_EMAIL}</span>
            <button
              type="button"
              onClick={copyContactEmail}
              className="shrink-0 cursor-pointer rounded p-1 text-zinc-500 transition-colors hover:bg-zinc-200 hover:text-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
              aria-label={t('home.contact.copyLabel')}
            >
              <CopyIconClipboard />
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}
