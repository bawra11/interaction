"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

export function LoginForm({
  nextPath = "/admin",
  onSuccess,
  onSwitchRegister,
}: {
  nextPath?: string;
  onSuccess?: () => void;
  onSwitchRegister?: () => void;
}) {
  const { signIn, demoSignIn, demoMode } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("admin@ivaf.in");
  const [password, setPassword] = useState("password");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signIn(email, password);
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    onSuccess?.();
    router.push(nextPath);
  }

  return (
    <div className="space-y-5">
      {demoMode && (
        <p className="text-xs text-zinc-500">
          Demo: use admin@ivaf.in, member@ivaf.in, or certified@ivaf.in (any password).
        </p>
      )}
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
            className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Password</label>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            required
            className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
          />
        </div>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-white text-black text-sm font-bold uppercase tracking-widest rounded-md disabled:opacity-50"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      {demoMode && (
        <div className="flex flex-wrap gap-2">
          {(["admin", "member", "certified"] as const).map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => {
                demoSignIn(role);
                onSuccess?.();
                router.push(nextPath);
              }}
              className="text-xs uppercase tracking-widest border border-zinc-800 px-3 py-2 rounded-md text-zinc-400 hover:text-white"
            >
              Demo {role}
            </button>
          ))}
        </div>
      )}

      {onSwitchRegister && (
        <p className="text-sm text-zinc-500 text-center">
          No account?{" "}
          <button type="button" onClick={onSwitchRegister} className="text-white underline">
            Register
          </button>
        </p>
      )}
    </div>
  );
}

export function RegisterForm({
  onSuccess,
  onSwitchLogin,
}: {
  onSuccess?: () => void;
  onSwitchLogin?: () => void;
}) {
  const { signUp, demoMode } = useAuth();
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await signUp(email, password, fullName);
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    onSuccess?.();
    router.push("/admin");
  }

  return (
    <div className="space-y-5">
      {demoMode && (
        <p className="text-xs text-zinc-500">Demo registration stores your session locally until Supabase is configured.</p>
      )}
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Full name</label>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
            className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Password</label>
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            required
            minLength={6}
            className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
          />
        </div>
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-white text-black text-sm font-bold uppercase tracking-widest rounded-md disabled:opacity-50"
        >
          {loading ? "Creating…" : "Create account"}
        </button>
      </form>
      {onSwitchLogin && (
        <p className="text-sm text-zinc-500 text-center">
          Already a member?{" "}
          <button type="button" onClick={onSwitchLogin} className="text-white underline">
            Sign in
          </button>
        </p>
      )}
    </div>
  );
}
