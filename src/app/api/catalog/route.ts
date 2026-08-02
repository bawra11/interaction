import { NextResponse } from "next/server";
import {
  getContentSite,
  getPublishedMemberGallery,
  getBehindTheScenesGallery,
  listContentAbout,
  listContentFaqs,
  listContentMembers,
  listContentPrograms,
} from "@/lib/content-store";
import { createHash } from "crypto";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const publicDb = { anon: true } as const;
    const [members, memberGallery, bts, programs, faqs, about, site] = await Promise.all([
      listContentMembers(publicDb),
      getPublishedMemberGallery(publicDb),
      getBehindTheScenesGallery(publicDb),
      listContentPrograms(publicDb),
      listContentFaqs(publicDb),
      listContentAbout(publicDb),
      getContentSite(publicDb),
    ]);

    const activeMembers = members
      .filter((m) => m.active)
      .map((m) => ({
        ...m,
        testimonials: (m.testimonials ?? []).filter((t) => t.visible !== false),
        distinctions: [],
        distinction_type_ids: [],
        external_distinctions: [],
      }));
    const gallery = [...memberGallery, ...bts];
    const payload = {
      members: activeMembers,
      gallery,
      programs,
      faqs,
      about,
      site,
    };
    const version = createHash("sha256").update(JSON.stringify(payload)).digest("hex").slice(0, 16);

    return NextResponse.json({
      version,
      fetchedAt: new Date().toISOString(),
      ...payload,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Catalog failed" },
      { status: 500 },
    );
  }
}
