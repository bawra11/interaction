import { NextResponse } from "next/server";
import { AuthError, requireLinkedMember } from "@/lib/supabase/auth";
import { getMemberPhotos } from "@/lib/content-store";

/** Member portfolio photos + upload folder hint (Storage path, not Drive). */
export async function GET() {
  try {
    const { member } = await requireLinkedMember();
    const photos = await getMemberPhotos(member.id, { includeUnpublished: true });
    return NextResponse.json({
      folder: {
        path: `members/${member.username}/`,
        username: member.username,
      },
      photos,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const message = err instanceof Error ? err.message : "Could not load media folder";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
