"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { DISTINCTION_TYPES } from "@/lib/data/seed";
import { Photo } from "@/components/Photo";

export function DistinctionApplyForm({
  initialTypeSlug,
  onSuccess,
}: {
  initialTypeSlug?: string;
  onSuccess?: () => void;
}) {
  const router = useRouter();
  const [typeSlug, setTypeSlug] = useState(initialTypeSlug ?? DISTINCTION_TYPES[0].slug);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    address: "",
    bio: "",
    certificate_name: "",
    certificate_issuer: "",
    certificate_year: "",
  });

  const selected = useMemo(
    () => DISTINCTION_TYPES.find((d) => d.slug === typeSlug) ?? DISTINCTION_TYPES[0],
    [typeSlug]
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
            })
        )
    );
    setImages((prev) => [...prev, ...reads].slice(0, 12));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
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
            : ["/images/AB_LD_15.jpg", "/images/DH_Cowboy.jpg", "/images/TD_Reflection.jpg"],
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
          {DISTINCTION_TYPES.map((d) => (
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

      <div className="grid sm:grid-cols-3 gap-4">
        {(
          [
            ["certificate_name", "Certificate name"],
            ["certificate_issuer", "Issuer"],
            ["certificate_year", "Year"],
          ] as const
        ).map(([key, label]) => (
          <div key={key}>
            <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">{label}</label>
            <input
              value={form[key]}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
            />
          </div>
        ))}
      </div>

      <div>
        <label className="block text-xs uppercase tracking-widest text-zinc-500 mb-2">
          Portfolio images (up to 12)
        </label>
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => onFiles(e.target.files)}
          className="w-full text-sm text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-zinc-800 file:text-white"
        />
        {images.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {images.map((src, i) => (
              <div key={i} className="h-20 rounded-md overflow-hidden bg-zinc-900 flex items-center justify-center">
                <Photo src={src} alt="" natural className="h-20 w-auto" />
              </div>
            ))}
          </div>
        )}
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
