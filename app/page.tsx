import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const cookieStore = await cookies();
  const supabase = await createClient(cookieStore);
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="space-y-4">
      {user ? (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          已使用 Supabase 取得 session：{user.email ?? user.id}
        </p>
      ) : (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          未登入。Supabase server client 已串接（cookies + middleware 刷新 session）。
        </p>
      )}
    </div>
  );
}
