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

const HERO_EMAIL = 'hey@sa.vvee.it';

export default function HomePage() {
  const { isLoading } = useAuth();
  const { t } = useTranslations();

  const copyEmail = useCallback(() => {
    navigator.clipboard.writeText(HERO_EMAIL).then(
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
    <div className="w-full space-y-4 py-4 sm:py-6">
      <section className="min-w-0 space-y-2 text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
        <p>{t('home.hero.step')}</p>
        <p className="flex min-w-0 items-center gap-2">
          <span className="min-w-0 break-words">
            {t('home.hero.sendToEmail', { email: HERO_EMAIL })}
          </span>
          <button
            type="button"
            onClick={copyEmail}
            className="shrink-0 cursor-pointer rounded p-1 text-zinc-500 transition-colors hover:bg-zinc-200 hover:text-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            aria-label={t('home.hero.copyLabel')}
          >
            <CopyIcon />
          </button>
        </p>
        <p>{t('home.hero.content')}</p>
        <p>{t('home.hero.saved')}</p>
        <p>{t('home.hero.organize')}</p>
        <p>{t('home.hero.space')}</p>
      </section>
    </div>
  );
}
