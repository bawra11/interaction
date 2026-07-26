"use client";

import { useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { DISTINCTION_TYPES } from "@/lib/data/seed";
import { Suspense } from "react";

function ApplyForm() {
  const params = useSearchParams();
  const router = useRouter();
  const initialType = params.get("type") ?? DISTINCTION_TYPES[0].slug;
  const [typeSlug, setTypeSlug] = useState(initialType);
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
      Array.from(files).slice(0, 12).map(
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
    <>
      <PageHero
        eyebrow="Application"
        title="Distinction Certificate Application"
        description={`Applying for ${selected.name} · International payment $${selected.fee_usd} USD via Stripe`}
      />
      <section className="py-16 bg-black">
        <div className="container mx-auto px-6 max-w-3xl">
          <form onSubmit={onSubmit} className="space-y-8 border border-zinc-900 rounded-2xl p-8 bg-zinc-950/40">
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

            <div className="grid md:grid-cols-2 gap-4">
              {(
                [
                  ["full_name", "Full name"],
                  ["email", "Email"],
                  ["phone", "Phone"],
                  ["address", "Address"],
                ] as const
              ).map(([key, label]) => (
                <div key={key} className={key === "address" ? "md:col-span-2" : ""}>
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
                rows={4}
                value={form.bio}
                onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                className="w-full bg-black border border-zinc-800 rounded-md px-4 py-3 text-sm"
              />
            </div>

            <div className="grid md:grid-cols-3 gap-4">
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
                <div className="mt-4 grid grid-cols-3 md:grid-cols-6 gap-2">
                  {images.map((src, i) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={i} src={src} alt="" className="aspect-square object-cover rounded-md" />
                  ))}
                </div>
              )}
              <p className="text-xs text-zinc-600 mt-2">
                If no images are uploaded, sample portfolio images will be used for demo checkout.
              </p>
            </div>

            {error && <p className="text-red-400 text-sm">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full md:w-auto px-8 py-3 bg-white text-black text-sm font-bold uppercase tracking-widest rounded-md hover:bg-zinc-200 disabled:opacity-50"
            >
              {loading ? "Processing…" : `Continue to payment · $${selected.fee_usd}`}
            </button>
          </form>
        </div>
      </section>
    </>
  );
}

export default function DistinctionApplyPage() {
  return (
    <Suspense fallback={<div className="pt-32 text-center text-zinc-500">Loading…</div>}>
      <ApplyForm />
    </Suspense>
  );
}
