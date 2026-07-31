"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  isAllowedImageFile,
  MEDIA_BUCKET,
  MEDIA_MAX_BYTES,
  type MediaAllowedMime,
  type MediaScope,
} from "@/lib/media/constants";

type UploadResult = {
  publicUrl: string;
  galleryItemId: string;
  storagePath: string;
};

type Props = {
  scope: MediaScope;
  /** Admin uploading for a specific member */
  memberId?: string;
  multiple?: boolean;
  publishedDefault?: boolean;
  /** When false, only uploads to Storage and returns the public URL (form save owns DB row). */
  registerMetadata?: boolean;
  onUploaded?: (result: UploadResult) => void;
  className?: string;
  label?: string;
};

export function MediaUploader({
  scope,
  memberId,
  multiple = true,
  publishedDefault,
  registerMetadata = true,
  onUploaded,
  className,
  label = "Upload images",
}: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);

  async function uploadOne(file: File): Promise<UploadResult> {
    const validation = isAllowedImageFile(file);
    if (validation) throw new Error(validation);

    const prepareRes = await fetch("/api/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "prepare",
        scope,
        mimeType: file.type,
        byteSize: file.size,
        originalName: file.name,
        memberId,
      }),
    });
    const prepareJson = await prepareRes.json();
    if (!prepareRes.ok) throw new Error(prepareJson.error || "Could not prepare upload");

    const storagePath = prepareJson.storagePath as string;
    const supabase = createClient();
    if (!supabase) throw new Error("Supabase is not configured");
    const { error: uploadError } = await supabase.storage
      .from(MEDIA_BUCKET)
      .upload(storagePath, file, {
        contentType: file.type,
        upsert: false,
        cacheControl: "3600",
      });
    if (uploadError) throw new Error(uploadError.message);

    const base = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/$/, "");
    const publicUrl = `${base}/storage/v1/object/public/${MEDIA_BUCKET}/${storagePath}`;

    if (!registerMetadata) {
      return { publicUrl, galleryItemId: "", storagePath };
    }

    const completeRes = await fetch("/api/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "complete",
        scope,
        mimeType: file.type as MediaAllowedMime,
        byteSize: file.size,
        originalName: file.name,
        storagePath,
        memberId: prepareJson.memberId ?? memberId,
        published: publishedDefault,
      }),
    });
    const completeJson = await completeRes.json();
    if (!completeRes.ok) throw new Error(completeJson.error || "Could not register upload");

    return {
      publicUrl: completeJson.publicUrl as string,
      galleryItemId: completeJson.galleryItemId as string,
      storagePath,
    };
  }

  async function onChange(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError(null);
    try {
      const list = Array.from(files);
      for (let i = 0; i < list.length; i++) {
        setProgress(`Uploading ${i + 1} of ${list.length}…`);
        const result = await uploadOne(list[i]);
        await onUploaded?.(result);
      }
      setProgress(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      setProgress(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={className}>
      <label className="inline-flex cursor-pointer flex-col gap-2">
        <span className="inline-block rounded-md bg-white px-4 py-2 text-center text-xs uppercase tracking-widest text-black hover:bg-zinc-200">
          {busy ? progress || "Uploading…" : label}
        </span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          multiple={multiple}
          disabled={busy}
          className="sr-only"
          onChange={(e) => {
            void onChange(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      <p className="mt-2 text-[10px] text-zinc-600">
        Images only · max {Math.round(MEDIA_MAX_BYTES / (1024 * 1024))} MB each · no video
      </p>
      {error ? <p className="mt-2 text-xs text-red-400">{error}</p> : null}
    </div>
  );
}
