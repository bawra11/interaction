"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  isValidMemberUsername,
  normalizeMemberUsername,
  type Program,
} from "@/lib/types";
import { useAuth } from "@/components/AuthProvider";
import { createClient } from "@/lib/supabase/client";
import { PendingButton } from "@/components/PendingButton";
import { PaymentSlipUploader } from "@/components/PaymentSlipUploader";

export function ProgramRegisterForm({
  program,
  onSuccess,
  onUsernameTaken,
}: {
  program: Program;
  onSuccess?: () => void;
  onUsernameTaken?: (username: string) => void;
}) {
  const router = useRouter();
  const { user, profile } = useAuth();
  const promptedUsernameRef = useRef("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usernameStatus, setUsernameStatus] = useState<
    "idle" | "checking" | "available" | "taken" | "invalid"
  >("idle");
  const requiresPayment = program.price_inr > 0;
  const [form, setForm] = useState({
    username: "",
    full_name: "",
    email: "",
    phone: "",
    notes: "",
    payment_slip_url: "",
  });

  useEffect(() => {
    if (!profile && !user) return;
    setForm((current) => ({
      ...current,
      full_name: current.full_name || profile?.full_name || "",
      email: current.email || profile?.email || user?.email || "",
      phone: current.phone || profile?.phone || "",
    }));
  }, [profile, user]);

  useEffect(() => {
    if (!user?.id) return;
    const supabase = createClient();
    if (!supabase) return;

    let cancelled = false;
    void supabase
      .from("community_members")
      .select("username, full_name")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        const member = data as { username: string; full_name: string } | null;
        if (cancelled || !member) return;
        setForm((current) => ({
          ...current,
          username: current.username || member.username || "",
          full_name: current.full_name || member.full_name || "",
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

    setUsernameStatus("checking");
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetch(`/api/members/username?username=${encodeURIComponent(username)}`, {
        signal: controller.signal,
      })
        .then((response) => response.json())
        .then((data) => {
          setUsernameStatus(data.available ? "available" : "taken");
          if (data.profile && typeof data.profile === "object") {
            const member = data.profile as {
              full_name?: string;
              email?: string;
              phone?: string;
            };
            setForm((current) => ({
              ...current,
              full_name: member.full_name?.trim() || current.full_name,
              email: member.email?.trim() || current.email,
              phone: member.phone?.trim() || current.phone,
            }));
          }
          if (
            !data.available &&
            !user &&
            promptedUsernameRef.current !== username
          ) {
            promptedUsernameRef.current = username;
            onUsernameTaken?.(username);
          }
        })
        .catch((requestError) => {
          if (requestError instanceof DOMException && requestError.name === "AbortError") return;
          setUsernameStatus("idle");
        });
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [form.username, onUsernameTaken, user]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          program_id: program.id,
          payment_slip_url: requiresPayment ? form.payment_slip_url.trim() : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.code === "ACCOUNT_EXISTS") onUsernameTaken?.(form.username);
        throw new Error(data.error || "Registration failed");
      }
      onSuccess?.();
      router.push(`/registration/success?id=${data.registrationId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const signedOut = !user;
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
          onChange={(event) =>
            setForm((current) => ({
              ...current,
              username: normalizeMemberUsername(event.target.value),
            }))
          }
          className="w-full bg-transparent px-1 py-3 pr-4 text-sm outline-none"
          placeholder="your_username"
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
              : "Use 3–30 lowercase letters, numbers, or underscores"}
      </p>
    </div>
  );

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <p className="text-xs uppercase tracking-widest text-zinc-500">
        {requiresPayment
          ? `Fee ₹${program.price_inr.toLocaleString("en-IN")} · offline payment`
          : "Free registration - no payment required"}
      </p>

      {signedOut ? usernameField : null}

      {(
        [
          ["full_name", "Full name"],
          ["email", "Email"],
          ["phone", "Phone"],
        ] as const
      ).map(([key, label]) => (
        <div key={key}>
          <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">{label}</label>
          <input
            required
            type={key === "email" ? "email" : "text"}
            value={form[key]}
            onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
            className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
          />
        </div>
      ))}

      {!signedOut ? usernameField : null}

      <div>
        <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Notes</label>
        <textarea
          rows={3}
          value={form.notes}
          onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
        />
      </div>

      {requiresPayment ? (
        <div>
          <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">
            Payment slip
          </label>
          <PaymentSlipUploader
            required
            intent="register"
            value={form.payment_slip_url || undefined}
            onChange={(url) => setForm((f) => ({ ...f, payment_slip_url: url }))}
          />
          <p className="mt-2 text-xs text-zinc-500">
            Upload your payment-slip image (max 500 KB). Admin verifies in Supabase before
            confirmation.
          </p>
        </div>
      ) : null}

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <PendingButton
        type="submit"
        pending={loading}
        pendingLabel="Please wait…"
        disabled={usernameStatus !== "available" || (requiresPayment && !form.payment_slip_url)}
        className="w-full px-8 py-3 bg-white text-black text-sm font-bold uppercase tracking-widest rounded-md"
      >
        {requiresPayment ? "Submit registration" : "Confirm free registration"}
      </PendingButton>
    </form>
  );
}
