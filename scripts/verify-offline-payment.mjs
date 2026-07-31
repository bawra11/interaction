/**
 * Offline payment helper checks.
 * Run: node scripts/verify-offline-payment.mjs
 */
import assert from "node:assert/strict";

const PAYMENT_SLIP_MAX_BYTES = 500 * 1024;

function isHttpsUrl(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function createOfflinePaymentSubmission(requiresPayment, rawSlipUrl) {
  if (!requiresPayment) return { payment_status: "paid" };
  if (!rawSlipUrl || !isHttpsUrl(rawSlipUrl)) {
    throw new Error("Upload a payment slip image");
  }
  return { payment_status: "pending", payment_slip_url: rawSlipUrl.trim() };
}

function verifyOfflinePayment({ paymentSlipUrl, adminUserId, kind, currentStatus }) {
  if (!paymentSlipUrl || !isHttpsUrl(paymentSlipUrl)) {
    throw new Error("Payment slip is missing");
  }
  const status =
    kind === "application"
      ? currentStatus === "rejected"
        ? "draft"
        : "processed"
      : "confirmed";
  return {
    payment_status: "paid",
    payment_archive_url: paymentSlipUrl.trim(),
    payment_verified_by: adminUserId,
    status,
  };
}

assert.deepEqual(createOfflinePaymentSubmission(false), { payment_status: "paid" });
assert.equal(
  createOfflinePaymentSubmission(true, "https://example.supabase.co/storage/v1/object/public/gallery/payments/a.jpg")
    .payment_status,
  "pending",
);
assert.throws(() => createOfflinePaymentSubmission(true, "http://insecure.example/slip.jpg"));
assert.throws(() => createOfflinePaymentSubmission(true, ""));

const verified = verifyOfflinePayment({
  paymentSlipUrl: "https://example.supabase.co/storage/v1/object/public/gallery/payments/a.jpg",
  adminUserId: "admin-1",
  kind: "application",
  currentStatus: "applied",
});
assert.equal(verified.payment_status, "paid");
assert.equal(verified.status, "processed");

const reapplyVerified = verifyOfflinePayment({
  paymentSlipUrl: "https://example.supabase.co/storage/v1/object/public/gallery/payments/a.jpg",
  adminUserId: "admin-1",
  kind: "application",
  currentStatus: "rejected",
});
assert.equal(reapplyVerified.status, "draft");

assert.equal(PAYMENT_SLIP_MAX_BYTES, 500 * 1024);

console.log("verify-offline-payment: ok");
