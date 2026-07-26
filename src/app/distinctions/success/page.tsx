import { Suspense } from "react";
import Link from "next/link";
import { Lock } from "lucide-react";
import { getApplication } from "@/lib/store";
import { DISTINCTION_TYPES } from "@/lib/data/seed";
import { PageHero } from "@/components/PageHero";

async function SuccessContent({ id }: { id?: string }) {
  const app = id ? await getApplication(id) : null;
  const dtype = app ? DISTINCTION_TYPES.find((d) => d.id === app.distinction_type_id) : null;

  if (!app) {
    return (
      <div className="container mx-auto px-6 py-20 text-center">
        <p className="text-zinc-400">Application not found.</p>
        <Link href="/distinctions" className="text-white underline mt-4 inline-block">Back to distinctions</Link>
      </div>
    );
  }

  return (
    <>
      <PageHero
        eyebrow="Submission locked"
        title="Payment received — preview locked"
        description="Your distinction application is paid and locked for review. You can view a read-only preview below until an admin verifies your portfolio."
      />
      <section className="py-16 bg-black">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="border border-zinc-800 rounded-2xl p-8 relative overflow-hidden">
            <div className="absolute top-4 right-4 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-amber-200/90 bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-full">
              <Lock className="w-3 h-3" /> Locked preview
            </div>
            <p className="text-xs uppercase tracking-widest text-zinc-500 mb-2">{dtype?.name}</p>
            <h2 className="text-3xl font-bold mb-2">{app.full_name}</h2>
            <p className="text-zinc-400 text-sm mb-6">{app.email} · {app.phone}</p>
            {app.bio && <p className="text-zinc-500 mb-8">{app.bio}</p>}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {app.image_urls.map((url: string) => (
                <div key={url} className="relative aspect-[4/3] rounded-xl overflow-hidden locked-overlay">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="w-full h-full object-cover opacity-70" />
                </div>
              ))}
            </div>
            <p className="text-zinc-600 text-xs mt-8 uppercase tracking-widest">
              Status: {app.status} · Payment: {app.payment_status}
            </p>
            <div className="mt-8 flex gap-4">
              <Link href="/distinguished" className="text-sm uppercase tracking-widest border border-zinc-700 px-4 py-2 rounded-md hover:bg-white hover:text-black">
                View distinguished members
              </Link>
              <Link href="/" className="text-sm uppercase tracking-widest text-zinc-400 hover:text-white">
                Home
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default async function DistinctionSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; session_id?: string }>;
}) {
  const sp = await searchParams;
  return (
    <Suspense fallback={<div className="pt-32 text-center text-zinc-500">Loading…</div>}>
      <SuccessContent id={sp.id} />
    </Suspense>
  );
}
