export const MEDIA_MAX_BYTES = 2 * 1024 * 1024; // 2 MB
export const MEDIA_BUCKET = "gallery";

export const MEDIA_ALLOWED_MIME = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export type MediaAllowedMime = (typeof MEDIA_ALLOWED_MIME)[number];
export type MediaScope = "members" | "bts";

export const MEDIA_EXT_BY_MIME: Record<MediaAllowedMime, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export function isAllowedImageFile(file: File): string | null {
  if (!MEDIA_ALLOWED_MIME.includes(file.type as MediaAllowedMime)) {
    return "Only JPEG, PNG, WebP, or GIF images are allowed (no video).";
  }
  if (file.size <= 0 || file.size > MEDIA_MAX_BYTES) {
    return "Each image must be at most 2 MB.";
  }
  return null;
}
