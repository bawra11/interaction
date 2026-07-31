"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useRouter } from "next/navigation";
import { FastForward, Plus } from "lucide-react";
import type { ApplicationStatus, DistinctionApplication, DistinctionType } from "@/lib/types";
import {
  APPLICATION_STATUSES,
  APPLICATION_STATUS_LABELS,
  CANONICAL_DISTINCTION_IDS,
  CANONICAL_DISTINCTION_LABELS,
} from "@/lib/types";
import { PAYMENT_STATUS_LABELS } from "@/lib/offline-payment-service";
import {
  canMutateApplication,
  canUseAdminSubmissionControls,
} from "@/lib/submission-acl";
import { DistinctionBadgeIcon } from "@/components/DistinctionTags";
import { Photo } from "@/components/Photo";
import { PendingButton } from "@/components/PendingButton";
import { PaymentSlipUploader } from "@/components/PaymentSlipUploader";

function StatusFlow() {
  const steps = ["draft", "applied", "processed", "awarded", "rejected"] as const;
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {steps.map((step, index) => (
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

type AdminApplication = DistinctionApplication & {
  portfolio_urls?: string[];
};

type ApplicationEditDraft = {
  distinction_type_id: string;
  full_name: string;
  email: string;
  phone: string;
  address: string;
  bio: string;
  certificate_name: string;
  certificate_issuer: string;
  certificate_year: string;
  certificate_file_url: string;
  payment_slip_url: string;
  payment_archive_url: string;
  locked_preview: boolean;
};

const fieldClass =
  "w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500";

function draftFromApp(app: AdminApplication): ApplicationEditDraft {
  return {
    distinction_type_id: app.distinction_type_id,
    full_name: app.full_name,
    email: app.email,
    phone: app.phone ?? "",
    address: app.address ?? "",
    bio: app.bio ?? "",
    certificate_name: app.certificate_name ?? "",
    certificate_issuer: app.certificate_issuer ?? "",
    certificate_year: app.certificate_year ?? "",
    certificate_file_url: app.certificate_file_url ?? "",
    payment_slip_url: app.payment_slip_url ?? "",
    payment_archive_url: app.payment_archive_url ?? "",
    locked_preview: app.locked_preview,
  };
}

export default function AdminApplicationsPage() {
  const { profile } = useAuth();
  const router = useRouter();
  const [apps, setApps] = useState<AdminApplication[]>([]);
  const [distinctionTypes, setDistinctionTypes] = useState<DistinctionType[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [busyStatus, setBusyStatus] = useState<ApplicationStatus | "mark-paid" | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<ApplicationEditDraft | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | ApplicationStatus>("all");

  const isAdmin = canUseAdminSubmissionControls(profile?.role);

  useEffect(() => {
    if (profile && !isAdmin) {
      router.replace("/dashboard");
    }
  }, [profile, isAdmin, router]);

  async function load() {
    setLoading(true);
    setError(null);
    const [appsRes, typesRes] = await Promise.all([
      fetch("/api/admin/applications"),
      fetch("/api/admin/content?collection=distinctionTypes"),
    ]);
    const appsData = await appsRes.json();
    const typesData = await typesRes.json();
    setApps(appsData.applications ?? []);
    const types = (typesData.data ?? []) as DistinctionType[];
    setDistinctionTypes(
      types.length
        ? types
        : CANONICAL_DISTINCTION_IDS.map((id) => ({
            id,
            name: CANONICAL_DISTINCTION_LABELS[id],
            slug: id,
            description: "",
            fee_usd: 0,
            reapply_fee_usd: 0,
            format: "",
            certificate_url: "",
            badge_url: "",
            criteria: [],
            rewards: [],
            active: true,
            sort_order: 0,
          })),
    );
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function setStatus(id: string, status: ApplicationStatus) {
    if (!canUseAdminSubmissionControls(profile?.role)) {
      setError("Only admins can change application status.");
      return;
    }
    const app = apps.find((row) => row.id === id);
    if (app && !canMutateApplication(app.status, profile?.role)) {
      setError("Applications cannot be edited after Applied for this role.");
      return;
    }
    if (status === "processed") {
      setPayingId(id);
      setError(null);
      setNotice(null);
      return;
    }
    if (busyId) return;
    setBusyId(id);
    setBusyStatus(status);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not update application");
        return;
      }
      if (status === "certified" && data.certification) {
        const c = data.certification as {
          inviteSent?: boolean;
          linkedExistingAccount?: boolean;
        };
        if (c.linkedExistingAccount) {
          setNotice("Distinction awarded and linked to an existing IVAF account.");
        } else if (c.inviteSent) {
          setNotice("Distinction awarded. Invite email sent so the applicant can set a password.");
        } else {
          setNotice("Distinction awarded.");
        }
      }
      await load();
    } finally {
      setBusyId(null);
      setBusyStatus(null);
    }
  }

  async function markPaid(app: DistinctionApplication) {
    if (!canUseAdminSubmissionControls(profile?.role)) {
      setError("Only admins can verify payments.");
      return;
    }
    if (!app.payment_slip_url && app.payment_status !== "paid") {
      setError("Payment slip is missing — applicant must upload a slip first");
      return;
    }
    if (busyId) return;
    setBusyId(app.id);
    setBusyStatus("mark-paid");
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/offline-payments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "application",
          id: app.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not mark payment as paid");
      setPayingId(null);
      setNotice(
        app.status === "rejected"
          ? "Reapply payment verified — application returned to Draft."
          : "Payment verified — application is Processed.",
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not mark payment as paid");
    } finally {
      setBusyId(null);
      setBusyStatus(null);
    }
  }

  async function addDraft() {
    if (!canUseAdminSubmissionControls(profile?.role)) {
      setError("Only admins can create drafts.");
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create draft");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create draft");
    } finally {
      setCreating(false);
    }
  }

  function startEdit(app: AdminApplication) {
    if (!canUseAdminSubmissionControls(profile?.role)) {
      setError("Only admins can edit applications.");
      return;
    }
    if (!canMutateApplication(app.status, profile?.role)) {
      setError("Applications cannot be edited after Applied for this role.");
      return;
    }
    setEditingId(app.id);
    setEditDraft(draftFromApp(app));
    setError(null);
    setNotice(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditDraft(null);
  }

  async function saveEdit(appId: string) {
    if (!editDraft) return;
    if (!canUseAdminSubmissionControls(profile?.role)) {
      setError("Only admins can edit applications.");
      return;
    }
    const app = apps.find((row) => row.id === appId);
    if (app && !canMutateApplication(app.status, profile?.role)) {
      setError("Applications cannot be edited after Applied for this role.");
      return;
    }
    setSavingEdit(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: appId,
          distinction_type_id: editDraft.distinction_type_id,
          full_name: editDraft.full_name.trim(),
          email: editDraft.email.trim(),
          phone: editDraft.phone.trim(),
          address: editDraft.address.trim() || null,
          bio: editDraft.bio.trim() || null,
          certificate_name: editDraft.certificate_name.trim() || null,
          certificate_issuer: editDraft.certificate_issuer.trim() || null,
          certificate_year: editDraft.certificate_year.trim() || null,
          certificate_file_url: editDraft.certificate_file_url.trim() || null,
          payment_slip_url: editDraft.payment_slip_url.trim() || null,
          locked_preview: editDraft.locked_preview,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save application");
      setEditingId(null);
      setEditDraft(null);
      setNotice("Application details saved.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save application");
    } finally {
      setSavingEdit(false);
    }
  }

  const statusCounts = useMemo(() => {
    const counts: Record<"all" | ApplicationStatus, number> = {
      all: apps.length,
      draft: 0,
      applied: 0,
      processed: 0,
      certified: 0,
      rejected: 0,
    };
    for (const app of apps) {
      counts[app.status] = (counts[app.status] ?? 0) + 1;
    }
    return counts;
  }, [apps]);

  const visibleApps = useMemo(() => {
    if (statusFilter === "all") return apps;
    return apps.filter((app) => app.status === statusFilter);
  }, [apps, statusFilter]);

  if (!isAdmin) {
    return (
      <div className="space-y-3">
        <h2 className="text-3xl font-bold uppercase">Distinction applications</h2>
        <p className="text-zinc-500">Admin only.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold uppercase">Distinction applications</h2>
          <p className="text-zinc-500 mt-2 max-w-2xl">
            Review applications, verify offline payment slips (Processed), then Accept or Reject (
            <StatusFlow />
            ).
          </p>
        </div>
        <PendingButton
          type="button"
          pending={creating}
          pendingLabel="Adding…"
          disabled={Boolean(busyId) || savingEdit}
          onClick={() => void addDraft()}
          className="self-start text-xs uppercase tracking-widest bg-white text-black px-4 py-2 rounded-md hover:bg-zinc-200"
        >
          <Plus className="w-3.5 h-3.5" /> Add a draft
        </PendingButton>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <h3 className="text-xs uppercase tracking-widest text-zinc-500">
          {statusFilter === "all"
            ? "All applications"
            : APPLICATION_STATUS_LABELS[statusFilter]}
        </h3>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by application status">
          {(
            [
              { id: "all" as const, label: "All" },
              ...APPLICATION_STATUSES.map((status) => ({
                id: status,
                label: APPLICATION_STATUS_LABELS[status],
              })),
            ] as const
          ).map(({ id, label }) => {
            const active = statusFilter === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(id)}
                className={`text-xs uppercase tracking-widest px-3 py-2 rounded-md border transition-colors ${
                  active
                    ? "bg-white text-black border-white"
                    : "border-zinc-800 text-zinc-400 hover:border-zinc-500 hover:text-white"
                }`}
              >
                {label}
                <span className="text-zinc-600"> · {statusCounts[id]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}
      {notice ? <p className="text-sm text-emerald-400">{notice}</p> : null}

      {loading ? (
        <p className="text-zinc-500">Loading…</p>
      ) : (
        <div className="space-y-4">
          {visibleApps.length === 0 ? (
            <p className="text-zinc-600 text-sm">
              {apps.length === 0
                ? "No applications yet. Add a draft to get started."
                : "No applications in this status."}
            </p>
          ) : null}
          {visibleApps.map((app) => {
            const dtype =
              distinctionTypes.find((d) => d.id === app.distinction_type_id) ??
              (CANONICAL_DISTINCTION_IDS.includes(
                app.distinction_type_id as (typeof CANONICAL_DISTINCTION_IDS)[number],
              )
                ? {
                    id: app.distinction_type_id,
                    name: CANONICAL_DISTINCTION_LABELS[
                      app.distinction_type_id as (typeof CANONICAL_DISTINCTION_IDS)[number]
                    ],
                  }
                : null);
            const canRemapDistinction = app.status === "draft";
            const showVerifyPanel =
              payingId === app.id ||
              ((app.status === "applied" || app.status === "rejected") &&
                app.payment_status === "pending" &&
                Boolean(app.payment_slip_url));
            return (
              <article key={app.id} className="border border-zinc-900 rounded-2xl p-6 bg-zinc-900/40">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex gap-4 min-w-0">
                    {dtype ? (
                      <div className="h-14 w-14 shrink-0 rounded-md bg-zinc-900 overflow-hidden flex items-center justify-center">
                        <DistinctionBadgeIcon tagOrId={dtype.id} className="h-14 w-14" />
                      </div>
                    ) : null}
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-widest text-zinc-500">
                        {dtype?.name}
                      </p>
                      <h3 className="text-xl font-bold">{app.full_name}</h3>
                      <p className="text-sm text-zinc-400">
                        {app.email} · {app.phone || "No phone"}
                      </p>
                      <p className="text-xs text-zinc-600 mt-2 uppercase tracking-widest">
                        {APPLICATION_STATUS_LABELS[app.status]} ·{" "}
                        {PAYMENT_STATUS_LABELS[app.payment_status]}
                        {app.locked_preview ? " · locked preview" : ""}
                      </p>
                      {app.payment_slip_url ? (
                        <a
                          href={app.payment_slip_url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-block text-xs uppercase tracking-widest text-zinc-300 underline hover:text-white"
                        >
                          Open payment slip
                        </a>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <PendingButton
                      type="button"
                      disabled={Boolean(busyId) || creating || savingEdit}
                      onClick={() =>
                        editingId === app.id ? cancelEdit() : startEdit(app)
                      }
                      className="border border-zinc-700 rounded-md px-3 py-2 text-xs uppercase tracking-widest hover:border-white"
                    >
                      {editingId === app.id ? "Close edit" : "Edit details"}
                    </PendingButton>
                    {APPLICATION_STATUSES.map((status) => {
                      const pending = busyId === app.id && busyStatus === status;
                      const isVerifyTarget = status === "processed";
                      const alreadyProcessed =
                        app.status === "processed" ||
                        app.status === "certified" ||
                        (status === "processed" &&
                          app.payment_status === "paid" &&
                          app.status !== "applied" &&
                          app.status !== "rejected");
                      const locked =
                        Boolean(busyId) ||
                        creating ||
                        savingEdit ||
                        (isVerifyTarget && alreadyProcessed && app.status === status);
                      const label =
                        status === "processed"
                          ? app.status === "processed" || app.status === "certified"
                            ? "Processed"
                            : app.status === "rejected"
                              ? "Verify reapply fee"
                              : app.payment_status === "paid"
                                ? "Mark processed"
                                : "Verify payment"
                          : status === "certified"
                            ? "Accept / Award"
                            : status === "rejected"
                              ? "Reject"
                              : APPLICATION_STATUS_LABELS[status];
                      return (
                        <PendingButton
                          key={status}
                          type="button"
                          pending={pending}
                          disabled={locked && !pending}
                          onClick={() => void setStatus(app.id, status)}
                          className={`text-xs uppercase tracking-widest px-3 py-2 rounded-md border disabled:cursor-default ${
                            app.status === status
                              ? "bg-white text-black border-white"
                              : "border-zinc-700 hover:bg-zinc-900"
                          }`}
                        >
                          {label}
                        </PendingButton>
                      );
                    })}
                  </div>
                </div>

                {editingId === app.id && editDraft ? (
                  <div className="mt-4 space-y-4 border-t border-zinc-800 pt-4">
                    <p className="text-xs uppercase tracking-widest text-zinc-500">
                      Edit application details
                    </p>
                    <div className="grid gap-3 md:grid-cols-2">
                      <label className="block space-y-1.5 md:col-span-2">
                        <span className="text-xs uppercase tracking-widest text-zinc-500">
                          Application pathway (one distinction)
                        </span>
                        <select
                          value={editDraft.distinction_type_id}
                          disabled={!canRemapDistinction}
                          onChange={(event) =>
                            setEditDraft((current) =>
                              current
                                ? { ...current, distinction_type_id: event.target.value }
                                : current,
                            )
                          }
                          className={`${fieldClass} disabled:opacity-50`}
                        >
                          {distinctionTypes.map((type) => (
                            <option key={type.id} value={type.id}>
                              {type.name}
                            </option>
                          ))}
                        </select>
                        <p className="text-[10px] text-zinc-600">
                          Admin only. Each application maps to one pathway. A person may hold
                          multiple awards (AIVF · FIVF · MIVF · Hon.IVAF) - grant or revoke those on{" "}
                          <a href="/admin/members" className="underline hover:text-white">
                            Members
                          </a>
                          . Pathway remapping is locked after the application leaves draft.
                        </p>
                      </label>
                      <label className="block space-y-1.5">
                        <span className="text-xs uppercase tracking-widest text-zinc-500">
                          Full name
                        </span>
                        <input
                          value={editDraft.full_name}
                          onChange={(event) =>
                            setEditDraft((current) =>
                              current ? { ...current, full_name: event.target.value } : current,
                            )
                          }
                          className={fieldClass}
                        />
                      </label>
                      <label className="block space-y-1.5">
                        <span className="text-xs uppercase tracking-widest text-zinc-500">
                          Email
                        </span>
                        <input
                          type="email"
                          value={editDraft.email}
                          onChange={(event) =>
                            setEditDraft((current) =>
                              current ? { ...current, email: event.target.value } : current,
                            )
                          }
                          className={fieldClass}
                        />
                      </label>
                      <label className="block space-y-1.5">
                        <span className="text-xs uppercase tracking-widest text-zinc-500">
                          Phone
                        </span>
                        <input
                          value={editDraft.phone}
                          onChange={(event) =>
                            setEditDraft((current) =>
                              current ? { ...current, phone: event.target.value } : current,
                            )
                          }
                          className={fieldClass}
                        />
                      </label>
                      <label className="block space-y-1.5">
                        <span className="text-xs uppercase tracking-widest text-zinc-500">
                          Address
                        </span>
                        <input
                          value={editDraft.address}
                          onChange={(event) =>
                            setEditDraft((current) =>
                              current ? { ...current, address: event.target.value } : current,
                            )
                          }
                          className={fieldClass}
                        />
                      </label>
                      <label className="block space-y-1.5 md:col-span-2">
                        <span className="text-xs uppercase tracking-widest text-zinc-500">
                          Bio
                        </span>
                        <textarea
                          rows={3}
                          value={editDraft.bio}
                          onChange={(event) =>
                            setEditDraft((current) =>
                              current ? { ...current, bio: event.target.value } : current,
                            )
                          }
                          className={fieldClass}
                        />
                      </label>
                      <label className="block space-y-1.5">
                        <span className="text-xs uppercase tracking-widest text-zinc-500">
                          Certificate name
                        </span>
                        <input
                          value={editDraft.certificate_name}
                          onChange={(event) =>
                            setEditDraft((current) =>
                              current
                                ? { ...current, certificate_name: event.target.value }
                                : current,
                            )
                          }
                          className={fieldClass}
                        />
                      </label>
                      <label className="block space-y-1.5">
                        <span className="text-xs uppercase tracking-widest text-zinc-500">
                          Certificate issuer
                        </span>
                        <input
                          value={editDraft.certificate_issuer}
                          onChange={(event) =>
                            setEditDraft((current) =>
                              current
                                ? { ...current, certificate_issuer: event.target.value }
                                : current,
                            )
                          }
                          className={fieldClass}
                        />
                      </label>
                      <label className="block space-y-1.5">
                        <span className="text-xs uppercase tracking-widest text-zinc-500">
                          Certificate year
                        </span>
                        <input
                          value={editDraft.certificate_year}
                          onChange={(event) =>
                            setEditDraft((current) =>
                              current
                                ? { ...current, certificate_year: event.target.value }
                                : current,
                            )
                          }
                          className={fieldClass}
                        />
                      </label>
                      <label className="block space-y-1.5">
                        <span className="text-xs uppercase tracking-widest text-zinc-500">
                          Certificate file URL
                        </span>
                        <input
                          type="url"
                          value={editDraft.certificate_file_url}
                          onChange={(event) =>
                            setEditDraft((current) =>
                              current
                                ? { ...current, certificate_file_url: event.target.value }
                                : current,
                            )
                          }
                          className={fieldClass}
                        />
                      </label>
                      <div className="block space-y-1.5">
                        <span className="text-xs uppercase tracking-widest text-zinc-500">
                          Payment slip
                        </span>
                        <PaymentSlipUploader
                          value={editDraft.payment_slip_url || undefined}
                          onChange={(url) =>
                            setEditDraft((current) =>
                              current ? { ...current, payment_slip_url: url } : current,
                            )
                          }
                        />
                      </div>
                      <label className="inline-flex items-center gap-2 text-sm text-zinc-300 md:col-span-2">
                        <input
                          type="checkbox"
                          checked={editDraft.locked_preview}
                          onChange={(event) =>
                            setEditDraft((current) =>
                              current
                                ? { ...current, locked_preview: event.target.checked }
                                : current,
                            )
                          }
                          className="rounded border-zinc-700 bg-black"
                        />
                        Locked preview
                      </label>
                    </div>

                    <div className="space-y-3">
                      <p className="text-xs uppercase tracking-widest text-zinc-500">
                        Portfolio images (Storage)
                      </p>
                      <div className="flex gap-2 overflow-x-auto no-scrollbar items-end">
                        {(app.portfolio_urls ?? []).map((url) => (
                          <div
                            key={url}
                            className="h-20 rounded-md shrink-0 bg-zinc-900 flex items-center justify-center overflow-hidden"
                          >
                            <Photo
                              src={url}
                              alt=""
                              natural
                              referrerPolicy="no-referrer"
                              className="h-20 w-auto"
                            />
                          </div>
                        ))}
                        {(app.portfolio_urls?.length ?? 0) === 0 ? (
                          <p className="text-xs text-zinc-400">
                            No portfolio uploads yet. Members upload from Profile / success pages.
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <PendingButton
                        type="button"
                        pending={savingEdit}
                        pendingLabel="Saving…"
                        disabled={Boolean(busyId) || creating}
                        onClick={() => void saveEdit(app.id)}
                        className="text-xs uppercase tracking-widest bg-white text-black px-4 py-2 rounded-md hover:bg-zinc-200"
                      >
                        Save details
                      </PendingButton>
                      <PendingButton
                        type="button"
                        disabled={savingEdit || Boolean(busyId)}
                        onClick={cancelEdit}
                        className="text-xs uppercase tracking-widest text-zinc-500 hover:text-white"
                      >
                        Cancel
                      </PendingButton>
                    </div>
                  </div>
                ) : null}

                {showVerifyPanel ? (
                  <div className="mt-4 space-y-3 border-t border-zinc-800 pt-4">
                    <p className="text-xs uppercase tracking-widest text-zinc-500">
                      {app.status === "rejected"
                        ? "Reapply fee verification"
                        : "Offline payment verification"}
                    </p>
                    {app.payment_slip_url ? (
                      <div className="flex flex-wrap items-end gap-4">
                        <a
                          href={app.payment_slip_url}
                          target="_blank"
                          rel="noreferrer"
                          className="block max-w-xs overflow-hidden rounded-md border border-zinc-800 bg-zinc-950"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={app.payment_slip_url}
                            alt="Payment slip"
                            className="max-h-40 w-auto"
                          />
                        </a>
                        <p className="text-xs text-zinc-500 max-w-sm">
                          {app.status === "rejected"
                            ? "Verify the subsidised reapply slip — application returns to Draft."
                            : "Review the Supabase-hosted slip, then mark Processed."}
                        </p>
                      </div>
                    ) : app.payment_status === "paid" ? (
                      <p className="text-sm text-zinc-500">
                        No slip required (payment already recorded). Mark Processed to continue.
                      </p>
                    ) : (
                      <p className="text-sm text-zinc-500">No payment slip uploaded yet.</p>
                    )}
                    <PendingButton
                      type="button"
                      pending={busyId === app.id && busyStatus === "mark-paid"}
                      pendingLabel="Saving…"
                      disabled={
                        Boolean(busyId) ||
                        creating ||
                        savingEdit ||
                        (!app.payment_slip_url && app.payment_status !== "paid")
                      }
                      onClick={() => void markPaid(app)}
                      className="text-xs uppercase tracking-widest bg-white text-black px-4 py-2 rounded-md hover:bg-zinc-200"
                    >
                      {app.status === "rejected"
                        ? "Verify reapply → Draft"
                        : "Mark as Processed"}
                    </PendingButton>
                    {payingId === app.id ? (
                      <PendingButton
                        type="button"
                        disabled={Boolean(busyId)}
                        onClick={() => setPayingId(null)}
                        className="ml-3 text-xs uppercase tracking-widest text-zinc-500 hover:text-white"
                      >
                        Cancel
                      </PendingButton>
                    ) : null}
                  </div>
                ) : null}

                {editingId === app.id ? null : (
                  <div className="mt-4 space-y-2">
                    <p className="text-xs uppercase tracking-widest text-zinc-500">Portfolio</p>
                    <div className="flex gap-2 overflow-x-auto no-scrollbar items-end">
                      {(app.portfolio_urls?.length ? app.portfolio_urls : app.image_urls).map(
                        (url) => (
                          <div
                            key={url}
                            className="h-20 rounded-md shrink-0 bg-zinc-900 flex items-center justify-center overflow-hidden"
                          >
                            <Photo
                              src={url}
                              alt=""
                              natural
                              referrerPolicy="no-referrer"
                              className="h-20 w-auto"
                            />
                          </div>
                        ),
                      )}
                      {(app.portfolio_urls?.length ?? 0) === 0 && app.image_urls.length === 0 ? (
                        <p className="text-xs text-zinc-400">No portfolio images uploaded yet.</p>
                      ) : null}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
