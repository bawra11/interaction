import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "crypto";
import { listApplications, saveApplication, updateApplication } from "@/lib/store";
import {
  createContentItem,
  listContentDistinctionTypes,
  listContentMembers,
} from "@/lib/content-store";
import type { CommunityMember } from "@/lib/types";

export async function GET() {
  const apps = await listApplications();
  return NextResponse.json({ applications: apps });
}

const createDraftSchema = z.object({
  distinction_type_id: z.string().optional(),
  full_name: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json().catch(() => ({}));

    if (raw?.action === "generate_awaiting_members") {
      const result = await generateAwaitingMembers();
      return NextResponse.json(result);
    }

    const body = createDraftSchema.parse(raw);
    const types = await listContentDistinctionTypes();
    const dtype =
      types.find((d) => d.id === body.distinction_type_id && d.active) ??
      types.find((d) => d.active) ??
      types[0];
    if (!dtype) {
      return NextResponse.json({ error: "No distinction types available" }, { status: 400 });
    }

    const app = await saveApplication({
      distinction_type_id: dtype.id,
      full_name: body.full_name?.trim() || "Draft applicant",
      email: body.email?.trim() || "draft@example.com",
      phone: body.phone?.trim() || "",
      image_urls: dtype.certificate_url ? [dtype.certificate_url] : [],
      status: "draft",
      payment_status: "pending",
      locked_preview: false,
    });

    return NextResponse.json({ application: app }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

function slugify(name: string) {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "member"
  );
}

/**
 * Create distinguished CommunityMember rows for applicants awaiting in a
 * distinction type (applied / paid / certified) who do not already have a member.
 * Paid/applied → inactive (admin-only). Certified → active.
 */
async function generateAwaitingMembers() {
  const apps = await listApplications();
  const members = await listContentMembers();
  const byName = new Map(members.map((m) => [m.full_name.trim().toLowerCase(), m]));

  const awaiting = apps.filter((a) =>
    a.status === "applied" || a.status === "paid" || a.status === "certified",
  );

  const created: CommunityMember[] = [];
  const skipped: { application_id: string; reason: string }[] = [];

  for (const app of awaiting) {
    const key = app.full_name.trim().toLowerCase();
    if (!key || key === "draft applicant") {
      skipped.push({ application_id: app.id, reason: "placeholder draft name" });
      continue;
    }
    if (byName.has(key)) {
      skipped.push({ application_id: app.id, reason: "member already exists" });
      continue;
    }

    const types = await listContentDistinctionTypes();
    const avatar =
      app.image_urls.find(Boolean) ??
      types.find((d) => d.id === app.distinction_type_id)?.badge_url;
    const dtype = types.find((d) => d.id === app.distinction_type_id);
    const distinctionTag = dtype
      ? dtype.name.replace(/\s*Distinction$/i, "").trim() || dtype.slug.toUpperCase()
      : undefined;
    const member = await createContentItem("members", {
      id: `cm-app-${app.id.slice(0, 8)}`,
      slug: `${slugify(app.full_name)}-${randomUUID().slice(0, 4)}`,
      kind: "distinguished",
      full_name: app.full_name.trim(),
      bio: app.bio ?? "",
      avatar_url: avatar,
      location: app.address || "Kolkata",
      active: app.status === "certified",
      sort_order: members.length + created.length + 1,
      distinctions: distinctionTag ? [distinctionTag] : [],
      testimonials: [],
    } satisfies Omit<CommunityMember, "id"> & { id: string });

    byName.set(key, member);
    created.push(member);
  }

  return {
    created_count: created.length,
    skipped_count: skipped.length,
    created,
    skipped,
    awaiting_count: awaiting.length,
  };
}

const patchSchema = z.object({
  id: z.string(),
  status: z.enum(["draft", "applied", "paid", "certified"]).optional(),
  payment_status: z.enum(["pending", "paid", "failed", "skipped", "refunded"]).optional(),
  locked_preview: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    const body = patchSchema.parse(await req.json());
    const patch: Record<string, unknown> = { ...body };
    delete patch.id;
    if (body.status === "certified") {
      patch.certified_at = new Date().toISOString();
      patch.locked_preview = false;
      patch.payment_status = "paid";
    }
    if (body.status === "paid") {
      patch.payment_status = "paid";
    }
    const updated = await updateApplication(body.id, patch);
    if (!updated) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ application: updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
