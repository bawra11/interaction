"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useFormModals } from "@/components/FormModalsProvider";
import { PaymentSlipUploader } from "@/components/PaymentSlipUploader";
import { PendingButton } from "@/components/PendingButton";
import type { DistinctionApplication, Registration } from "@/lib/types";
import {
  APPLICATION_STATUS_LABELS,
  REGISTRATION_STATUS_LABELS,
} from "@/lib/types";
import { PAYMENT_STATUS_LABELS } from "@/lib/offline-payment-service";
import {
  applicationMutateBlockedReason,
  canMemberReapply,
  canMutateApplication,
  canMutateRegistration,
  canUploadReapplySlip,
  canUseAdminSubmissionControls,
  ownsApplication,
  ownsRegistration,
  registrationMutateBlockedReason,
} from "@/lib/submission-acl";

type ProgrammeRegistration = Registration & {
  program_title?: string;
  can_mutate?: boolean;
};

type ApplicationRow = DistinctionApplication & {
  can_mutate?: boolean;
  can_reapply?: boolean;
  can_upload_reapply_slip?: boolean;
  reapply_fee_usd?: number;
};

type TabId = "applications" | "registrations";

type Props = {
  /** Optional heading above Applications / Programme sections. */
  title?: string;
  description?: string;
  /** Initial tab when both sections are available. */
  defaultTab?: TabId;
  /**
   * Profile surface: only the signed-in member’s rows, never admin CMS listing.
   * Defaults true — this panel is the member account status view.
   */
  ownOnly?: boolean;
};

export function SubmissionStatusPanel({
  title,
  description,
  defaultTab = "applications",
  ownOnly = true,
}: Props) {
  const { user, profile } = useAuth();
  const { openDistinctionApply } = useFormModals();
  const [apps, setApps] = useState<ApplicationRow[]>([]);
  const [registrations, setRegistrations] = useState<ProgrammeRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabId>(defaultTab);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const role = profile?.role;
  // Profile is always the member-facing surface, even for linked admins.
  const adminControls = !ownOnly && canUseAdminSubmissionControls(role);
  const viewRole = ownOnly && canUseAdminSubmissionControls(role) ? "member" : role;

  const reload = useCallback(() => {
    if (!user) return;
    setLoading(true);
    const actor = { id: user.id, email: user.email, role: profile?.role ?? "member" };
    Promise.all([
      fetch("/api/admin/applications").then((response) =>
        response.ok ? response.json() : { applications: [] },
      ),
      fetch("/api/registrations").then((response) =>
        response.ok ? response.json() : { registrations: [] },
      ),
    ])
      .then(([applicationData, registrationData]) => {
        let nextApps = (applicationData.applications ?? []) as ApplicationRow[];
        let nextRegs = (registrationData.registrations ?? []) as ProgrammeRegistration[];
        if (ownOnly) {
          nextApps = nextApps.filter((app) => ownsApplication(app, actor));
          nextRegs = nextRegs.filter((reg) => ownsRegistration(reg, actor));
        }
        setApps(nextApps);
        setRegistrations(nextRegs);
      })
      .catch(() => {
        setApps([]);
        setRegistrations([]);
      })
      .finally(() => setLoading(false));
  }, [user, profile?.role, ownOnly]);

  useEffect(() => {
    reload();
  }, [reload]);

  async function patchApplication(id: string, body: Record<string, unknown>, notice: string) {
    if (busyId) return;
    setBusyId(id);
    setActionError(null);
    setActionNotice(null);
    try {
      const res = await fetch("/api/admin/applications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...body }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update application");
      setActionNotice(notice);
      reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Could not update application");
    } finally {
      setBusyId(null);
    }
  }

  if (loading) {
    return <p className="text-zinc-500">Loading status…</p>;
  }

  const tabs: { id: TabId; label: string; count: number }[] = [
    { id: "applications", label: "Applications", count: apps.length },
    { id: "registrations", label: "Registrations", count: registrations.length },
  ];

  return (
    <div className="space-y-6">
      {title || description ? (
        <div>
          {title ? <h2 className="text-3xl font-bold uppercase">{title}</h2> : null}
          {description ? <p className="text-zinc-500 mt-2">{description}</p> : null}
          {!adminControls ? (
            <p className="text-zinc-600 text-sm mt-3">
              Status only after Applied — except Draft edits and Rejected reapply.
            </p>
          ) : null}
        </div>
      ) : null}

      {actionError ? <p className="text-sm text-red-400">{actionError}</p> : null}
      {actionNotice ? <p className="text-sm text-emerald-400">{actionNotice}</p> : null}

      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Submission status"
      >
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`text-xs uppercase tracking-widest px-3 py-2 rounded-md border ${
                active
                  ? "bg-white text-black border-white"
                  : "border-zinc-800 text-zinc-400 hover:text-white"
              }`}
            >
              {item.label}
              {item.count > 0 ? (
                <span className={active ? "text-zinc-600" : "text-zinc-600"}>
                  {" "}
                  · {item.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {tab === "applications" ? (
        <section className="space-y-3" role="tabpanel" aria-label="Applications">
          {apps.length === 0 ? (
            <div className="relative border border-zinc-900 rounded-2xl p-8 text-zinc-500">
              No distinction applications yet.{" "}
              <button
                type="button"
                onClick={() => openDistinctionApply()}
                className="tap-area text-white underline"
              >
                Apply for a distinction
              </button>
            </div>
          ) : (
            apps.map((app) => {
              const mutable = canMutateApplication(app.status, viewRole);
              const canReapply = canMemberReapply(
                app.status,
                app.payment_status,
                viewRole,
              );
              const canSlip = canUploadReapplySlip(app.status, viewRole);
              const reapplyFee = app.reapply_fee_usd ?? 0;
              const soleCta = !app.payment_slip_url && !canSlip && !canReapply;
              const blocked = applicationMutateBlockedReason(app.status, viewRole);
              return (
                <div
                  key={app.id}
                  className={`border border-zinc-900 rounded-xl p-5 space-y-3 ${
                    soleCta ? "relative" : ""
                  }`}
                >
                  <div className="flex justify-between gap-4">
                    <div>
                      <h4 className="font-bold">{app.full_name}</h4>
                      <p className="text-xs uppercase tracking-widest text-zinc-500 mt-1">
                        {APPLICATION_STATUS_LABELS[app.status]} ·{" "}
                        {PAYMENT_STATUS_LABELS[app.payment_status]}
                        {app.locked_preview ? " · locked preview" : ""}
                      </p>
                      {!mutable && !canSlip && !canReapply && blocked ? (
                        <p className="text-xs text-zinc-600 mt-2">{blocked}</p>
                      ) : null}
                      {mutable && !adminControls ? (
                        <p className="text-xs text-zinc-500 mt-2">
                          Update portfolio photos on the application page, then press Reapply.
                        </p>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      {app.payment_slip_url ? (
                        <a
                          href={app.payment_slip_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs uppercase tracking-widest text-zinc-400 underline"
                        >
                          Payment slip
                        </a>
                      ) : null}
                      <Link
                        href={`/distinctions/success?id=${app.id}`}
                        className={`text-xs uppercase tracking-widest text-white underline ${
                          soleCta ? "tap-area" : ""
                        }`}
                      >
                        View
                      </Link>
                    </div>
                  </div>

                  {!adminControls && canSlip && app.status === "rejected" ? (
                    <div className="border-t border-zinc-800 pt-3 space-y-2">
                      {reapplyFee > 0 ? (
                        <>
                          <p className="text-xs text-zinc-500">
                            Rejected — upload a slip for the subsidised reapply fee ($
                            {reapplyFee} USD). After admin verifies, this returns to Draft.
                          </p>
                          <PaymentSlipUploader
                            value={
                              app.payment_status === "pending" ? app.payment_slip_url : undefined
                            }
                            onChange={(url) =>
                              void patchApplication(
                                app.id,
                                { action: "upload_reapply_slip", payment_slip_url: url },
                                "Reapply slip uploaded — awaiting verification.",
                              )
                            }
                          />
                        </>
                      ) : (
                        <PendingButton
                          type="button"
                          pending={busyId === app.id}
                          onClick={() =>
                            void patchApplication(
                              app.id,
                              { action: "start_reapply" },
                              "Reapply started — update your photos, then press Reapply.",
                            )
                          }
                          className="text-xs uppercase tracking-widest bg-white text-black px-4 py-2 rounded-md hover:bg-zinc-200"
                        >
                          Start reapply
                        </PendingButton>
                      )}
                    </div>
                  ) : null}

                  {!adminControls && canReapply ? (
                    <div className="border-t border-zinc-800 pt-3">
                      <PendingButton
                        type="button"
                        pending={busyId === app.id}
                        onClick={() =>
                          void patchApplication(
                            app.id,
                            { action: "reapply" },
                            "Reapplied — status is now Processed for review.",
                          )
                        }
                        className="text-xs uppercase tracking-widest bg-white text-black px-4 py-2 rounded-md hover:bg-zinc-200"
                      >
                        Reapply
                      </PendingButton>
                    </div>
                  ) : null}
                </div>
              );
            })
          )}
        </section>
      ) : (
        <section className="space-y-3" role="tabpanel" aria-label="Registrations">
          {registrations.length === 0 ? (
            <div className="relative border border-zinc-900 rounded-2xl p-8 text-zinc-500">
              No programme registrations yet.{" "}
              <Link href="/programs" className="tap-area text-white underline">
                Browse programmes
              </Link>
            </div>
          ) : (
            registrations.map((registration) => {
              const mutable = canMutateRegistration(registration.status, viewRole);
              const soleCta = !registration.payment_slip_url;
              const blocked = registrationMutateBlockedReason(
                registration.status,
                viewRole,
              );
              return (
                <div
                  key={registration.id}
                  className={`border border-zinc-900 rounded-xl p-5 flex justify-between gap-4 ${
                    soleCta ? "relative" : ""
                  }`}
                >
                  <div>
                    <h4 className="font-bold">
                      {registration.program_title || registration.program_id}
                    </h4>
                    <p className="text-xs uppercase tracking-widest text-zinc-500 mt-1">
                      {REGISTRATION_STATUS_LABELS[registration.status]} ·{" "}
                      {PAYMENT_STATUS_LABELS[registration.payment_status]}
                    </p>
                    {!mutable && blocked ? (
                      <p className="text-xs text-zinc-600 mt-2">{blocked}</p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    {registration.payment_slip_url ? (
                      <a
                        href={registration.payment_slip_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs uppercase tracking-widest text-zinc-400 underline"
                      >
                        Payment slip
                      </a>
                    ) : null}
                    <Link
                      href={`/registration/success?id=${registration.id}`}
                      className={`text-xs uppercase tracking-widest text-white underline ${
                        soleCta ? "tap-area" : ""
                      }`}
                    >
                      View
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </section>
      )}
    </div>
  );
}
