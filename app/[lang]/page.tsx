'use client';

import { useAuth } from '../providers';
import { useTranslations } from './I18nProvider';

export default function HomePage() {
  const { user, isLoading } = useAuth();
  const { t } = useTranslations();

  if (isLoading) {
    return (
      <div className="w-full space-y-4 py-4 sm:py-6">
        <p className="text-sm text-zinc-500 dark:text-zinc-400">{t('home.loading')}</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4 py-4 sm:py-6">
      {user ? (
        <p className="min-w-0 break-words text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
          {t('home.signedIn', { email: user.email ?? user.id ?? '' })}
        </p>
      ) : (
        <p className="text-sm text-zinc-600 dark:text-zinc-400 sm:text-base">
          {t('home.notSignedIn')}
        </p>
      )}
    </div>
  );
}
