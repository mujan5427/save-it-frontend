import type zhTw from './dictionaries/zh-tw.json';

export type Locale = 'zh-tw' | 'en-us';

export const locales: Locale[] = ['zh-tw', 'en-us'];
export const defaultLocale: Locale = 'zh-tw';

export type Dictionary = typeof zhTw;

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  'zh-tw': () => import('./dictionaries/zh-tw.json').then((m) => m.default),
  'en-us': () => import('./dictionaries/en-us.json').then((m) => m.default),
};

export function hasLocale(locale: string): locale is Locale {
  return locale === 'zh-tw' || locale === 'en-us';
}

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  return dictionaries[locale]();
}

/** Match browser language to supported locale (lowercase). */
export function matchLocale(browserLang: string): Locale {
  const lower = browserLang.split('-')[0].toLowerCase();
  const full = browserLang.toLowerCase().replace('_', '-');
  if (full === 'zh-tw' || full === 'zh-hant' || lower === 'zh') return 'zh-tw';
  if (full === 'en-us' || full === 'en' || lower === 'en') return 'en-us';
  return defaultLocale;
}
