import { createServerClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

/** Request 時才讀 env 並建立 client，不在 build 階段初始化。無 env 時回傳 stub。 */
export async function getSupabase(cookieStore?: Awaited<ReturnType<typeof cookies>>): Promise<SupabaseClient> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY;
  if (!url || !key) {
    return {
      auth: {
        getUser: async () => ({ data: { user: null }, error: null }),
        getSession: async () => ({ data: { session: null }, error: null }),
      },
    } as unknown as SupabaseClient;
  }
  const store = cookieStore ?? (await cookies());
  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return store.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options?: Record<string, unknown> }[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            store.set(name, value, options),
          );
        } catch {
          // Called from Server Component; middleware will refresh sessions.
        }
      },
    },
  });
}

/** @deprecated 請改用 getSupabase() */
export async function createClient(cookieStore?: Awaited<ReturnType<typeof cookies>>) {
  return getSupabase(cookieStore);
}
