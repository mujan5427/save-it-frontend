'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

/**
 * 當 Supabase 導回 ?error=... 時，導向登入頁並清除 URL，避免觸發 CORS 或異常請求。
 */
export function AuthUrlErrorHandler() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const error = searchParams.get('error');
    const errorCode = searchParams.get('error_code');
    if (!error && !errorCode) return;

    const params = new URLSearchParams();
    if (searchParams.get('error_description'))
      params.set('message', searchParams.get('error_description')!);
    const qs = params.toString();
    router.replace(qs ? `/login?${qs}` : '/login');
  }, [pathname, searchParams, router]);

  return null;
}
