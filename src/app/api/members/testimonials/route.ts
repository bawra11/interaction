import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, requireMinimumRole } from "@/lib/supabase/auth";
import { createServiceClient, isServiceRoleConfigured } from "@/lib/supabase/admin";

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

const postSchema = z.object({
  /** Portfolio member receiving the testimonial. */
  member_id: z.string().min(1),
  quote: z.string().trim().min(8, "Write a short quote (at least 8 characters)").max(600),
});

/** Load whether the signed-in member already left a quote on this portfolio (one max). */
export async function GET(req: NextRequest) {
  try {
    const { user } = await requireMinimumRole("member");
    if (!isServiceRoleConfigured()) {
      return NextResponse.json({ error: "Supabase service role is not configured" }, { status: 503 });
    }
    const memberId = req.nextUrl.searchParams.get("member_id")?.trim();
    if (!memberId) {
      return NextResponse.json({ error: "member_id is required" }, { status: 400 });
    }
    const service = createServiceClient();
    const { data: author, error: authorError } = await service
      .from("community_members")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (authorError) throw new Error(authorError.message);
    if (!author) {
      return NextResponse.json({ author_member_id: null, mine: null });
    }

    const { data: mine, error } = await service
      .from("member_testimonials")
      .select("id, quote")
      .eq("member_id", memberId)
      .eq("from_member_id", author.id)
      .maybeSingle();
    if (error) throw new Error(error.message);

    return NextResponse.json({
      author_member_id: author.id,
      mine: mine ? { id: mine.id, quote: mine.quote } : null,
    });
  } catch (err) {
    return errorResponse(err);
  }
}

/** Linked members leave a quote on another member’s portfolio (not their own). One per author→portfolio. */
export async function POST(req: NextRequest) {
  try {
    const { user } = await requireMinimumRole("member");
    if (!isServiceRoleConfigured()) {
      return NextResponse.json({ error: "Supabase service role is not configured" }, { status: 503 });
    }
    const body = postSchema.parse(await req.json());
    const service = createServiceClient();

    const { data: author, error: authorError } = await service
      .from("community_members")
      .select("id")
      .eq("user_id", user.id)
      .maybeSingle();
    if (authorError) throw new Error(authorError.message);
    if (!author) {
      return NextResponse.json(
        { error: "Claim a username on Profile before leaving a testimonial" },
        { status: 400 },
      );
    }
    if (author.id === body.member_id) {
      return NextResponse.json({ error: "You cannot add a testimonial to your own portfolio" }, { status: 400 });
    }

    const { data: target, error: targetError } = await service
      .from("community_members")
      .select("id, active")
      .eq("id", body.member_id)
      .maybeSingle();
    if (targetError) throw new Error(targetError.message);
    if (!target?.active) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    const quote = body.quote.trim();
    const { data: existing, error: existingError } = await service
      .from("member_testimonials")
      .select("id")
      .eq("member_id", body.member_id)
      .eq("from_member_id", author.id)
      .maybeSingle();
    if (existingError) throw new Error(existingError.message);

    if (existing) {
      const { error } = await service
        .from("member_testimonials")
        .update({ quote })
        .eq("id", existing.id);
      if (error) throw new Error(error.message);
      return NextResponse.json({
        ok: true,
        id: existing.id,
        updated: true,
        message: "Your testimonial was updated. Only one is allowed per member.",
      });
    }

    const id = `mt-${body.member_id.slice(0, 8)}-${author.id.slice(0, 8)}-${Date.now().toString(36)}`;
    const { error } = await service.from("member_testimonials").insert({
      id,
      member_id: body.member_id,
      from_member_id: author.id,
      quote,
      sort_order: 9999,
      visible: true,
    });
    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "You already left a testimonial for this member. Update your existing quote instead." },
          { status: 409 },
        );
      }
      throw new Error(error.message);
    }

    return NextResponse.json({
      ok: true,
      id,
      updated: false,
      message: "Testimonial published. You can edit it later — only one per member.",
    });
  } catch (err) {
    return errorResponse(err);
  }
}

const patchSchema = z.object({
  testimonial_id: z.string().min(1),
  visible: z.boolean(),
});

/** Portfolio owner (or admin via admin route) toggles public visibility. */
export async function PATCH(req: NextRequest) {
  try {
    const { user, profile } = await requireMinimumRole("member");
    if (!isServiceRoleConfigured()) {
      return NextResponse.json({ error: "Supabase service role is not configured" }, { status: 503 });
    }
    const body = patchSchema.parse(await req.json());
    const service = createServiceClient();

    const { data: row, error: rowError } = await service
      .from("member_testimonials")
      .select("id, member_id")
      .eq("id", body.testimonial_id)
      .maybeSingle();
    if (rowError) throw new Error(rowError.message);
    if (!row) return NextResponse.json({ error: "Testimonial not found" }, { status: 404 });

    const isAdmin = profile.role === "admin";
    if (!isAdmin) {
      const { data: owned, error: ownedError } = await service
        .from("community_members")
        .select("id")
        .eq("id", row.member_id)
        .eq("user_id", user.id)
        .maybeSingle();
      if (ownedError) throw new Error(ownedError.message);
      if (!owned) {
        return NextResponse.json({ error: "Only the portfolio owner can change this" }, { status: 403 });
      }
    }

    const { error } = await service
      .from("member_testimonials")
      .update({ visible: body.visible })
      .eq("id", body.testimonial_id);
    if (error) throw new Error(error.message);

    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
