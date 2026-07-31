import { notFound } from "next/navigation";
import { MemberDetail } from "@/components/MemberDetail";
import {
  getCommunityMember,
  getMemberPhotos,
  listContentMembers,
} from "@/lib/content-store";
import { createClient } from "@/lib/supabase/server";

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

  const photos = await getMemberPhotos(member.id);
  const allMembers = await listContentMembers();
  const memberNames = Object.fromEntries(allMembers.map((m) => [m.id, m.full_name]));

  const supabase = await createClient();
  const {
    data: { user },
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };
  let canEditUsername = false;
  if (supabase && user) {
    const { data: ownedMember } = await supabase
      .from("community_members")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();
    canEditUsername = (ownedMember as { id: string } | null)?.id === member.id;
  }

  return (
    <div className="pt-28 bg-black">
      <MemberDetail
        member={member}
        photos={photos}
        memberNames={memberNames}
        canEditUsername={canEditUsername}
      />
    </div>
  );
}
