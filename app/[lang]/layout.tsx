import { notFound } from 'next/navigation';
import { getDictionary, hasLocale, type Locale } from './dictionaries';
import { I18nProvider } from './I18nProvider';
import { AppHeader } from '../_components/AppHeader';

export async function generateStaticParams() {
  return [{ lang: 'zh-tw' }, { lang: 'en-us' }];
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const dictionary = await getDictionary(lang as Locale);

  return (
    <I18nProvider locale={lang as Locale} dictionary={dictionary}>
      <div className="min-h-dvh bg-zinc-50 text-zinc-950 dark:bg-black dark:text-zinc-50">
        <AppHeader />
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </I18nProvider>
  );
}
