'use client';

import { createContext, useCallback, useContext, useMemo } from 'react';
import type { Dictionary } from './dictionaries';
import type { Locale } from './dictionaries';

type Dict = Dictionary;

const I18nContext = createContext<{
  locale: Locale;
  dictionary: Dict;
  t: (key: string, params?: Record<string, string | number>) => string;
} | null>(null);

function getNested(obj: Record<string, unknown>, path: string): string | undefined {
  const parts = path.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (current == null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === 'string' ? current : undefined;
}

function interpolate(text: string, params?: Record<string, string | number>): string {
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? `{${k}}`));
}

export function I18nProvider({
  locale,
  dictionary,
  children,
}: {
  locale: Locale;
  dictionary: Dict;
  children: React.ReactNode;
}) {
  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => {
      const value = getNested(dictionary as Record<string, unknown>, key);
      return interpolate(value ?? key, params);
    },
    [dictionary]
  );

  const value = useMemo(() => ({ locale, dictionary, t }), [locale, dictionary, t]);

  return (
    <I18nContext.Provider value={value}>
      {children}
    </I18nContext.Provider>
  );
}

export function useTranslations() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useTranslations must be used within I18nProvider');
  return ctx;
}
