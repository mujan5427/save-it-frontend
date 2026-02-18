import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

let singleton: SupabaseClient | null = null;

/** Request/執行時才讀 env 並建立 client，不在 build 階段初始化。單一 browser 實例。 */
export function getSupabase(): SupabaseClient {
  if (singleton) return singleton;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;
  if (!url || !key) throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY');
  singleton = createBrowserClient(url, key, {
    auth: {
      flowType: 'pkce',
      detectSessionInUrl: true,
    },
  });
  return singleton;
}

/** @deprecated 請改用 getSupabase() */
export const createClient = () => getSupabase();
