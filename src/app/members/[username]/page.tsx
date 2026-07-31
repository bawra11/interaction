import { notFound } from "next/navigation";
import { MemberDetail } from "@/components/MemberDetail";
import {
  getCommunityMember,
  getMemberPhotos,
  listContentMembers,
} from "@/lib/content-store";

export async function generateStaticParams() {
  try {
    const members = await listContentMembers();
    return members.filter((m) => m.active).map((m) => ({ username: m.username }));
  } catch {
    return [];
  }
}

export default async function MemberProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const member = await getCommunityMember(username);
  if (!member) notFound();

  const photos = (await getMemberPhotos(member.id)).filter((item) =>
    (item.placements ?? []).includes("profile"),
  );
  const allMembers = await listContentMembers();
  const memberNames = Object.fromEntries(allMembers.map((m) => [m.id, m.full_name]));

  return (
    <div className="pt-28 bg-black">
      <MemberDetail member={member} photos={photos} memberNames={memberNames} />
    </div>
  );
}
