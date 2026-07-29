"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import type { DistinctionType } from "@/lib/types";
import { IMAGES } from "@/lib/content";
import { Photo } from "@/components/Photo";

export function DistinctionApplyForm({
  initialTypeSlug,
  onSuccess,
}: {
  initialTypeSlug?: string;
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [types, setTypes] = useState<DistinctionType[]>([]);
  const [typeSlug, setTypeSlug] = useState(initialTypeSlug ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    address: "",
    bio: "",
  });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/content?collection=distinctionTypes")
      .then((res) => res.json())
      .then((json) => {
        if (cancelled) return;
        const active = ((json.data as DistinctionType[]) ?? []).filter((t) => t.active);
        setTypes(active);
        setTypeSlug((prev) => prev || initialTypeSlug || active[0]?.slug || "");
      })
      .catch(() => {
        if (!cancelled) setError("Could not load distinction types");
      });
    return () => {
      cancelled = true;
    };
  }, [initialTypeSlug]);

  const selected = useMemo(
    () => types.find((d) => d.slug === typeSlug) ?? types[0],
    [typeSlug, types],
  );

  async function onFiles(files: FileList | null) {
    if (!files) return;
    const reads = await Promise.all(
      Array.from(files)
        .slice(0, 12)
        .map(
          (file) =>
            new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => resolve(String(reader.result));
              reader.onerror = reject;
              reader.readAsDataURL(file);
            }),
        ),
    );
    setImages((prev) => [...prev, ...reads].slice(0, 12));
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function removeImage(index: number) {
    setImages((prev) => prev.filter((_, i) => i !== index));
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) {
      setError("No distinction type available");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/distinctions/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          distinction_type_id: selected.id,
          image_urls: images.length
            ? images
            : [IMAGES.abLadakh, IMAGES.dhCowboy, IMAGES.tdReflection],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed");
      onSuccess?.();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      router.push(`/distinctions/success?id=${data.applicationId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  if (!selected) {
    return <p className="text-sm text-zinc-500">Loading distinction types…</p>;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <p className="text-xs uppercase tracking-widest text-zinc-500">
        International payment · ${selected.fee_usd} USD via Stripe
      </p>

      <div>
        <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">Distinction type</label>
        <select
          value={typeSlug}
          onChange={(e) => setTypeSlug(e.target.value)}
          className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
        >
          {types.map((d) => (
            <option key={d.id} value={d.slug}>
              {d.name} — ${d.fee_usd}
            </option>
          ))}
        </select>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {(
          [
            ["full_name", "Full name"],
            ["email", "Email"],
            ["phone", "Phone"],
            ["address", "Address"],
          ] as const
        ).map(([key, label]) => (
          <div key={key} className={key === "address" ? "sm:col-span-2" : ""}>
            <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">{label}</label>
            <input
              required={key !== "address"}
              type={key === "email" ? "email" : "text"}
              value={form[key]}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
            />
          </div>
        ))}
      </div>

      <div>
        <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">About you</label>
        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
          className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">
          Portfolio images (up to 12)
        </label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => onFiles(e.target.files)}
          className="w-full text-sm text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-zinc-800 file:text-white"
        />
        {images.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {images.map((src, i) => (
              <div
                key={`${src.slice(0, 32)}-${i}`}
                className="relative h-20 rounded-md overflow-hidden bg-zinc-900 flex items-center justify-center group"
              >
                <Photo src={src} alt="" natural className="h-20 w-auto" />
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  aria-label={`Remove image ${i + 1}`}
                  className="absolute top-1 right-1 p-1 rounded-full bg-black/80 border border-zinc-600 text-white hover:bg-white hover:text-black transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
        <p className="mt-2 text-xs text-zinc-500">
          {images.length}/12 selected{images.length > 0 ? " · click × to remove" : ""}
        </p>
      </div>

      {error && <p className="text-red-400 text-sm">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full px-8 py-3 bg-white text-black text-sm font-bold uppercase tracking-widest rounded-md hover:bg-zinc-200 disabled:opacity-50"
      >
        {loading ? "Processing…" : `Continue to payment · $${selected.fee_usd}`}
      </button>
    </form>
  );
}
