import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isValidMemberUsername, normalizeMemberUsername } from "@/lib/types";
import { requireLinkedMember, AuthError } from "@/lib/supabase/auth";
import { createServiceClient } from "@/lib/supabase/admin";

const schema = z.object({
  username: z.string().transform(normalizeMemberUsername).refine(isValidMemberUsername, {
    message: "Username must be 3–30 lowercase letters, numbers, or underscores",
  }),
});

export async function PUT(req: NextRequest) {
  try {
    const { user, member } = await requireLinkedMember({ minimumRole: "member" });
    const { username } = schema.parse(await req.json());
    const service = createServiceClient();

    if (member.username === username) {
      return NextResponse.json({ username, profileUrl: `/members/${username}` });
    }

    const { data: taken, error: lookupError } = await service
      .from("community_members")
      .select("id")
      .ilike("username", username)
      .maybeSingle();
    if (lookupError) throw new Error(lookupError.message);
    if (taken && taken.id !== member.id) {
      return NextResponse.json({ error: "That username is already taken" }, { status: 409 });
    }

    const { error: updateError } = await service
      .from("community_members")
      .update({ username, updated_at: new Date().toISOString() })
      .eq("id", member.id)
      .eq("user_id", user.id);
    if (updateError) {
      if (updateError.code === "23505") {
        return NextResponse.json({ error: "That username is already taken" }, { status: 409 });
      }
      throw new Error(updateError.message);
    }

    return NextResponse.json({ username, profileUrl: `/members/${username}` });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.issues[0]?.message || "Invalid username" }, { status: 400 });
    }
    const message = err instanceof Error ? err.message : "Could not update username";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
