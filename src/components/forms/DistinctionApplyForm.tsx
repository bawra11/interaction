"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  isValidMemberUsername,
  normalizeMemberUsername,
  type DistinctionType,
} from "@/lib/types";
import { useAuth } from "@/components/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { PendingButton } from "@/components/PendingButton";
import { PaymentSlipUploader } from "@/components/PaymentSlipUploader";

export function DistinctionApplyForm({
  initialTypeSlug,
  onSuccess,
  onUsernameTaken,
}: {
  initialTypeSlug?: string;
  onSuccess?: () => void;
  onUsernameTaken?: (username: string) => void;
}) {
  const router = useRouter();
  const { user, profile } = useAuth();
  const promptedUsernameRef = useRef("");
  const signedOutRef = useRef(true);
  const [types, setTypes] = useState<DistinctionType[]>([]);
  const [typeSlug, setTypeSlug] = useState(initialTypeSlug ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usernameStatus, setUsernameStatus] = useState<
    "idle" | "checking" | "available" | "taken" | "invalid"
  >("idle");
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    username: "",
    phone: "",
    address: "",
    bio: "",
    payment_slip_url: "",
  });

  useEffect(() => {
    signedOutRef.current = !user;
  }, [user]);

  useEffect(() => {
    if (!profile && !user) return;
    setForm((f) => ({
      ...f,
      full_name: f.full_name || profile?.full_name || "",
      email: f.email || profile?.email || user?.email || "",
      phone: f.phone || profile?.phone || "",
    }));
  }, [profile, user]);

  useEffect(() => {
    if (!user?.id) return;
    const supabase = createClient();
    if (!supabase) return;

    let cancelled = false;
    void supabase
      .from("community_members")
      .select("full_name, bio, location, username")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        const member = data as {
          full_name: string;
          bio: string;
          location: string | null;
          username: string;
        } | null;
        if (cancelled || !member) return;
        setForm((f) => ({
          ...f,
          full_name: f.full_name || member.full_name || "",
          username: f.username || member.username || "",
          address: f.address || member.location || "",
          bio: f.bio || member.bio || "",
        }));
      });

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  useEffect(() => {
    const username = form.username;
    if (!username) {
      setUsernameStatus("idle");
      return;
    }
    if (!isValidMemberUsername(username)) {
      setUsernameStatus("invalid");
      return;
    }

    let cancelled = false;
    setUsernameStatus("checking");
    const timer = window.setTimeout(() => {
      void fetch(`/api/members/username?username=${encodeURIComponent(username)}`)
        .then((res) => res.json())
        .then((data: { available?: boolean }) => {
          if (cancelled) return;
          const available = Boolean(data.available);
          setUsernameStatus(available ? "available" : "taken");
          if (!available && signedOutRef.current && promptedUsernameRef.current !== username) {
            promptedUsernameRef.current = username;
            onUsernameTaken?.(username);
          }
        })
        .catch(() => {
          if (!cancelled) setUsernameStatus("idle");
        });
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [form.username, onUsernameTaken]);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/distinctions/types")
      .then((res) => res.json())
      .then((data: { data?: DistinctionType[]; types?: DistinctionType[] }) => {
        if (cancelled) return;
        const list = data.data ?? data.types ?? [];
        const active = list.filter((d) => d.active !== false);
        setTypes(active);
        setTypeSlug((prev) => prev || initialTypeSlug || active[0]?.slug || "");
        if (!active.length) setError("No distinction types are open right now.");
      })
      .catch(() => {
        if (!cancelled) setError("Could not load distinction types");
      });
    return () => {
      cancelled = true;
    };
  }, [initialTypeSlug]);

  const selected = useMemo(
    () => types.find((d) => d.slug === typeSlug) ?? types[0],
    [typeSlug, types],
  );
  const signedOut = !user;
  const requiresPayment = (selected?.fee_usd ?? 0) > 0;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) {
      setError("No distinction type available");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/distinctions/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          distinction_type_id: selected.id,
          payment_slip_url: requiresPayment ? form.payment_slip_url.trim() : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed");
      onSuccess?.();
      router.push(`/distinctions/success?id=${data.applicationId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (!selected) {
    return error ? (
      <p className="text-sm text-red-400">{error}</p>
    ) : (
      <p className="text-sm text-zinc-500">Loading distinction types…</p>
    );
  }

  const usernameField = (
    <div>
      <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">
        Profile username
      </label>
      <div className="flex items-center rounded-md border border-zinc-800 bg-black focus-within:border-zinc-600">
        <span className="pl-4 text-zinc-600">@</span>
        <input
          required
          minLength={3}
          maxLength={30}
          autoComplete="username"
          value={form.username}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              username: normalizeMemberUsername(e.target.value),
            }))
          }
          className="w-full bg-transparent px-1 py-3 pr-4 text-sm outline-none"
          placeholder="username"
        />
      </div>
      <p
        className={`mt-2 text-xs ${
          usernameStatus === "available"
            ? "text-emerald-400"
            : usernameStatus === "taken" || usernameStatus === "invalid"
              ? "text-red-400"
              : "text-zinc-500"
        }`}
      >
        {usernameStatus === "checking"
          ? "Checking availability…"
          : usernameStatus === "available"
            ? `Available · ivaf.in/members/${form.username}`
            : usernameStatus === "taken"
              ? signedOut
                ? "Existing profile found · sign in to continue"
                : "That username is already taken"
              : usernameStatus === "invalid"
                ? "Use 3–30 lowercase letters, numbers, or underscores"
                : "Use 3–30 lowercase letters, numbers, or underscores"}
      </p>
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {signedOut ? usernameField : null}

      <div>
        <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Distinction type</label>
        <select
          value={typeSlug}
          onChange={(e) => setTypeSlug(e.target.value)}
          className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
        >
          {types.map((d) => (
            <option key={d.id} value={d.slug}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {(
          [
            ["full_name", "Full name"],
            ["email", "Email"],
            ["phone", "Phone"],
            ["address", "Address"],
          ] as const
        ).map(([key, label]) => (
          <div key={key} className={key === "address" ? "sm:col-span-2" : ""}>
            <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">{label}</label>
            <input
              required={key !== "address"}
              type={key === "email" ? "email" : "text"}
              value={form[key]}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
            />
          </div>
        ))}
      </div>

      {!signedOut ? usernameField : null}

      <div>
        <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">About you</label>
        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
          className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
        />
      </div>

      <div className="rounded-md border border-zinc-800 bg-zinc-950/60 px-4 py-3">
        <p className="text-xs uppercase tracking-widest text-zinc-500 mb-1">Portfolio upload</p>
        <p className="text-sm text-zinc-400">
          After you submit, upload portfolio images (max 2 MB each) to your member Storage folder
          from Bills or the success page.
        </p>
      </div>

      {requiresPayment ? (
        <div>
          <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">
            Payment slip
          </label>
          <PaymentSlipUploader
            required
            value={form.payment_slip_url || undefined}
            onChange={(url) => setForm((f) => ({ ...f, payment_slip_url: url }))}
          />
          <p className="mt-2 text-xs text-zinc-500">
            Fee ${selected.fee_usd} USD · upload your payment-slip image (max 500 KB). Admin
            verifies in Supabase before awarding.
          </p>
        </div>
      ) : (
        <p className="text-xs uppercase tracking-widest text-zinc-500">
          No application fee for this distinction
        </p>
      )}

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <PendingButton
        type="submit"
        pending={loading}
        pendingLabel="Submitting…"
        disabled={usernameStatus !== "available" || (requiresPayment && !form.payment_slip_url)}
        className="w-full px-8 py-3 bg-white text-black text-sm font-bold uppercase tracking-widest rounded-md hover:bg-zinc-200"
      >
        Submit application
      </PendingButton>
    </form>
  );
}
