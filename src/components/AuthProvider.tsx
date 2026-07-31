"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Profile } from "@/lib/types";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export type SocialAuthProvider = "google" | "facebook";

interface AuthState {
  user: { id: string; email: string } | null;
  profile: Profile | null;
  loading: boolean;
  configured: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error?: string }>;
  signInWithSocial: (
    provider: SocialAuthProvider,
    nextPath?: string,
  ) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthState["user"]>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const configured = isSupabaseConfigured();

  useEffect(() => {
    if (!configured) {
      setLoading(false);
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const loadProfile = async (userId: string) => {
      const { data: p } = await supabase.from("profiles").select("*").eq("id", userId).single();
      if (!cancelled && p) setProfile(p as Profile);
    };

    supabase.auth.getUser().then(async ({ data }) => {
      if (cancelled) return;
      if (data.user) {
        setUser({ id: data.user.id, email: data.user.email ?? "" });
        await loadProfile(data.user.id);
      }
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (cancelled) return;
      if (session?.user) {
        setUser({ id: session.user.id, email: session.user.email ?? "" });
        await loadProfile(session.user.id);
      } else {
        setUser(null);
        setProfile(null);
      }
    });

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, [configured]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!configured) return { error: "Supabase is not configured" };
      const supabase = createClient();
      if (!supabase) return { error: "Supabase is not configured" };
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return { error: error?.message };
    },
    [configured],
  );

  const signUp = useCallback(
    async (email: string, password: string, fullName: string) => {
      if (!configured) return { error: "Supabase is not configured" };
      const supabase = createClient();
      if (!supabase) return { error: "Supabase is not configured" };
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      return { error: error?.message };
    },
    [configured],
  );

  const signInWithSocial = useCallback(
    async (provider: SocialAuthProvider, nextPath = "/dashboard") => {
      if (!configured) return { error: "Supabase is not configured" };
      const supabase = createClient();
      if (!supabase) return { error: "Supabase is not configured" };

      const callback = new URL("/auth/callback", window.location.origin);
      callback.searchParams.set("next", nextPath.startsWith("/") ? nextPath : "/dashboard");
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: callback.toString() },
      });
      return { error: error?.message };
    },
    [configured],
  );

  const signOut = useCallback(async () => {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
  }, []);

  const value = useMemo(
    () => ({ user, profile, loading, configured, signIn, signUp, signInWithSocial, signOut }),
    [user, profile, loading, configured, signIn, signUp, signInWithSocial, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
