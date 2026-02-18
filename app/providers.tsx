"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

type AuthState = {
  user: string | null;
  login: (user: string) => void;
  logout: () => void;
};

const AUTH_STORAGE_KEY = 'saveit_user';

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(AUTH_STORAGE_KEY);
      setUser(saved && saved.trim() ? saved : null);
    } catch {
      setUser(null);
    }
  }, []);

  const login = useCallback((nextUser: string) => {
    const normalized = nextUser.trim();
    setUser(normalized || null);
    try {
      if (normalized) window.localStorage.setItem(AUTH_STORAGE_KEY, normalized);
      else window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo<AuthState>(() => ({ user, login, logout }), [user, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
