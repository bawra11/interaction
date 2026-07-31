import { NextRequest, NextResponse } from "next/server";
import { isValidMemberUsername, normalizeMemberUsername } from "@/lib/types";
import { createServiceClient, isServiceRoleConfigured } from "@/lib/supabase/admin";

/** Loose email check — if it fails, treat the identifier as a member username. */
export function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

/**
 * Resolve sign-in / recovery identifier to an auth email.
 * Email-shaped input is returned as-is; otherwise look up `community_members.username`.
 */
export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { identifier?: string };
    const raw = typeof body.identifier === "string" ? body.identifier.trim() : "";
    if (!raw) {
      return NextResponse.json({ error: "Identifier required" }, { status: 400 });
    }

    if (looksLikeEmail(raw)) {
      return NextResponse.json({ email: raw.toLowerCase() });
    }

    if (!isServiceRoleConfigured()) {
      return NextResponse.json({ error: "Service role is not configured" }, { status: 503 });
    }

    const username = normalizeMemberUsername(raw);
    if (!isValidMemberUsername(username)) {
      return NextResponse.json({ error: "Invalid username" }, { status: 400 });
    }

    const service = createServiceClient();
    const { data: member, error } = await service
      .from("community_members")
      .select("user_id")
      .eq("username", username)
      .maybeSingle();
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (!member?.user_id) {
      // Same generic shape as a failed password attempt — do not leak existence.
      return NextResponse.json({ error: "Invalid login credentials" }, { status: 404 });
    }

    const { data: profile, error: profileError } = await service
      .from("profiles")
      .select("email")
      .eq("id", member.user_id)
      .maybeSingle();
    if (profileError) {
      return NextResponse.json({ error: profileError.message }, { status: 400 });
    }
    const email = profile?.email?.trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ error: "Invalid login credentials" }, { status: 404 });
    }

    return NextResponse.json({ email });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Resolve failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
