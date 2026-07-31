import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireMinimumRole } from "@/lib/supabase/auth";
import { listContentGallery, listContentMembers } from "@/lib/content-store";
import { isMemberOwnedSection } from "@/lib/types";
import { createServiceClient, isServiceRoleConfigured } from "@/lib/supabase/admin";
import { getRequestDb } from "@/lib/supabase/db";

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

/** Own community member profile + photos (drafts included). */
export async function GET() {
  try {
    const { user } = await requireMinimumRole("member");
    if (!isServiceRoleConfigured()) {
      return NextResponse.json({ error: "Supabase service role is not configured" }, { status: 503 });
    }
    const service = createServiceClient();
    const { data: row, error } = await service
      .from("community_members")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!row) {
      return NextResponse.json({ member: null, photos: [] });
    }

    const [members, gallery] = await Promise.all([
      listContentMembers({ service: true }),
      listContentGallery({ service: true }),
    ]);
    const member = members.find((m) => m.id === row.id) ?? null;
    const photos = gallery
      .filter((i) => i.member_id === row.id && isMemberOwnedSection(i.section))
      .sort((a, b) => a.sort_order - b.sort_order);
    return NextResponse.json({ member, photos });
  } catch (err) {
    return errorResponse(err);
  }
}

const patchSchema = z.object({
  full_name: z.string().trim().min(1).max(120).optional(),
  bio: z.string().max(4000).optional(),
  location: z.string().max(120).optional(),
  /** Directory cover from own uploads; empty string clears. */
  avatar_url: z.union([z.string().url(), z.literal("")]).optional(),
});

/** Update safe own-profile fields (not distinctions, active, kind). Cover from own photos OK. */
export async function PATCH(req: NextRequest) {
  try {
    const { user } = await requireMinimumRole("member");
    const body = patchSchema.parse(await req.json());
    if (
      body.full_name === undefined &&
      body.bio === undefined &&
      body.location === undefined &&
      body.avatar_url === undefined
    ) {
      return NextResponse.json({ error: "No changes supplied" }, { status: 400 });
    }

    const updates: {
      updated_at: string;
      full_name?: string;
      bio?: string;
      location?: string | null;
      avatar_url?: string | null;
    } = {
      updated_at: new Date().toISOString(),
    };
    if (body.full_name !== undefined) updates.full_name = body.full_name;
    if (body.bio !== undefined) updates.bio = body.bio;
    if (body.location !== undefined) updates.location = body.location || null;

    const client = await getRequestDb();

    if (body.avatar_url !== undefined) {
      if (!isServiceRoleConfigured()) {
        return NextResponse.json({ error: "Supabase service role is not configured" }, { status: 503 });
      }
      const service = createServiceClient();
      const { data: memberRow, error: memberError } = await service
        .from("community_members")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();
      if (memberError) throw new Error(memberError.message);
      if (!memberRow) {
        return NextResponse.json({ error: "Member profile not found" }, { status: 404 });
      }

      const nextAvatar = body.avatar_url === "" ? null : body.avatar_url;
      if (nextAvatar) {
        const { data: photos, error: photosError } = await service
          .from("gallery_items")
          .select("image_url")
          .eq("member_id", memberRow.id);
        if (photosError) throw new Error(photosError.message);
        const owned = (photos ?? []).some((photo) => photo.image_url === nextAvatar);
        if (!owned) {
          return NextResponse.json(
            { error: "Cover photo must be one of your uploaded photos" },
            { status: 400 },
          );
        }
      }
      updates.avatar_url = nextAvatar;
    }

    // Cover updates use service so they work before/after the owner-cover migration.
    const writer =
      body.avatar_url !== undefined && isServiceRoleConfigured()
        ? createServiceClient()
        : client;

    const { data, error } = await writer
      .from("community_members")
      .update(updates)
      .eq("user_id", user.id)
      .select("id, username, full_name, bio, location, active, avatar_url, kind, sort_order")
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return NextResponse.json({ error: "Member profile not found" }, { status: 404 });

    if (body.full_name !== undefined) {
      await client
        .from("gallery_items")
        .update({ author: body.full_name })
        .eq("member_id", data.id);
    }

    return NextResponse.json({ ok: true, member: data });
  } catch (err) {
    return errorResponse(err);
  }
}
