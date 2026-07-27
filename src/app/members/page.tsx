import { PageHero } from "@/components/PageHero";
import { MembersDirectory } from "@/components/MembersDirectory";
import { PAGE_COPY } from "@/lib/content";
import { parseMemberKindParam } from "@/lib/types";
import { getPublicMembers } from "@/lib/data/seed";

export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  const { kind } = await searchParams;
  const initialKind = parseMemberKindParam(kind);
  const { members } = PAGE_COPY;

  return (
    <>
      <PageHero eyebrow={members.eyebrow} title={members.title} description={members.description} />
      <section className="py-16 bg-black">
        <MembersDirectory members={getPublicMembers()} initialKind={initialKind} />
      </section>
    </>
  );
}
