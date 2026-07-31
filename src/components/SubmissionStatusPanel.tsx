"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useFormModals } from "@/components/FormModalsProvider";
import type { DistinctionApplication, Registration } from "@/lib/types";
import { APPLICATION_STATUS_LABELS } from "@/lib/types";
import { PAYMENT_STATUS_LABELS } from "@/lib/offline-payment-service";
import {
  applicationMutateBlockedReason,
  canMutateApplication,
  canMutateRegistration,
  canUseAdminSubmissionControls,
  registrationMutateBlockedReason,
} from "@/lib/submission-acl";

type ProgrammeRegistration = Registration & {
  program_title?: string;
  can_mutate?: boolean;
};

type ApplicationRow = DistinctionApplication & { can_mutate?: boolean };

type TabId = "applications" | "registrations";

type Props = {
  /** Optional heading above Applications / Programme sections. */
  title?: string;
  description?: string;
  /** Initial tab when both sections are available. */
  defaultTab?: TabId;
};

export function SubmissionStatusPanel({
  title,
  description,
  defaultTab = "applications",
}: Props) {
  const { user, profile } = useAuth();
  const { openDistinctionApply } = useFormModals();
  const [apps, setApps] = useState<ApplicationRow[]>([]);
  const [registrations, setRegistrations] = useState<ProgrammeRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabId>(defaultTab);

  const role = profile?.role;
  const adminControls = canUseAdminSubmissionControls(role);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    Promise.all([
      fetch("/api/admin/applications").then((response) =>
        response.ok ? response.json() : { applications: [] },
      ),
      fetch("/api/registrations").then((response) =>
        response.ok ? response.json() : { registrations: [] },
      ),
    ])
      .then(([applicationData, registrationData]) => {
        setApps((applicationData.applications ?? []) as ApplicationRow[]);
        setRegistrations(
          (registrationData.registrations ?? []) as ProgrammeRegistration[],
        );
      })
      .catch(() => {
        setApps([]);
        setRegistrations([]);
      })
      .finally(() => setLoading(false));
  }, [user]);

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
              Status only — edits are locked after Applied. Admins manage workflow in the CMS.
            </p>
          ) : null}
        </div>
      ) : null}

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
              const mutable = app.can_mutate ?? canMutateApplication(app.status, role);
              const soleCta = !app.payment_slip_url;
              const blocked = applicationMutateBlockedReason(app.status, role);
              return (
                <div
                  key={app.id}
                  className={`border border-zinc-900 rounded-xl p-5 flex justify-between gap-4 ${
                    soleCta ? "relative" : ""
                  }`}
                >
                  <div>
                    <h4 className="font-bold">{app.full_name}</h4>
                    <p className="text-xs uppercase tracking-widest text-zinc-500 mt-1">
                      {APPLICATION_STATUS_LABELS[app.status]} ·{" "}
                      {PAYMENT_STATUS_LABELS[app.payment_status]}
                      {app.locked_preview ? " · locked preview" : ""}
                    </p>
                    {!mutable && blocked ? (
                      <p className="text-xs text-zinc-600 mt-2">{blocked}</p>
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
              const mutable =
                registration.can_mutate ??
                canMutateRegistration(registration.status, role);
              const soleCta = !registration.payment_slip_url;
              const blocked = registrationMutateBlockedReason(
                registration.status,
                role,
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
                      {registration.status} ·{" "}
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
