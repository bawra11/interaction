import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { castGalleryPhotoVote } from "@/lib/content-store";
import { AuthError, requireLinkedMember } from "@/lib/supabase/auth";

const schema = z.object({
  photo_id: z.string().min(1),
  value: z.enum(["up", "down"]),
});

/** Active linked members cast one upvote or one downvote per photo. */
export async function POST(req: NextRequest) {
  try {
    const { user, member } = await requireLinkedMember({ minimumRole: "member" });
    if (!member.active) {
      return NextResponse.json({ error: "Only active members can vote" }, { status: 403 });
    }
    const body = schema.parse(await req.json());
    const photo = await castGalleryPhotoVote(body.photo_id, member.id, body.value, {
      userId: user.id,
    });
    return NextResponse.json({ photo });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    const message = err instanceof Error ? err.message : "Invalid request";
    const status = message.includes("not found") ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
