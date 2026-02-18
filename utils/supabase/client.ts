import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;

let singleton: SupabaseClient | null = null;

/** 單一 browser client 實例。Supabase 寄出的信為 PKCE 連結時使用 flowType: 'pkce'，點連結後會導回 /auth/confirm?code=xxx。 */
export function getSupabase(): SupabaseClient {
  if (singleton) return singleton;
  singleton = createBrowserClient(supabaseUrl!, supabaseKey!, {
    auth: {
      flowType: 'pkce',
      detectSessionInUrl: true,
    },
  });
  return singleton;
}

/** @deprecated 請改用 getSupabase() */
export const createClient = () => getSupabase();
