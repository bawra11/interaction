"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { MEDIA_BUCKET } from "@/lib/media/constants";
import {
  isAllowedPaymentSlipFile,
  PAYMENT_SLIP_MAX_BYTES,
} from "@/lib/media/payment-slip";
import { PendingButton } from "@/components/PendingButton";

type Props = {
  value?: string;
  onChange: (publicUrl: string) => void;
  required?: boolean;
  className?: string;
  /** Guest upload gate — signed URL only for apply|register when signed out. */
  intent?: "apply" | "register";
};

export function PaymentSlipUploader({
  value,
  onChange,
  required,
  className,
  intent = "apply",
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFile(file: File | null) {
    if (!file) return;
    const validation = isAllowedPaymentSlipFile(file);
    if (validation) {
      setError(validation);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const prepareRes = await fetch("/api/payments/slip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mimeType: file.type,
          byteSize: file.size,
          originalName: file.name,
          intent,
        }),
      });
      const prepareJson = await prepareRes.json();
      if (!prepareRes.ok) throw new Error(prepareJson.error || "Could not prepare upload");

      const supabase = createClient();
      if (!supabase) throw new Error("Supabase is not configured");

      if (prepareJson.mode === "authenticated") {
        const { error: uploadError } = await supabase.storage
          .from(MEDIA_BUCKET)
          .upload(prepareJson.storagePath as string, file, {
            contentType: file.type,
            upsert: false,
          });
        if (uploadError) throw new Error(uploadError.message);
      } else {
        const { error: uploadError } = await supabase.storage
          .from(MEDIA_BUCKET)
          .uploadToSignedUrl(prepareJson.path, prepareJson.token, file, {
            contentType: file.type,
          });
        if (uploadError) throw new Error(uploadError.message);
      }

      onChange(prepareJson.publicUrl as string);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={className}>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        required={required && !value}
        disabled={busy}
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0] ?? null;
          event.target.value = "";
          void onFile(file);
        }}
      />
      <div className="flex flex-wrap items-center gap-3">
        <PendingButton
          type="button"
          pending={busy}
          pendingLabel="Uploading…"
          onClick={() => inputRef.current?.click()}
          className="text-xs uppercase tracking-widest border border-zinc-700 px-3 py-2 rounded-md hover:border-white"
        >
          {value ? "Replace slip" : "Upload payment slip"}
        </PendingButton>
        {value ? (
          <a
            href={value}
            target="_blank"
            rel="noreferrer"
            className="text-xs uppercase tracking-widest text-zinc-300 underline hover:text-white"
          >
            View slip
          </a>
        ) : null}
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        Images only · max {Math.round(PAYMENT_SLIP_MAX_BYTES / 1024)} KB · stored in Supabase
      </p>
      {error ? <p className="mt-2 text-xs text-red-400">{error}</p> : null}
    </div>
  );
}
