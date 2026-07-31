import { NextResponse } from "next/server";
import {
  getContentSite,
  getPublishedMemberGallery,
  getBehindTheScenesGallery,
  listContentAbout,
  listContentDistinctionTypes,
  listContentFaqs,
  listContentMembers,
  listContentPrograms,
} from "@/lib/content-store";
import { createHash } from "crypto";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [members, memberGallery, bts, programs, distinctionTypes, faqs, about, site] =
      await Promise.all([
        listContentMembers(),
        getPublishedMemberGallery(),
        getBehindTheScenesGallery(),
        listContentPrograms(),
        listContentDistinctionTypes(),
        listContentFaqs(),
        listContentAbout(),
        getContentSite(),
      ]);

    const activeMembers = members.filter((m) => m.active);
    const gallery = [...memberGallery, ...bts];
    const payload = {
      members: activeMembers,
      gallery,
      programs,
      distinctionTypes,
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
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load catalog";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
