import { NextResponse } from "next/server";
import { AuthError, requireMinimumRole } from "@/lib/supabase/auth";
import { getMemberPhotos } from "@/lib/content-store";
import { createServiceClient, isServiceRoleConfigured } from "@/lib/supabase/admin";

/** Member portfolio photos + upload folder hint (Storage path, not Drive). */
export async function GET() {
  try {
    const { user } = await requireMinimumRole("member");
    if (!isServiceRoleConfigured()) {
      return NextResponse.json({ error: "Supabase service role is not configured" }, { status: 503 });
    }
    const service = createServiceClient();
    const { data: member, error } = await service
      .from("community_members")
      .select("id, username, active")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) throw new Error(error.message);

    if (!member) {
      return NextResponse.json({
        folder: null,
        photos: [],
        active: false,
        username: null,
      });
    }

    const photos = await getMemberPhotos(member.id, { includeUnpublished: true });
    return NextResponse.json({
      folder: {
        path: `members/${member.username}/`,
        username: member.username,
      },
      photos,
      active: member.active,
      username: member.username,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const message = err instanceof Error ? err.message : "Could not load media folder";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
