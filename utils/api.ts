import { getSupabase } from '@/utils/supabase/client';

const BUILD_PLACEHOLDER = 'https://build.invalid';

/** 是否在瀏覽器且為 localhost（開發環境），可用 Next 代理避開 CORS。 */
function isDevWithProxy(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1';
}

/** API 基底網址；build 時若未設定則回傳占位，避免 prerender 失敗。 */
export function getApiBase(): string {
  const base = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (base !== undefined && base !== '' && base !== BUILD_PLACEHOLDER) {
    if (typeof window !== 'undefined' && isDevWithProxy()) return ''; // 走同源代理
    return base.replace(/\/$/, '');
  }
  if (typeof window === 'undefined') return BUILD_PLACEHOLDER;
  return '';
}

export function apiUrl(path: string): string {
  const base = getApiBase();
  const p = path.startsWith('/') ? path : `/${path}`;
  // 僅在 localhost 使用 Next 代理；正式環境為 static export，無 proxy，必須用 NEXT_PUBLIC_API_URL
  if (base === '' && typeof window !== 'undefined' && isDevWithProxy())
    return `/api/proxy${p}`;
  return `${base}${p}`;
}

/** 取得目前 Supabase session 的 access_token，供後端 API Bearer 驗證。SSR/build 或未登入時回傳 null。 */
export async function getAccessToken(): Promise<string | null> {
  try {
    const supabase = getSupabase();
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token ?? null;
  } catch {
    return null;
  }
}

/** 帶 Authorization: Bearer 的 fetch；path 為 API 路徑（如 /bookmarks），init 可含 method、headers、body 等。 */
export async function apiFetch(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  const url = apiUrl(path);
  const token = await getAccessToken();
  const headers = new Headers(init?.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return fetch(url, { ...init, headers });
}
