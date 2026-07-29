import { PageHero } from "@/components/PageHero";
import { MembersDirectory } from "@/components/MembersDirectory";
import { PAGE_COPY } from "@/lib/content";
import { parseMemberKindParam } from "@/lib/types";
import { getMemberPhotos, getPublicMembers } from "@/lib/content-store";

export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  const { kind } = await searchParams;
  const initialKind = parseMemberKindParam(kind);
  const { members: copy } = PAGE_COPY;
  const members = await getPublicMembers();
  const photosByMemberId = Object.fromEntries(
    await Promise.all(members.map(async (m) => [m.id, await getMemberPhotos(m.id)] as const)),
  );

  return (
    <>
      <PageHero eyebrow={copy.eyebrow} title={copy.title} description={copy.description} />
      <section className="py-16 bg-black">
        <MembersDirectory
          members={members}
          photosByMemberId={photosByMemberId}
          initialKind={initialKind}
        />
      </section>
    </>
  );
}
