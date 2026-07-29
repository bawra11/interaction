import { notFound } from "next/navigation";
import { MemberDetail } from "@/components/MemberDetail";
import {
  getCommunityMember,
  getMemberPhotos,
  listContentMembers,
} from "@/lib/content-store";

export async function generateStaticParams() {
  const members = await listContentMembers();
  return members.filter((m) => m.active).map((m) => ({ slug: m.slug }));
}

export default async function MemberProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const member = await getCommunityMember(slug);
  if (!member) notFound();

  const photos = await getMemberPhotos(member.id);
  const allMembers = await listContentMembers();
  const memberNames = Object.fromEntries(allMembers.map((m) => [m.id, m.full_name]));

  return (
    <div className="pt-28 bg-black">
      <MemberDetail member={member} photos={photos} memberNames={memberNames} />
    </div>
  );
}
