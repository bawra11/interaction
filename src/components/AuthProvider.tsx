"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Profile, UserRole } from "@/lib/types";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { DEMO_ADMIN } from "@/lib/data/seed";

interface AuthState {
  user: { id: string; email: string } | null;
  profile: Profile | null;
  loading: boolean;
  demoMode: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  demoSignIn: (role?: UserRole) => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthState["user"]>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const demoMode = !isSupabaseConfigured();

  useEffect(() => {
    if (demoMode) {
      try {
        const raw = localStorage.getItem("ivaf_demo_auth");
        if (raw) {
          const parsed = JSON.parse(raw) as Profile;
          setUser({ id: parsed.id, email: parsed.email });
          setProfile(parsed);
        }
      } catch {
        // ignore
      }
      setLoading(false);
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        setUser({ id: data.user.id, email: data.user.email ?? "" });
        const { data: p } = await supabase.from("profiles").select("*").eq("id", data.user.id).single();
        if (p) setProfile(p as Profile);
      }
      setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        setUser({ id: session.user.id, email: session.user.email ?? "" });
        const { data: p } = await supabase.from("profiles").select("*").eq("id", session.user.id).single();
        if (p) setProfile(p as Profile);
      } else {
        setUser(null);
        setProfile(null);
      }
    });

    return () => sub.subscription.unsubscribe();
  }, [demoMode]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (demoMode) {
      const role: UserRole = email.startsWith("admin") ? "admin" : email.startsWith("certified") ? "certified" : "member";
      const p: Profile = {
        id: `demo-${role}`,
        email,
        full_name: role === "admin" ? "IVAF Admin" : email.split("@")[0],
        role,
        created_at: new Date().toISOString(),
      };
      localStorage.setItem("ivaf_demo_auth", JSON.stringify(p));
      setUser({ id: p.id, email: p.email });
      setProfile(p);
      return {};
    }
    const supabase = createClient();
    if (!supabase) return { error: "Supabase not configured" };
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message };
  }, [demoMode]);

  const signUp = useCallback(async (email: string, password: string, fullName: string) => {
    if (demoMode) {
      const p: Profile = {
        id: `demo-member-${Date.now()}`,
        email,
        full_name: fullName,
        role: "member",
        created_at: new Date().toISOString(),
      };
      localStorage.setItem("ivaf_demo_auth", JSON.stringify(p));
      setUser({ id: p.id, email });
      setProfile(p);
      return {};
    }
    const supabase = createClient();
    if (!supabase) return { error: "Supabase not configured" };
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, role: "member" } },
    });
    return { error: error?.message };
  }, [demoMode]);

  const signOut = useCallback(async () => {
    if (demoMode) {
      localStorage.removeItem("ivaf_demo_auth");
      setUser(null);
      setProfile(null);
      return;
    }
    const supabase = createClient();
    await supabase?.auth.signOut();
    setUser(null);
    setProfile(null);
  }, [demoMode]);

  const demoSignIn = useCallback((role: UserRole = "admin") => {
    const p: Profile = {
      ...DEMO_ADMIN,
      id: `demo-${role}`,
      email: `${role}@ivaf.in`,
      full_name: role === "admin" ? "IVAF Admin" : role === "certified" ? "Certified Member" : "IVAF Member",
      role,
    };
    localStorage.setItem("ivaf_demo_auth", JSON.stringify(p));
    setUser({ id: p.id, email: p.email });
    setProfile(p);
  }, []);

  const value = useMemo(
    () => ({ user, profile, loading, demoMode, signIn, signUp, signOut, demoSignIn }),
    [user, profile, loading, demoMode, signIn, signUp, signOut, demoSignIn]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
