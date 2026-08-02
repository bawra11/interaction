"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import type { Registration } from "@/lib/types";
import { REGISTRATION_STATUS_LABELS } from "@/lib/types";
import { PAYMENT_STATUS_LABELS } from "@/lib/offline-payment-service";
import {
  canMutateRegistration,
  canUseAdminSubmissionControls,
  ownsRegistration,
  registrationMutateBlockedReason,
} from "@/lib/submission-acl";

type ProgrammeRegistration = Registration & {
  program_title?: string;
  can_mutate?: boolean;
};

type Props = {
  title?: string;
  description?: string;
  /** Profile surface: only the signed-in traveler’s rows. */
  ownOnly?: boolean;
};

export function SubmissionStatusPanel({
  title,
  description,
  ownOnly = true,
}: Props) {
  const { user, profile } = useAuth();
  const [registrations, setRegistrations] = useState<ProgrammeRegistration[]>([]);
  const [loading, setLoading] = useState(true);

  const role = profile?.role;
  const adminControls = !ownOnly && canUseAdminSubmissionControls(role);
  const viewRole = ownOnly && canUseAdminSubmissionControls(role) ? "member" : role;

  const reload = useCallback(() => {
    if (!user) return;
    setLoading(true);
    const actor = { id: user.id, email: user.email, role: profile?.role ?? "member" };
    fetch("/api/registrations")
      .then((response) => (response.ok ? response.json() : { registrations: [] }))
      .then((registrationData) => {
        let nextRegs = (registrationData.registrations ?? []) as ProgrammeRegistration[];
        if (ownOnly) {
          nextRegs = nextRegs.filter((reg) => ownsRegistration(reg, actor));
        }
        setRegistrations(nextRegs);
      })
      .catch(() => setRegistrations([]))
      .finally(() => setLoading(false));
  }, [user, profile?.role, ownOnly]);

  useEffect(() => {
    reload();
  }, [reload]);

  if (loading) {
    return <p className="text-zinc-500">Loading status…</p>;
  }

  return (
    <div className="space-y-6">
      {title || description ? (
        <div>
          {title ? <h2 className="text-3xl font-bold uppercase">{title}</h2> : null}
          {description ? <p className="text-zinc-500 mt-2">{description}</p> : null}
          {!adminControls ? (
            <p className="text-zinc-600 text-sm mt-3">Trip registration status for your account.</p>
          ) : null}
        </div>
      ) : null}

      <section className="space-y-3" aria-label="Trip registrations">
        {registrations.length === 0 ? (
          <div className="relative border border-zinc-900 rounded-2xl p-8 text-zinc-500">
            No trip registrations yet.{" "}
            <Link href="/trips" className="tap-area text-white underline">
              Browse trips
            </Link>
          </div>
        ) : (
          registrations.map((registration) => {
            const mutable = canMutateRegistration(registration.status, viewRole);
            const soleCta = !registration.payment_slip_url;
            const blocked = registrationMutateBlockedReason(registration.status, viewRole);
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
    </div>
  );
}
