import { notFound } from "next/navigation";
import { MemberDetail } from "@/components/MemberDetail";
import { COMMUNITY_MEMBERS, getCommunityMember, getMemberPhotos } from "@/lib/data/seed";

export function generateStaticParams() {
  return COMMUNITY_MEMBERS.filter((m) => m.active).map((m) => ({ slug: m.slug }));
}

export default async function MemberProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const member = getCommunityMember(slug);
  if (!member) notFound();

  const photos = getMemberPhotos(member.id);
  const memberNames = Object.fromEntries(COMMUNITY_MEMBERS.map((m) => [m.id, m.full_name]));

  return (
    <div className="pt-28 bg-black">
      <MemberDetail member={member} photos={photos} memberNames={memberNames} />
    </div>
  );
}
