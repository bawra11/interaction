"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import {
  type SocialAuthProvider,
  useAuth,
} from "@/components/AuthProvider";
import { PendingButton } from "@/components/PendingButton";

const SOCIAL_PROVIDERS: { id: SocialAuthProvider; label: string }[] = [
  { id: "google", label: "Google" },
  { id: "facebook", label: "Facebook" },
];

function SocialAuthButtons({ nextPath }: { nextPath: string }) {
  const { signInWithSocial, configured } = useAuth();
  const [loading, setLoading] = useState<SocialAuthProvider | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function continueWith(provider: SocialAuthProvider) {
    setLoading(provider);
    setError(null);
    const result = await signInWithSocial(provider, nextPath);
    if (result.error) {
      setError(result.error);
      setLoading(null);
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {SOCIAL_PROVIDERS.map((provider) => (
          <PendingButton
            key={provider.id}
            type="button"
            pending={loading === provider.id}
            pendingLabel="Opening…"
            onClick={() => void continueWith(provider.id)}
            disabled={!configured || (loading !== null && loading !== provider.id)}
            className="min-h-11 rounded-md border border-zinc-700 px-3 text-sm font-medium hover:border-zinc-500 hover:bg-zinc-900"
          >
            {provider.label}
          </PendingButton>
        ))}
      </div>
      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      <div className="flex items-center gap-3 text-[11px] uppercase tracking-widest text-zinc-600">
        <span className="h-px flex-1 bg-zinc-800" />
        or use email
        <span className="h-px flex-1 bg-zinc-800" />
      </div>
    </div>
  );
}

function PasswordField({
  value,
  onChange,
  minLength,
  autoComplete = "current-password",
}: {
  value: string;
  onChange: (value: string) => void;
  minLength?: number;
  autoComplete?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Password</label>
      <div className="relative">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          type={visible ? "text" : "password"}
          required
          minLength={minLength}
          autoComplete={autoComplete}
          className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 pr-12 text-sm"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-white"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

export function LoginForm({
  nextPath = "/dashboard",
  initialError,
  onSuccess,
  onSwitchRegister,
  navigateOnSuccess = true,
}: {
  nextPath?: string;
  initialError?: string;
  onSuccess?: () => void;
  onSwitchRegister?: () => void;
  navigateOnSuccess?: boolean;
}) {
  const { signIn, configured } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!configured) {
      setError("Supabase is not configured");
      return;
    }
    setLoading(true);
    setError(null);
    const res = await signIn(email, password);
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    onSuccess?.();
    if (navigateOnSuccess) router.push(nextPath);
  }

  return (
    <div className="space-y-5">
      {!configured && (
        <p className="text-xs text-amber-500/90">
          Supabase is not configured. Add project keys to <code>.env.local</code>.
        </p>
      )}
      <SocialAuthButtons nextPath={nextPath} />
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Email</label>
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
            autoComplete="email"
            className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
          />
        </div>
        <PasswordField value={password} onChange={setPassword} />
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <PendingButton
          type="submit"
          pending={loading}
          pendingLabel="Signing in…"
          disabled={!configured}
          className="w-full py-3 bg-white text-black text-sm font-bold uppercase tracking-widest rounded-md"
        >
          Sign in
        </PendingButton>
      </form>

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
  const { signUp, configured } = useAuth();
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!configured) {
      setError("Supabase is not configured");
      return;
    }
    setLoading(true);
    setError(null);
    const res = await signUp(email, password, fullName);
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    onSuccess?.();
    router.push("/dashboard");
  }

  return (
    <div className="space-y-5">
      {!configured && (
        <p className="text-xs text-amber-500/90">
          Supabase is not configured. Add project keys to <code>.env.local</code>.
        </p>
      )}
      <SocialAuthButtons nextPath="/dashboard" />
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
            autoComplete="email"
            className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
          />
        </div>
        <PasswordField value={password} onChange={setPassword} minLength={6} autoComplete="new-password" />
        {error && <p className="text-red-400 text-sm">{error}</p>}
        <PendingButton
          type="submit"
          pending={loading}
          pendingLabel="Creating account…"
          disabled={!configured}
          className="w-full py-3 bg-white text-black text-sm font-bold uppercase tracking-widest rounded-md"
        >
          Create account
        </PendingButton>
      </form>

      {onSwitchLogin && (
        <p className="text-sm text-zinc-500 text-center">
          Already have an account?{" "}
          <button type="button" onClick={onSwitchLogin} className="text-white underline">
            Sign in
          </button>
        </p>
      )}
    </div>
  );
}
