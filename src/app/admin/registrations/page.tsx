"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FastForward } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { PendingButton } from "@/components/PendingButton";
import { PAYMENT_STATUS_LABELS } from "@/lib/offline-payment-service";
import {
  canMutateRegistration,
  canUseAdminSubmissionControls,
} from "@/lib/submission-acl";
import type { PaymentStatus, Registration, RegistrationStatus } from "@/lib/types";
import { REGISTRATION_STATUS_LABELS } from "@/lib/types";

type AdminRegistration = Registration & { program_title: string };

const STATUS_FLOW = ["pending", "paid", "cancelled"] as const;

function StatusFlow() {
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {STATUS_FLOW.map((step, index) => (
        <span key={step} className="inline-flex items-center gap-1.5">
          {index > 0 ? (
            <FastForward className="w-3.5 h-3.5 text-zinc-600 shrink-0" aria-hidden />
          ) : null}
          <span>{step}</span>
        </span>
      ))}
    </span>
  );
}

function paymentStep(reg: AdminRegistration): "pending" | "paid" {
  return reg.payment_status === "paid" ? "paid" : "pending";
}

export default function AdminRegistrationsPage() {
  const { profile } = useAuth();
  const router = useRouter();
  const [registrations, setRegistrations] = useState<AdminRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "paid" | "cancelled">("all");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (profile && profile.role !== "admin") router.replace("/dashboard");
  }, [profile, router]);

  const load = useCallback(() => {
    setLoading(true);
    fetch("/api/registrations")
      .then((res) => res.json())
      .then((data) => {
        if (data.error) throw new Error(data.error);
        setRegistrations((data.registrations ?? []) as AdminRegistration[]);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (profile?.role === "admin") load();
  }, [profile, load]);

  async function markPaid(reg: AdminRegistration) {
    if (!canUseAdminSubmissionControls(profile?.role)) {
      setError("Only admins can verify payments.");
      return;
    }
    if (!canMutateRegistration(reg.status, profile?.role)) {
      setError("Only admins can update programme registrations.");
      return;
    }
    if (!reg.payment_slip_url) {
      setError("Payment slip is missing — registrant must upload a slip first");
      return;
    }
    if (busyId) return;
    setBusyId(reg.id);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/offline-payments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "registration",
          id: reg.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not mark payment as paid");
      setVerifyingId(null);
      setNotice("Registration marked paid from Supabase slip.");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not mark payment as paid");
    } finally {
      setBusyId(null);
    }
  }

  async function cancelRegistration(reg: AdminRegistration) {
    if (!canUseAdminSubmissionControls(profile?.role)) {
      setError("Only admins can cancel registrations.");
      return;
    }
    if (reg.status === "cancelled") return;
    if (busyId) return;
    setBusyId(reg.id);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/registrations", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: reg.id, status: "cancelled" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not cancel registration");
      setVerifyingId(null);
      setNotice("Registration cancelled.");
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not cancel registration");
    } finally {
      setBusyId(null);
    }
  }

  const counts = useMemo(() => {
    const pending = registrations.filter(
      (r) => r.status !== "cancelled" && paymentStep(r) === "pending",
    ).length;
    const paid = registrations.filter(
      (r) => r.status !== "cancelled" && paymentStep(r) === "paid",
    ).length;
    const cancelled = registrations.filter((r) => r.status === "cancelled").length;
    return { all: registrations.length, pending, paid, cancelled };
  }, [registrations]);

  const visible = useMemo(() => {
    if (filter === "all") return registrations;
    if (filter === "cancelled") {
      return registrations.filter((r) => r.status === "cancelled");
    }
    return registrations.filter(
      (r) => r.status !== "cancelled" && paymentStep(r) === filter,
    );
  }, [registrations, filter]);

  if (profile?.role !== "admin") return null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold uppercase">Program registrations</h2>
        <p className="text-zinc-500 mt-2 max-w-2xl">
          Review enrolments, verify Supabase payment slips, or cancel anytime (
          <StatusFlow />
          ). Program catalog edits live under Content → Programs — there is no award step here.
        </p>
      </div>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      {notice ? <p className="text-sm text-emerald-400">{notice}</p> : null}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h3 className="text-xs uppercase tracking-widest text-zinc-500">
          {filter === "all"
            ? "All registrations"
            : filter === "pending"
              ? "Pending payment"
              : filter === "cancelled"
                ? "Cancelled"
                : "Paid registrations"}
        </h3>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by payment status">
          {(
            [
              { id: "all", label: "All" },
              { id: "pending", label: "Pending" },
              { id: "paid", label: "Paid" },
              { id: "cancelled", label: "Cancelled" },
            ] as const
          ).map(({ id, label }) => {
            const active = filter === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(id)}
                className={`text-xs uppercase tracking-widest px-3 py-2 rounded-md border transition-colors ${
                  active
                    ? "bg-white text-black border-white"
                    : "border-zinc-800 text-zinc-400 hover:border-zinc-500 hover:text-white"
                }`}
              >
                {label}
                <span className="text-zinc-600"> · {counts[id]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <p className="text-zinc-500">Loading…</p>
      ) : visible.length === 0 ? (
        <div className="border border-zinc-900 rounded-xl p-6 text-zinc-500">
          No registrations in this view.
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((reg) => {
            const step = paymentStep(reg);
            const verifying = verifyingId === reg.id;
            return (
              <article
                key={reg.id}
                className="border border-zinc-900 rounded-2xl p-6 bg-zinc-900/40 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs uppercase tracking-widest text-zinc-500">
                      {reg.program_title}
                    </p>
                    <h3 className="text-xl font-bold">{reg.full_name}</h3>
                    <p className="text-sm text-zinc-400">
                      {reg.email} · {reg.phone || "No phone"}
                    </p>
                    <p className="text-xs text-zinc-600 mt-2 uppercase tracking-widest">
                      {REGISTRATION_STATUS_LABELS[reg.status as RegistrationStatus]} ·{" "}
                      {PAYMENT_STATUS_LABELS[reg.payment_status as PaymentStatus]} · ₹
                      {reg.amount_inr.toLocaleString("en-IN")}
                    </p>
                    {reg.payment_slip_url ? (
                      <a
                        href={reg.payment_slip_url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-block text-xs uppercase tracking-widest text-zinc-300 underline hover:text-white"
                      >
                        Open payment slip
                      </a>
                    ) : null}
                    {reg.notes ? (
                      <p className="text-sm text-zinc-500 mt-2 line-clamp-2">{reg.notes}</p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {STATUS_FLOW.filter((s) => s !== "cancelled").map((status) => {
                      const active = step === status && reg.status !== "cancelled";
                      const pending = busyId === reg.id && status === "paid" && verifying;
                      return (
                        <PendingButton
                          key={status}
                          type="button"
                          pending={pending}
                          disabled={
                            Boolean(busyId) ||
                            reg.status === "cancelled" ||
                            (status === "pending" && step === "paid") ||
                            (status === "paid" && step === "paid") ||
                            (status === "pending" && step === "pending")
                          }
                          onClick={() => {
                            if (status === "paid" && step !== "paid") {
                              setVerifyingId(reg.id);
                              setError(null);
                              setNotice(null);
                            }
                          }}
                          className={`text-xs uppercase tracking-widest px-3 py-2 rounded-md border ${
                            active
                              ? "bg-white text-black border-white"
                              : "border-zinc-700 hover:bg-zinc-900"
                          }`}
                        >
                          {status === "paid"
                            ? step === "paid"
                              ? "Paid"
                              : "Verify payment"
                            : "Pending"}
                        </PendingButton>
                      );
                    })}
                    <PendingButton
                      type="button"
                      pending={busyId === reg.id && !verifying}
                      disabled={Boolean(busyId) || reg.status === "cancelled"}
                      onClick={() => void cancelRegistration(reg)}
                      className={`text-xs uppercase tracking-widest px-3 py-2 rounded-md border ${
                        reg.status === "cancelled"
                          ? "bg-white text-black border-white"
                          : "border-zinc-700 hover:bg-zinc-900 text-red-300"
                      }`}
                    >
                      {reg.status === "cancelled" ? "Cancelled" : "Cancel"}
                    </PendingButton>
                  </div>
                </div>

                {verifying && step !== "paid" ? (
                  <div className="space-y-3 border-t border-zinc-800 pt-4">
                    <p className="text-xs uppercase tracking-widest text-zinc-500">
                      Offline payment verification
                    </p>
                    {reg.payment_slip_url ? (
                      <div className="flex flex-wrap items-end gap-4">
                        <a
                          href={reg.payment_slip_url}
                          target="_blank"
                          rel="noreferrer"
                          className="block max-w-xs overflow-hidden rounded-md border border-zinc-800 bg-zinc-950"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={reg.payment_slip_url}
                            alt="Payment slip"
                            className="max-h-40 w-auto"
                          />
                        </a>
                        <p className="text-xs text-zinc-500 max-w-sm">
                          Review the Supabase-hosted slip, then mark paid.
                        </p>
                      </div>
                    ) : (
                      <p className="text-sm text-zinc-500">No payment slip uploaded yet.</p>
                    )}
                    <PendingButton
                      type="button"
                      pending={busyId === reg.id}
                      pendingLabel="Saving…"
                      disabled={(Boolean(busyId) && busyId !== reg.id) || !reg.payment_slip_url}
                      onClick={() => void markPaid(reg)}
                      className="text-xs uppercase tracking-widest bg-white text-black px-4 py-2 rounded-md hover:bg-zinc-200"
                    >
                      Mark as paid
                    </PendingButton>
                    <PendingButton
                      type="button"
                      disabled={Boolean(busyId)}
                      onClick={() => setVerifyingId(null)}
                      className="ml-3 text-xs uppercase tracking-widest text-zinc-500 hover:text-white"
                    >
                      Cancel
                    </PendingButton>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
