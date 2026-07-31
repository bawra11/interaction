import { NextRequest, NextResponse } from "next/server";
import { isValidMemberUsername, normalizeMemberUsername } from "@/lib/types";
import { createServiceClient, isServiceRoleConfigured } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const username = normalizeMemberUsername(req.nextUrl.searchParams.get("username") ?? "");
  if (!isValidMemberUsername(username)) {
    return NextResponse.json({ username, available: false, valid: false });
  }
  if (!isServiceRoleConfigured()) {
    return NextResponse.json({ error: "Supabase service role is not configured" }, { status: 503 });
  }

  const session = await createClient();
  const {
    data: { user },
  } = session ? await session.auth.getUser() : { data: { user: null } };
  const service = createServiceClient();
  const { data: member, error } = await service
    .from("community_members")
    .select("id, user_id, full_name, bio, location")
    .ilike("username", username)
    .maybeSingle();
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const available = !member || Boolean(user && member.user_id === user.id);
  if (!member) {
    return NextResponse.json({ username, valid: true, available: true });
  }

  let email = "";
  let phone = "";
  let fullName = member.full_name || "";
  let address = member.location || "";
  let bio = member.bio || "";

  if (member.user_id) {
    const { data: profile } = await service
      .from("profiles")
      .select("email, phone, full_name")
      .eq("id", member.user_id)
      .maybeSingle();
    email = profile?.email ?? "";
    phone = profile?.phone ?? "";
    fullName = fullName || profile?.full_name || "";
  }

  if (!email || !phone || !address || !bio || !fullName) {
    const { data: prior } = await service
      .from("distinction_applications")
      .select("email, phone, address, bio, full_name")
      .eq("member_id", member.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (prior) {
      email = email || prior.email || "";
      phone = phone || prior.phone || "";
      address = address || prior.address || "";
      bio = bio || prior.bio || "";
      fullName = fullName || prior.full_name || "";
    }
  }

  return NextResponse.json({
    username,
    valid: true,
    available,
    profile: {
      full_name: fullName,
      email,
      phone,
      address,
      bio,
    },
  });
}
