'use client';

import type { User } from '@supabase/supabase-js';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { getSupabase } from '@/utils/supabase/client';

type AuthState = {
  user: User | null;
  isLoading: boolean;
  sendOtpCode: (email: string) => Promise<{ error: Error | null }>;
  verifyOtp: (
    email: string,
    token: string,
  ) => Promise<{ error: Error | null }>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

function isInvalidRefreshTokenError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const msg =
    'message' in err ? String((err as { message: unknown }).message) : '';
  return /refresh token not found|invalid refresh token/i.test(msg);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = useMemo(() => getSupabase(), []);

  useEffect(() => {
    async function initSession() {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();
        if (error && isInvalidRefreshTokenError(error)) {
          await supabase.auth.signOut();
          setUser(null);
        } else if (!error) {
          setUser(session?.user ?? null);
        } else {
          setUser(null);
        }
      } catch (e) {
        if (isInvalidRefreshTokenError(e)) {
          await supabase.auth.signOut();
        }
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }
    initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  /** 寄送 6 位數驗證碼到信箱（需在 Supabase 後台將 Magic Link 信改為顯示 {{ .Token }}） */
  const sendOtpCode = useCallback(
    async (email: string) => {
      const trimmed = email.trim();
      if (!trimmed) return { error: new Error('請輸入 Email') };

      try {
        const { error } = await supabase.auth.signInWithOtp({
          email: trimmed,
          options: { shouldCreateUser: true },
        });
        return { error: error ?? null };
      } catch (e) {
        return { error: e instanceof Error ? e : new Error(String(e)) };
      }
    },
    [supabase],
  );

  /** 用信箱收到的 6 位數驗證碼換取 session */
  const verifyOtp = useCallback(
    async (email: string, token: string) => {
      const trimmedEmail = email.trim();
      const trimmedToken = token.trim().replace(/\s/g, '');
      if (!trimmedEmail) return { error: new Error('請輸入 Email') };
      if (!trimmedToken) return { error: new Error('請輸入驗證碼') };

      try {
        const { error } = await supabase.auth.verifyOtp({
          email: trimmedEmail,
          token: trimmedToken,
          type: 'email',
        });
        return { error: error ?? null };
      } catch (e) {
        return { error: e instanceof Error ? e : new Error(String(e)) };
      }
    },
    [supabase],
  );

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
  }, [supabase]);

  const value = useMemo<AuthState>(
    () => ({
      user,
      isLoading,
      sendOtpCode,
      verifyOtp,
      logout,
    }),
    [user, isLoading, sendOtpCode, verifyOtp, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
