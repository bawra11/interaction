import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireLinkedMember } from "@/lib/supabase/auth";
import { upsertContentItem } from "@/lib/content-store";
import {
  isMemberOwnedSection,
  sanitizePlacementsForSection,
  withSyncedPublished,
  type GalleryItem,
  type GallerySection,
  type PhotoPlacement,
} from "@/lib/types";

function errorResponse(err: unknown) {
  if (err instanceof AuthError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  if (err instanceof z.ZodError) {
    return NextResponse.json({ error: err.issues[0]?.message || "Invalid request" }, { status: 400 });
  }
  const message = err instanceof Error ? err.message : "Request failed";
  return NextResponse.json({ error: message }, { status: 400 });
}

const photoSchema = z.object({
  id: z.string().min(1),
  section: z.enum(["portfolio", "members", "behind_the_scenes", "hero"]),
  title: z.string(),
  author: z.string(),
  image_url: z.string().url(),
  type: z.enum(["wide", "portrait", "square"]),
  placements: z.array(z.enum(["profile", "gallery", "hero", "behind_the_scenes"])).optional(),
  published: z.boolean().optional(),
  sort_order: z.number().int(),
  caption: z.string().optional(),
  member_id: z.string().min(1),
});

/** Owner upsert for own portfolio photos (no delete / no media replace — admin only). */
export async function PUT(req: NextRequest) {
  try {
    const { member, supabase } = await requireLinkedMember({ minimumRole: "member" });
    const body = photoSchema.parse(await req.json());
    if (body.member_id !== member.id) {
      return NextResponse.json({ error: "You can only manage your own photos" }, { status: 403 });
    }
    if (!isMemberOwnedSection(body.section as GallerySection)) {
      return NextResponse.json({ error: "Invalid photo section" }, { status: 400 });
    }

    const { data: existingRaw, error: existingError } = await supabase
      .from("gallery_items")
      .select("id, image_url, member_id")
      .eq("id", body.id)
      .maybeSingle();
    if (existingError) throw new Error(existingError.message);

    const existing = existingRaw as { id: string; image_url: string; member_id: string | null } | null;

    let imageUrl = body.image_url;
    if (existing) {
      if (existing.member_id !== member.id) {
        return NextResponse.json({ error: "You can only manage your own photos" }, { status: 403 });
      }
      // Media file is immutable after upload for owners.
      if (existing.image_url && body.image_url !== existing.image_url) {
        return NextResponse.json(
          { error: "Media file cannot be changed after upload" },
          { status: 400 },
        );
      }
      imageUrl = existing.image_url || body.image_url;
    }

    const placements = sanitizePlacementsForSection(
      body.section as GallerySection,
      (body.placements ?? []) as PhotoPlacement[],
    );
    const synced = withSyncedPublished({ placements });
    const item: GalleryItem = {
      ...(body as GalleryItem),
      section: body.section as GallerySection,
      image_url: imageUrl,
      author: member.full_name,
      member_id: member.id,
      member_kind: member.kind,
      ...synced,
    };

    const saved = await upsertContentItem("gallery", item);
    return NextResponse.json({ data: saved });
  } catch (err) {
    return errorResponse(err);
  }
}
