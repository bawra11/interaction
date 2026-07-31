import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isValidMemberUsername, normalizeMemberUsername } from "@/lib/types";
import { requireMinimumRole, AuthError } from "@/lib/supabase/auth";
import { claimOrUpdateOwnMemberUsername } from "@/lib/member-provisioning";
import { createServiceClient, isServiceRoleConfigured } from "@/lib/supabase/admin";

const schema = z.object({
  username: z.string().transform(normalizeMemberUsername).refine(isValidMemberUsername, {
    message: "Username must be 3–30 lowercase letters, numbers, or underscores",
  }),
});

/** Current linked member username (null if the account has not claimed one yet). */
export async function GET() {
  try {
    const { user } = await requireMinimumRole("member");
    if (!isServiceRoleConfigured()) {
      return NextResponse.json({ error: "Supabase service role is not configured" }, { status: 503 });
    }
    const service = createServiceClient();
    const { data, error } = await service
      .from("community_members")
      .select("username, active")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) {
      return NextResponse.json({ username: null, active: false, profileUrl: null });
    }
    return NextResponse.json({
      username: data.username,
      active: data.active,
      profileUrl: `/members/${data.username}`,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const message = err instanceof Error ? err.message : "Could not load username";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

/** Claim a username (creates inactive community_members) or rename an existing linked member. */
export async function PUT(req: NextRequest) {
  try {
    const { user, profile } = await requireMinimumRole("member");
    const { username } = schema.parse(await req.json());
    const member = await claimOrUpdateOwnMemberUsername({
      userId: user.id,
      fullName: profile.full_name || user.email || "Member",
      username,
    });

    return NextResponse.json({
      username: member.username,
      active: member.active,
      profileUrl: `/members/${member.username}`,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message || "Invalid username" }, { status: 400 });
    }
    const message = err instanceof Error ? err.message : "Could not update username";
    const status = message.includes("already taken") ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
