import { z } from "zod";
import type { ApplicationStatus, PaymentStatus, RegistrationStatus } from "@/lib/types";

/** Payment slips are Supabase Storage public HTTPS URLs (not Google Drive). */
export const paymentSlipUrlSchema = z
  .string()
  .trim()
  .url("Upload a payment slip image")
  .refine((value) => new URL(value).protocol === "https:", "Payment-slip URL must use HTTPS");

export type OfflinePaymentSubmission = {
  payment_status: PaymentStatus;
  payment_slip_url?: string;
};

export function createOfflinePaymentSubmission(
  requiresPayment: boolean,
  rawSlipUrl?: string,
): OfflinePaymentSubmission {
  if (!requiresPayment) return { payment_status: "paid" };
  return {
    payment_status: "pending",
    payment_slip_url: paymentSlipUrlSchema.parse(rawSlipUrl),
  };
}

/** Mark paid after admin reviews the Supabase-hosted slip. No Drive archive. */
export function verifyOfflinePayment(input: {
  adminUserId: string;
  kind: "application";
  paymentSlipUrl: string;
}): {
  payment_status: "paid";
  payment_archive_url: string;
  payment_verified_at: string;
  payment_verified_by: string;
  status: ApplicationStatus;
};
export function verifyOfflinePayment(input: {
  adminUserId: string;
  kind: "registration";
  paymentSlipUrl: string;
}): {
  payment_status: "paid";
  payment_archive_url: string;
  payment_verified_at: string;
  payment_verified_by: string;
  status: RegistrationStatus;
};
export function verifyOfflinePayment(input: {
  adminUserId: string;
  kind: "application" | "registration";
  paymentSlipUrl: string;
}): {
  payment_status: "paid";
  payment_archive_url: string;
  payment_verified_at: string;
  payment_verified_by: string;
  status: ApplicationStatus | RegistrationStatus;
} {
  const slip = paymentSlipUrlSchema.parse(input.paymentSlipUrl);
  return {
    payment_status: "paid",
    /** Kept for schema compat — points at the same Supabase slip the admin reviewed. */
    payment_archive_url: slip,
    payment_verified_at: new Date().toISOString(),
    payment_verified_by: input.adminUserId,
    status: input.kind === "application" ? "paid" : "confirmed",
  };
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: "Awaiting verification",
  paid: "Paid",
  failed: "Rejected",
  skipped: "No payment required",
  refunded: "Refunded",
};
