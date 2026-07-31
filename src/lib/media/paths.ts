import {
  MEDIA_BUCKET,
  MEDIA_EXT_BY_MIME,
  type MediaAllowedMime,
  type MediaScope,
} from "@/lib/media/constants";

export function memberMediaPath(username: string, fileId: string, mime: MediaAllowedMime) {
  const safeUser = username.trim().toLowerCase();
  const ext = MEDIA_EXT_BY_MIME[mime];
  return `members/${safeUser}/${fileId}.${ext}`;
}

export function btsMediaPath(fileId: string, mime: MediaAllowedMime) {
  const ext = MEDIA_EXT_BY_MIME[mime];
  return `bts/${fileId}.${ext}`;
}

export function mediaPathForScope(
  scope: MediaScope,
  mime: MediaAllowedMime,
  opts: { username?: string; fileId: string },
) {
  if (scope === "bts") return btsMediaPath(opts.fileId, mime);
  if (!opts.username) throw new Error("Username required for member media path");
  return memberMediaPath(opts.username, opts.fileId, mime);
}

export function publicMediaUrl(storagePath: string) {
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
  return `${base}/storage/v1/object/public/${MEDIA_BUCKET}/${storagePath}`;
}
