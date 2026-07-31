import type {
  ApplicationStatus,
  DistinctionApplication,
  Registration,
  RegistrationStatus,
  UserRole,
} from "@/lib/types";
import { hasMinimumRole } from "@/lib/types";

/** Actor for ownership / mutate checks (auth user + role). */
export type SubmissionActor = {
  id: string;
  email?: string | null;
  role: UserRole;
};

export function isAdminRole(role: UserRole | null | undefined): boolean {
  return hasMinimumRole(role, "admin");
}

export function ownsApplication(
  app: Pick<DistinctionApplication, "user_id" | "email">,
  actor: Pick<SubmissionActor, "id" | "email">,
): boolean {
  if (app.user_id && app.user_id === actor.id) return true;
  const email = actor.email?.trim().toLowerCase();
  if (email && app.email.trim().toLowerCase() === email) return true;
  return false;
}

export function ownsRegistration(
  reg: Pick<Registration, "user_id" | "email">,
  actor: Pick<SubmissionActor, "id" | "email">,
): boolean {
  if (reg.user_id && reg.user_id === actor.id) return true;
  const email = actor.email?.trim().toLowerCase();
  if (email && reg.email.trim().toLowerCase() === email) return true;
  return false;
}

/** Admins see all; members see only owned rows. */
export function canViewApplication(
  app: Pick<DistinctionApplication, "user_id" | "email">,
  actor: SubmissionActor,
): boolean {
  return isAdminRole(actor.role) || ownsApplication(app, actor);
}

export function canViewRegistration(
  reg: Pick<Registration, "user_id" | "email">,
  actor: SubmissionActor,
): boolean {
  return isAdminRole(actor.role) || ownsRegistration(reg, actor);
}

/**
 * Members: edit application fields only in draft.
 * Admins: full mutate access at every status.
 */
export function canMutateApplication(
  status: ApplicationStatus,
  role: UserRole | null | undefined,
): boolean {
  if (isAdminRole(role)) return true;
  return status === "draft";
}

/** Members may only change payment slip fields while rejected. */
export function canUploadReapplySlip(
  status: ApplicationStatus,
  role: UserRole | null | undefined,
): boolean {
  if (isAdminRole(role)) return true;
  return status === "rejected";
}

/** Member presses Reapply from draft after reapply fee was verified. */
export function canMemberReapply(
  status: ApplicationStatus,
  paymentStatus: string,
  role: UserRole | null | undefined,
): boolean {
  if (isAdminRole(role)) return false;
  return status === "draft" && paymentStatus === "paid";
}

/**
 * Members: cannot edit a registration after it is created (pending/confirmed/cancelled).
 * Admins: full mutate access.
 */
export function canMutateRegistration(
  _status: RegistrationStatus,
  role: UserRole | null | undefined,
): boolean {
  return isAdminRole(role);
}

/** UI helper: member-facing surfaces never expose admin workflow controls. */
export function canUseAdminSubmissionControls(role: UserRole | null | undefined): boolean {
  return isAdminRole(role);
}

export function applicationMutateBlockedReason(
  status: ApplicationStatus,
  role: UserRole | null | undefined,
): string | null {
  if (canMutateApplication(status, role)) return null;
  if (status === "rejected") {
    return "Application rejected — upload a reapply payment slip or start reapply when the fee is zero.";
  }
  return "Applications cannot be edited after they reach Applied. Contact IVAF if you need a change.";
}

export function registrationMutateBlockedReason(
  status: RegistrationStatus,
  role: UserRole | null | undefined,
): string | null {
  if (canMutateRegistration(status, role)) return null;
  return "Programme registrations are status-only after submit. Contact IVAF if you need a change.";
}
