"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

function PasswordField({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">{label}</label>
      <div className="relative">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          type={visible ? "text" : "password"}
          required
          minLength={6}
          autoComplete="new-password"
          className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 pr-12 text-sm"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-white"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

export default function ClaimAccountPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) {
      setError("Supabase is not configured");
      setReady(true);
      return;
    }
    supabase.auth.getUser().then(({ data, error: userError }) => {
      if (userError || !data.user) {
        setError("This claim link is invalid or has expired. Contact IVAF for a new invite.");
        setReady(true);
        return;
      }
      setEmail(data.user.email ?? "");
      setReady(true);
    });
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      setError("Supabase is not configured");
      return;
    }
    setLoading(true);
    setError(null);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    router.push("/dashboard");
  }

  if (!ready) {
    return <div className="pt-32 text-center text-zinc-500">Loading…</div>;
  }

  return (
    <div className="max-w-md mx-auto pt-32 px-4">
      <h1 className="text-3xl font-bold uppercase mb-2">Claim your profile</h1>
      <p className="text-sm text-zinc-500 mb-8">
        {email
          ? `Set a password for ${email} to access your IVAF member account.`
          : "Set a password to access your IVAF member account."}
      </p>

      {error && !email ? (
        <p className="text-sm text-red-400">{error}</p>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <PasswordField value={password} onChange={setPassword} label="New password" />
          <PasswordField value={confirm} onChange={setConfirm} label="Confirm password" />
          {error ? <p className="text-sm text-red-400">{error}</p> : null}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-white text-black text-sm font-bold uppercase tracking-widest rounded-md disabled:opacity-50"
          >
            {loading ? "Saving…" : "Set password & continue"}
          </button>
        </form>
      )}
    </div>
  );
}
