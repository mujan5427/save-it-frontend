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
  sendMagicLink: (email: string) => Promise<{ error: Error | null }>;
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

  const sendMagicLink = useCallback(
    async (email: string) => {
      const trimmed = email.trim();
      if (!trimmed) return { error: new Error('請輸入 Email') };

      try {
        const origin =
          typeof window !== 'undefined' ? window.location.origin : '';
        const { error } = await supabase.auth.signInWithOtp({
          email: trimmed,
          options: {
            emailRedirectTo: `${origin}/auth/confirm`,
          },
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
    () => ({ user, isLoading, sendMagicLink, logout }),
    [user, isLoading, sendMagicLink, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
