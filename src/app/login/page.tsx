"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { PageHero } from "@/components/PageHero";

function LoginForm() {
  const { signIn, demoSignIn, demoMode } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/admin";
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
    router.push(next);
  }

  return (
    <>
      <PageHero eyebrow="Account" title="Sign in" description={demoMode ? "Demo mode: use admin@ivaf.in, member@ivaf.in, or certified@ivaf.in (any password)." : "Sign in with your IVAF account."} />
      <section className="py-16 bg-black">
        <div className="container mx-auto px-6 max-w-md">
          <form onSubmit={onSubmit} className="space-y-4 border border-zinc-900 rounded-2xl p-8">
            <div>
              <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Password</label>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm" />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button type="submit" disabled={loading} className="w-full py-3 bg-white text-black text-sm font-bold uppercase tracking-widest rounded-md disabled:opacity-50">
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
          {demoMode && (
            <div className="mt-6 flex flex-wrap gap-2 justify-center">
              {(["admin", "member", "certified"] as const).map((role) => (
                <button
                  key={role}
                  onClick={() => {
                    demoSignIn(role);
                    router.push(next);
                  }}
                  className="text-xs uppercase tracking-widest border border-zinc-800 px-3 py-2 rounded-md text-zinc-400 hover:text-white"
                >
                  Demo {role}
                </button>
              ))}
            </div>
          )}
          <p className="text-center text-sm text-zinc-500 mt-6">
            No account? <Link href="/register" className="text-white underline">Register</Link>
          </p>
        </div>
      </section>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="pt-32 text-center text-zinc-500">Loading…</div>}>
      <LoginForm />
    </Suspense>
  );
}
