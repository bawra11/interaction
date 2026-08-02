import { PageHero } from "@/components/PageHero";
import { MembersGrid } from "@/components/MembersGrid";
import { PAGE_COPY } from "@/lib/content";
import { getMemberPhotos, getPublicMembers } from "@/lib/content-store";

export default async function TravelersPage() {
  const copy = PAGE_COPY.travelers;
  const members = await getPublicMembers();
  const photosByMemberId = Object.fromEntries(
    await Promise.all(members.map(async (m) => [m.id, await getMemberPhotos(m.id)] as const)),
  );

  return (
    <>
      <PageHero
        eyebrow={copy.eyebrow}
        eyebrowHref="/journal"
        title={copy.title}
        description={copy.description}
      />
      <section className="py-16 bg-page">
        <MembersGrid members={members} photosByMemberId={photosByMemberId} />
      </section>
    </>
  );
}
