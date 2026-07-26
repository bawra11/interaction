"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { PageHero } from "@/components/PageHero";

export default function RegisterPage() {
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
    router.push("/admin");
  }

  return (
    <>
      <PageHero
        eyebrow="Join IVAF"
        title="Create your member account"
        description={demoMode ? "Demo registration stores your session locally until Supabase is configured." : "Create an account to apply for distinctions and register for programs."}
      />
      <section className="py-16 bg-black">
        <div className="container mx-auto px-6 max-w-md">
          <form onSubmit={onSubmit} className="space-y-4 border border-zinc-900 rounded-2xl p-8">
            <div>
              <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Full name</label>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} required className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Email</label>
              <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm" />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Password</label>
              <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required minLength={6} className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm" />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button type="submit" disabled={loading} className="w-full py-3 bg-white text-black text-sm font-bold uppercase tracking-widest rounded-md disabled:opacity-50">
              {loading ? "Creating…" : "Create account"}
            </button>
          </form>
          <p className="text-center text-sm text-zinc-500 mt-6">
            Already a member? <Link href="/login" className="text-white underline">Sign in</Link>
          </p>
        </div>
      </section>
    </>
  );
}
