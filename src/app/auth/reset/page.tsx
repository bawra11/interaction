"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { PendingButton } from "@/components/PendingButton";
import { createClient } from "@/lib/supabase/client";
import { Eye, EyeOff } from "lucide-react";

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

export default function ResetPasswordPage() {
  const router = useRouter();
  const { updatePassword, configured } = useAuth();
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!configured) {
      setError("Supabase is not configured");
      setReady(true);
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      setError("Supabase is not configured");
      setReady(true);
      return;
    }
    supabase.auth.getUser().then(({ data, error: userError }) => {
      if (userError || !data.user) {
        setError("This reset link is invalid or has expired. Request a new one from Sign in.");
        setReady(true);
        return;
      }
      setEmail(data.user.email ?? "");
      setReady(true);
    });
  }, [configured]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    setError(null);
    const res = await updatePassword(password);
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    router.push("/dashboard");
  }

  if (!ready) {
    return <div className="pt-32 text-center text-zinc-500">Loading…</div>;
  }

  return (
    <div className="max-w-md mx-auto pt-32 px-4 pb-20">
      <h1 className="text-3xl font-bold uppercase mb-2">Set a new password</h1>
      <p className="text-sm text-zinc-500 mb-8">
        {email
          ? `Choose a new password for ${email}.`
          : "Choose a new password for your IVAF account."}
      </p>

      {error && !email ? (
        <div className="space-y-4">
          <p className="text-sm text-red-400">{error}</p>
          <button
            type="button"
            onClick={() => router.push("/login")}
            className="text-sm text-white underline"
          >
            Back to sign in
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <PasswordField value={password} onChange={setPassword} label="New password" />
          <PasswordField value={confirm} onChange={setConfirm} label="Confirm password" />
          {error ? <p className="text-sm text-red-400">{error}</p> : null}
          <PendingButton
            type="submit"
            pending={loading}
            pendingLabel="Saving…"
            className="w-full py-3 bg-white text-black text-sm font-bold uppercase tracking-widest rounded-md"
          >
            Update password
          </PendingButton>
        </form>
      )}
    </div>
  );
}
