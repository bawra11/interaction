import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireAdmin, requireLinkedMember, requireUser } from "@/lib/supabase/auth";
import { MEDIA_ALLOWED_MIME, MEDIA_MAX_BYTES } from "@/lib/media/constants";
import { mediaPathForScope } from "@/lib/media/paths";
import { registerUploadedMedia } from "@/lib/media/register";
import { createServiceClient, isServiceRoleConfigured } from "@/lib/supabase/admin";
import { randomUUID } from "crypto";

const prepareSchema = z.object({
  scope: z.enum(["members", "bts"]),
  mimeType: z.enum(MEDIA_ALLOWED_MIME),
  byteSize: z.number().int().positive().max(MEDIA_MAX_BYTES),
  originalName: z.string().min(1).max(240),
  memberId: z.string().min(1).optional(),
});

const completeSchema = prepareSchema.extend({
  storagePath: z.string().min(3),
  title: z.string().optional(),
  caption: z.string().optional(),
  published: z.boolean().optional(),
  imageType: z.enum(["wide", "portrait", "square"]).optional(),
});

function errorResponse(err: unknown) {
  if (err instanceof AuthError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  if (err instanceof z.ZodError) {
    return NextResponse.json(
      { error: err.issues[0]?.message || "Invalid request" },
      { status: 400 },
    );
  }
  const message = err instanceof Error ? err.message : "Invalid request";
  return NextResponse.json({ error: message }, { status: 400 });
}

/**
 * Prepare a Storage object path for a direct client upload.
 * Does not proxy file bytes through Next.js.
 */
export async function POST(req: NextRequest) {
  try {
    if (!isServiceRoleConfigured()) {
      return NextResponse.json({ error: "Service role is not configured" }, { status: 503 });
    }

    const body = await req.json();
    const action = typeof body.action === "string" ? body.action : "prepare";

    if (action === "prepare") {
      const input = prepareSchema.parse(body);
      const { user, profile } = await requireUser();
      const isAdmin = profile.role === "admin";

      if (input.scope === "bts") {
        await requireAdmin();
        const storagePath = mediaPathForScope("bts", input.mimeType, { fileId: randomUUID() });
        return NextResponse.json({ storagePath, scope: "bts" });
      }

      let memberId = input.memberId;
      let username: string;

      if (memberId && isAdmin) {
        const service = createServiceClient();
        const { data: member, error } = await service
          .from("community_members")
          .select("id, username")
          .eq("id", memberId)
          .maybeSingle();
        if (error) throw new Error(error.message);
        if (!member) return NextResponse.json({ error: "Member not found" }, { status: 404 });
        username = member.username;
      } else {
        const linked = await requireLinkedMember();
        memberId = linked.member.id;
        username = linked.member.username;
      }

      const storagePath = mediaPathForScope("members", input.mimeType, {
        username,
        fileId: randomUUID(),
      });

      return NextResponse.json({
        storagePath,
        scope: "members",
        memberId,
        username,
        uploadedBy: user.id,
      });
    }

    if (action === "complete") {
      const input = completeSchema.parse(body);
      const { user, profile } = await requireUser();
      const isAdmin = profile.role === "admin";

      if (input.scope === "bts") {
        await requireAdmin();
        if (!input.storagePath.startsWith("bts/")) {
          return NextResponse.json({ error: "Invalid BTS storage path" }, { status: 400 });
        }
        const result = await registerUploadedMedia({
          scope: "bts",
          storagePath: input.storagePath,
          mimeType: input.mimeType,
          byteSize: input.byteSize,
          originalName: input.originalName,
          uploadedBy: user.id,
          title: input.title,
          caption: input.caption,
          published: input.published,
          imageType: input.imageType,
        });
        return NextResponse.json(result, { status: 201 });
      }

      let memberId = input.memberId;
      if (memberId && isAdmin) {
        // admin uploading on behalf of member
      } else {
        const linked = await requireLinkedMember();
        memberId = linked.member.id;
        const expectedPrefix = `members/${linked.member.username}/`;
        if (!input.storagePath.startsWith(expectedPrefix) && !isAdmin) {
          return NextResponse.json({ error: "Storage path does not match member folder" }, { status: 403 });
        }
      }

      if (!memberId) {
        return NextResponse.json({ error: "memberId required" }, { status: 400 });
      }
      if (!input.storagePath.startsWith("members/")) {
        return NextResponse.json({ error: "Invalid member storage path" }, { status: 400 });
      }

      const result = await registerUploadedMedia({
        scope: "members",
        memberId,
        storagePath: input.storagePath,
        mimeType: input.mimeType,
        byteSize: input.byteSize,
        originalName: input.originalName,
        uploadedBy: user.id,
        title: input.title,
        caption: input.caption,
        published: input.published ?? false,
        imageType: input.imageType,
      });
      return NextResponse.json(result, { status: 201 });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err) {
    return errorResponse(err);
  }
}
