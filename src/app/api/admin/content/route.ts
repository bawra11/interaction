import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import type { ContentCollection } from "@/lib/types";
import {
  createContentItem,
  deleteContentItem,
  getContentSite,
  listContent,
  reorderContentItems,
  saveContentSite,
  upsertContentItem,
} from "@/lib/content-store";
import { AuthError, requireAdmin } from "@/lib/supabase/auth";

const COLLECTIONS = [
  "members",
  "gallery",
  "programs",
  "distinctionTypes",
  "faqs",
  "about",
  "site",
] as const satisfies ContentCollection[];

const REORDERABLE = [
  "members",
  "gallery",
  "programs",
  "distinctionTypes",
  "faqs",
  "about",
] as const;

function parseCollection(value: string | null): ContentCollection | null {
  if (!value) return null;
  return (COLLECTIONS as readonly string[]).includes(value) ? (value as ContentCollection) : null;
}

function authErrorResponse(err: unknown) {
  if (err instanceof AuthError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  const message = err instanceof Error ? err.message : "Request failed";
  return NextResponse.json({ error: message }, { status: 400 });
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin();
    const collection = parseCollection(req.nextUrl.searchParams.get("collection"));
    if (!collection) {
      return NextResponse.json({ error: "Invalid or missing collection" }, { status: 400 });
    }
    const data = await listContent(collection);
    return NextResponse.json({ collection, data });
  } catch (err) {
    return authErrorResponse(err);
  }
}

const upsertSchema = z.object({
  collection: z.enum(COLLECTIONS),
  item: z.record(z.unknown()),
});

const reorderSchema = z.object({
  action: z.literal("reorder"),
  collection: z.enum(REORDERABLE),
  orderedIds: z.array(z.string()).min(1),
});

export async function PUT(req: NextRequest) {
  try {
    await requireAdmin();
    const raw = await req.json();
    if (raw?.action === "reorder") {
      const body = reorderSchema.parse(raw);
      const data = await reorderContentItems(body.collection, body.orderedIds);
      return NextResponse.json({ collection: body.collection, data });
    }
    const body = upsertSchema.parse(raw);
    if (body.collection === "site") {
      const site = await saveContentSite(body.item as unknown as Parameters<typeof saveContentSite>[0]);
      return NextResponse.json({ collection: "site", data: site });
    }
    if (!body.item.id || typeof body.item.id !== "string") {
      return NextResponse.json({ error: "item.id is required" }, { status: 400 });
    }
    const saved = await upsertContentItem(
      body.collection,
      body.item as unknown as Parameters<typeof upsertContentItem>[1],
    );
    return NextResponse.json({ collection: body.collection, data: saved });
  } catch (err) {
    return authErrorResponse(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const body = upsertSchema.parse(await req.json());
    if (body.collection === "site") {
      return NextResponse.json({ error: "Use PUT for site" }, { status: 400 });
    }
    const created = await createContentItem(
      body.collection,
      body.item as unknown as Parameters<typeof createContentItem>[1],
    );
    return NextResponse.json({ collection: body.collection, data: created }, { status: 201 });
  } catch (err) {
    return authErrorResponse(err);
  }
}

const deleteSchema = z.object({
  collection: z.enum([
    "members",
    "gallery",
    "programs",
    "distinctionTypes",
    "faqs",
    "about",
  ] as const),
  id: z.string().min(1),
});

export async function DELETE(req: NextRequest) {
  try {
    await requireAdmin();
    const body = deleteSchema.parse(await req.json());
    const ok = await deleteContentItem(body.collection, body.id);
    if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return authErrorResponse(err);
  }
}

export async function HEAD() {
  await getContentSite();
  return new NextResponse(null, { status: 200 });
}
