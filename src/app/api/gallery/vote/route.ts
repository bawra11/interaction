import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { castGalleryPhotoVote } from "@/lib/content-store";

const schema = z.object({
  photo_id: z.string().min(1),
  member_id: z.string().min(1),
  value: z.enum(["up", "down"]),
});

/** Active members cast one upvote or one downvote per photo. */
export async function POST(req: NextRequest) {
  try {
    const body = schema.parse(await req.json());
    const photo = await castGalleryPhotoVote(body.photo_id, body.member_id, body.value);
    return NextResponse.json({ photo });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request";
    const status = message.includes("not found") ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
