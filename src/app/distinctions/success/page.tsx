import { Suspense } from "react";
import Link from "next/link";
import { getApplication } from "@/lib/store";
import { PAGE_COPY } from "@/lib/content";
import { getDistinctionTypeById, getMemberPhotos, listContentMembers } from "@/lib/content-store";
import { PageHero } from "@/components/PageHero";
import { PortfolioUploadSection } from "@/components/PortfolioUploadSection";
import { PAYMENT_STATUS_LABELS } from "@/lib/offline-payment-service";
import { APPLICATION_STATUS_LABELS } from "@/lib/types";

async function SuccessContent({ id }: { id?: string }) {
  const app = id ? await getApplication(id, { service: true }) : null;
  const dtype = app ? await getDistinctionTypeById(app.distinction_type_id) : null;
  const copy = PAGE_COPY.distinctionSuccess;
  const members = app?.member_id ? await listContentMembers() : [];
  const member = members.find((m) => m.id === app?.member_id);
  const photos = app?.member_id
    ? await getMemberPhotos(app.member_id, { includeUnpublished: true })
    : [];
  const imageUrls = photos.map((p) => p.image_url).filter(Boolean);

  if (!app) {
    return (
      <div className="container mx-auto px-6 py-20 text-center">
        <p className="text-zinc-400">{copy.notFound}</p>
        <Link href="/distinctions" className="text-white underline mt-4 inline-block">
          {copy.backToDistinctions}
        </Link>
      </div>
    );
  }

  return (
    <>
      <PageHero eyebrow={copy.eyebrow} title={copy.title} description={copy.description} />
      <section className="py-16 bg-black">
        <div className="container mx-auto px-6 max-w-4xl">
          <div className="border border-zinc-800 rounded-2xl p-8 relative overflow-hidden">
            <div className="absolute top-4 right-4 text-xs uppercase tracking-widest text-emerald-200/90 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
              {copy.submittedBadge}
            </div>
            <p className="text-xs uppercase tracking-widest text-zinc-500 mb-2">{dtype?.name}</p>
            <h2 className="text-3xl font-bold mb-2">{app.full_name}</h2>
            <p className="text-zinc-400 text-sm mb-6">
              {app.email} · {app.phone}
            </p>
            {app.bio && <p className="text-zinc-500 mb-8">{app.bio}</p>}

            {app.member_id && member ? (
              <PortfolioUploadSection
                memberId={app.member_id}
                username={member.username}
                initialUrls={imageUrls}
              />
            ) : (
              <p className="mb-8 text-sm text-zinc-500">
                Sign in and open Profile to upload portfolio images (max 2 MB each).
              </p>
            )}

            <p className="text-zinc-600 text-xs mt-8 uppercase tracking-widest">
              Status: {APPLICATION_STATUS_LABELS[app.status]} · Payment:{" "}
              {PAYMENT_STATUS_LABELS[app.payment_status]}
            </p>
            {app.payment_slip_url ? (
              <a
                href={app.payment_slip_url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block text-xs uppercase tracking-widest text-zinc-400 underline hover:text-white"
              >
                Your payment slip
              </a>
            ) : null}
            <div className="mt-8 flex gap-4">
              <Link
                href="/dashboard"
                className="text-sm uppercase tracking-widest border border-zinc-700 px-4 py-2 rounded-md hover:bg-white hover:text-black"
              >
                My Profile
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
