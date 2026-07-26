import { PageHero } from "@/components/PageHero";
import { DistinguishedCarousel } from "@/components/DistinguishedCarousel";
import { listApplications } from "@/lib/store";

export default async function DistinguishedPage() {
  const apps = await listApplications();
  const verified = apps.filter((a) => a.status === "verified");

  return (
    <>
      <PageHero
        eyebrow="Distinguished Members"
        title="Verified distinction recipients"
        description="After successful verification, recipients and their photographs are featured in this photo-first, drag-scrollable carousel. Tap any image for fullscreen."
      />
      <section className="py-16 bg-black">
        {verified.length === 0 ? (
          <p className="text-center text-zinc-500">No verified distinctions yet.</p>
        ) : (
          <DistinguishedCarousel applications={verified} />
        )}
      </section>
    </>
  );
}
