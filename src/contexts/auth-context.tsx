"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { SessionUser } from "@/lib/auth-storage";
import {
  getSession,
  loginAccount,
  logoutAccount,
  registerAccount,
} from "@/lib/auth-storage";

type AuthContextValue = {
  user: SessionUser | null;
  hydrated: boolean;
  login: (email: string, password: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  signup: (email: string, password: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setUser(getSession());
      setHydrated(true);
    });
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const r = await loginAccount(email, password);
    if (r.ok) setUser(r.user);
    return r;
  }, []);

  const signup = useCallback(async (email: string, password: string) => {
    const r = await registerAccount(email, password);
    if (r.ok) setUser(r.user);
    return r;
  }, []);

  const logout = useCallback(() => {
    logoutAccount();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, hydrated, login, signup, logout }),
    [user, hydrated, login, signup, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
