"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Profile } from "@/lib/types";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export type SocialAuthProvider = "google" | "facebook";

interface AuthState {
  user: { id: string; email: string } | null;
  profile: Profile | null;
  /** True when a community_members row is linked to this auth user. */
  hasLinkedMember: boolean;
  loading: boolean;
  configured: boolean;
  signIn: (identifier: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error?: string }>;
  signInWithSocial: (
    provider: SocialAuthProvider,
    nextPath?: string,
  ) => Promise<{ error?: string }>;
  requestPasswordReset: (identifier: string) => Promise<{ error?: string }>;
  updatePassword: (password: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  /** Refresh linked-member flag (e.g. after claiming a username). */
  refreshLinkedMember: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthState["user"]>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [hasLinkedMember, setHasLinkedMember] = useState(false);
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

    const loadLinkedMember = async (userId: string) => {
      const { data } = await supabase
        .from("community_members")
        .select("id")
        .eq("user_id", userId)
        .maybeSingle();
      const row = data as { id: string } | null;
      if (!cancelled) setHasLinkedMember(Boolean(row?.id));
    };

    const loadProfile = async (userId: string) => {
      const { data: p } = await supabase.from("profiles").select("*").eq("id", userId).single();
      if (!cancelled && p) setProfile(p as Profile);
      await loadLinkedMember(userId);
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
        setHasLinkedMember(false);
      }
    });

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, [configured]);

  const refreshLinkedMember = useCallback(async () => {
    if (!configured || !user) {
      setHasLinkedMember(false);
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    const { data } = await supabase
      .from("community_members")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();
    const row = data as { id: string } | null;
    setHasLinkedMember(Boolean(row?.id));
  }, [configured, user]);

  const signIn = useCallback(
    async (identifier: string, password: string) => {
      if (!configured) return { error: "Supabase is not configured" };
      const supabase = createClient();
      if (!supabase) return { error: "Supabase is not configured" };

      const resolveRes = await fetch("/api/auth/resolve-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });
      const resolveJson = (await resolveRes.json()) as { email?: string; error?: string };
      if (!resolveRes.ok || !resolveJson.email) {
        return { error: resolveJson.error || "Invalid login credentials" };
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: resolveJson.email,
        password,
      });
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
    async (provider: SocialAuthProvider, nextPath = "/") => {
      if (!configured) return { error: "Supabase is not configured" };
      const supabase = createClient();
      if (!supabase) return { error: "Supabase is not configured" };

      const callback = new URL("/auth/callback", window.location.origin);
      callback.searchParams.set("next", nextPath.startsWith("/") ? nextPath : "/");
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: callback.toString() },
      });
      return { error: error?.message };
    },
    [configured],
  );

  const requestPasswordReset = useCallback(
    async (identifier: string) => {
      if (!configured) return { error: "Supabase is not configured" };
      const supabase = createClient();
      if (!supabase) return { error: "Supabase is not configured" };

      const resolveRes = await fetch("/api/auth/resolve-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier }),
      });
      const resolveJson = (await resolveRes.json()) as { email?: string; error?: string };
      // Always succeed from the UI's perspective when identifier is missing —
      // only surface transport/config errors.
      if (resolveRes.status === 503) {
        return { error: resolveJson.error || "Service unavailable" };
      }
      if (!resolveJson.email) {
        return {};
      }

      const callback = new URL("/auth/callback", window.location.origin);
      callback.searchParams.set("next", "/auth/reset");
      const { error } = await supabase.auth.resetPasswordForEmail(resolveJson.email, {
        redirectTo: callback.toString(),
      });
      return { error: error?.message };
    },
    [configured],
  );

  const updatePassword = useCallback(
    async (password: string) => {
      if (!configured) return { error: "Supabase is not configured" };
      const supabase = createClient();
      if (!supabase) return { error: "Supabase is not configured" };
      const { error } = await supabase.auth.updateUser({ password });
      return { error: error?.message };
    },
    [configured],
  );

  const signOut = useCallback(async () => {
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setHasLinkedMember(false);
  }, []);

  const value = useMemo(
    () => ({
      user,
      profile,
      hasLinkedMember,
      loading,
      configured,
      signIn,
      signUp,
      signInWithSocial,
      requestPasswordReset,
      updatePassword,
      signOut,
      refreshLinkedMember,
    }),
    [
      user,
      profile,
      hasLinkedMember,
      loading,
      configured,
      signIn,
      signUp,
      signInWithSocial,
      requestPasswordReset,
      updatePassword,
      signOut,
      refreshLinkedMember,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
