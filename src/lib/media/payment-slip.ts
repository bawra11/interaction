import {
  MEDIA_ALLOWED_MIME,
  MEDIA_BUCKET,
  MEDIA_EXT_BY_MIME,
  type MediaAllowedMime,
} from "@/lib/media/constants";

/** Payment slips are smaller than portfolio images. */
export const PAYMENT_SLIP_MAX_BYTES = 500 * 1024; // 500 KB
export const PAYMENT_SLIP_PREFIX = "payments";

export function isAllowedPaymentSlipFile(file: File): string | null {
  if (!MEDIA_ALLOWED_MIME.includes(file.type as MediaAllowedMime)) {
    return "Only JPEG, PNG, WebP, or GIF images are allowed (no video).";
  }
  if (file.size <= 0 || file.size > PAYMENT_SLIP_MAX_BYTES) {
    return "Payment slip must be at most 500 KB.";
  }
  return null;
}

export function paymentSlipPath(mime: MediaAllowedMime, fileId: string) {
  const ext = MEDIA_EXT_BY_MIME[mime];
  return `${PAYMENT_SLIP_PREFIX}/${fileId}.${ext}`;
}

export function publicPaymentSlipUrl(storagePath: string) {
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
  return `${base}/storage/v1/object/public/${MEDIA_BUCKET}/${storagePath}`;
}

export { MEDIA_BUCKET, MEDIA_ALLOWED_MIME };
