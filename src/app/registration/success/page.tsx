import Link from "next/link";
import { getRegistration } from "@/lib/store";
import { PAGE_COPY } from "@/lib/content";
import { getMemberPhotos, getProgramById, listContentMembers } from "@/lib/content-store";
import { PageHero } from "@/components/PageHero";
import { PortfolioUploadSection } from "@/components/PortfolioUploadSection";
import { PAYMENT_STATUS_LABELS } from "@/lib/offline-payment-service";

export default async function RegistrationSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const { id } = await searchParams;
  const reg = id ? await getRegistration(id, { service: true }) : null;
  const program = reg ? await getProgramById(reg.program_id) : null;
  const members = reg?.member_id ? await listContentMembers() : [];
  const member = members.find((m) => m.id === reg?.member_id);
  const photos = reg?.member_id
    ? await getMemberPhotos(reg.member_id, { includeUnpublished: true })
    : [];
  const copy = PAGE_COPY.registrationSuccess;

  return (
    <>
      <PageHero eyebrow={copy.eyebrow} title={copy.title} description={copy.description} />
      <section className="py-16 bg-black">
        <div className="container mx-auto px-6 max-w-xl border border-zinc-900 rounded-2xl p-8">
          {reg && program ? (
            <>
              <h2 className="text-2xl font-bold mb-2">{program.title}</h2>
              <p className="text-zinc-400 text-sm mb-4">
                {reg.full_name} · {reg.email}
              </p>
              <p className="text-xs uppercase tracking-widest text-zinc-500">
                Status: {reg.status} · Payment: {PAYMENT_STATUS_LABELS[reg.payment_status]}
              </p>
              {reg.payment_slip_url ? (
                <a
                  href={reg.payment_slip_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-block text-xs uppercase tracking-widest text-zinc-400 underline hover:text-white"
                >
                  Your payment slip
                </a>
              ) : null}
              {reg.member_id && member ? (
                <div className="mt-6">
                  <PortfolioUploadSection
                    memberId={reg.member_id}
                    username={member.username}
                    initialUrls={photos.map((p) => p.image_url)}
                  />
                </div>
              ) : null}
            </>
          ) : (
            <p className="text-zinc-400">{copy.recorded}</p>
          )}
          <div className="mt-8 flex gap-4">
            <Link
              href="/dashboard"
              className="text-sm uppercase tracking-widest border border-zinc-700 px-4 py-2 rounded-md hover:bg-white hover:text-black"
            >
              My Profile
            </Link>
            <Link href="/" className="text-sm uppercase tracking-widest text-zinc-400 hover:text-white">
              {copy.backHome}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
