import { randomUUID } from "crypto";
import type { GalleryItem, GallerySection, PhotoPlacement } from "@/lib/types";
import {
  DEFAULT_MEMBER_GALLERY_SECTION,
  defaultPlacementsForSection,
  sanitizePlacementsForSection,
  withSyncedPublished,
} from "@/lib/types";
import { resolveDb, type DbOpts, type Sb } from "@/lib/supabase/db";
import type { Database } from "@/lib/supabase/database.types";
import type { MediaAllowedMime, MediaScope } from "@/lib/media/constants";
import { publicMediaUrl } from "@/lib/media/paths";

function titleFromFilename(name: string) {
  return name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim() || "Untitled";
}

function resolvePlacements(
  section: GallerySection,
  input: { placements?: PhotoPlacement[]; published?: boolean },
): PhotoPlacement[] {
  if (input.placements !== undefined) {
    return sanitizePlacementsForSection(section, input.placements);
  }
  // Explicit published:true → all allowed surfaces for that section.
  if (input.published === true) {
    return sanitizePlacementsForSection(section, placementsForPublished(section));
  }
  // Explicit published:false → draft nowhere.
  if (input.published === false) return [];
  // Omitted → product defaults (member: profile+gallery; BTS: empty).
  return defaultPlacementsForSection(section);
}

function placementsForPublished(section: GallerySection): PhotoPlacement[] {
  if (section === "behind_the_scenes") return ["behind_the_scenes", "hero"];
  if (section === "hero") return ["hero"];
  return ["profile", "gallery", "hero"];
}

export async function registerUploadedMedia(
  input: {
    scope: MediaScope;
    storagePath: string;
    mimeType: MediaAllowedMime;
    byteSize: number;
    originalName: string;
    memberId?: string | null;
    uploadedBy?: string | null;
    title?: string;
    caption?: string;
    imageType?: GalleryItem["type"];
    published?: boolean;
    placements?: PhotoPlacement[];
    author?: string;
  },
  opts?: DbOpts,
) {
  // Prefer caller session (RLS owner/admin). Service only when explicitly requested
  // (e.g. admin writing another member's folder when session policies are insufficient).
  const client = await resolveDb(opts);
  const publicUrl = publicMediaUrl(input.storagePath);
  const title = input.title?.trim() || titleFromFilename(input.originalName);

  if (input.scope === "members") {
    if (!input.memberId) throw new Error("memberId required for member media");
    return registerMemberMedia(client, { ...input, memberId: input.memberId, publicUrl, title });
  }

  return registerBtsMedia(client, { ...input, publicUrl, title });
}

async function nextSortOrder(client: Sb, memberId: string | null, section: GallerySection) {
  let query = client.from("gallery_items").select("sort_order").eq("section", section);
  query = memberId ? query.eq("member_id", memberId) : query.is("member_id", null);
  const { data } = await query.order("sort_order", { ascending: false }).limit(1).maybeSingle();
  return (data?.sort_order ?? 0) + 1;
}

async function registerMemberMedia(
  client: Sb,
  input: {
    memberId: string;
    storagePath: string;
    publicUrl: string;
    mimeType: MediaAllowedMime;
    byteSize: number;
    originalName: string;
    uploadedBy?: string | null;
    title: string;
    caption?: string;
    imageType?: GalleryItem["type"];
    published?: boolean;
    placements?: PhotoPlacement[];
    author?: string;
  },
) {
  const { data: member, error: memberError } = await client
    .from("community_members")
    .select("id, full_name")
    .eq("id", input.memberId)
    .maybeSingle();
  if (memberError) throw new Error(memberError.message);
  if (!member) throw new Error("Member not found");

  const galleryId = `gi-${randomUUID().slice(0, 12)}`;
  const sortOrder = await nextSortOrder(client, member.id, DEFAULT_MEMBER_GALLERY_SECTION);
  const placements = resolvePlacements(DEFAULT_MEMBER_GALLERY_SECTION, input);
  const synced = withSyncedPublished({ placements });
  const galleryRow: Database["public"]["Tables"]["gallery_items"]["Insert"] = {
    id: galleryId,
    section: DEFAULT_MEMBER_GALLERY_SECTION,
    title: input.title,
    author: input.author?.trim() || member.full_name,
    image_url: input.publicUrl,
    type: input.imageType ?? "wide",
    placements: synced.placements,
    published: synced.published,
    sort_order: sortOrder,
    caption: input.caption?.trim() || input.title,
    member_id: member.id,
  };

  const { error: galleryError } = await client.from("gallery_items").insert(galleryRow);
  if (galleryError) throw new Error(galleryError.message);

  const assetRow: Database["public"]["Tables"]["member_media_assets"]["Insert"] = {
    scope: "members",
    member_id: member.id,
    storage_path: input.storagePath,
    public_url: input.publicUrl,
    original_name: input.originalName,
    mime_type: input.mimeType,
    byte_size: input.byteSize,
    gallery_item_id: galleryId,
    uploaded_by: input.uploadedBy ?? null,
  };

  const { data: asset, error: assetError } = await client
    .from("member_media_assets")
    .insert(assetRow)
    .select("*")
    .single();
  if (assetError) throw new Error(assetError.message);

  return { asset, galleryItemId: galleryId, publicUrl: input.publicUrl };
}

async function registerBtsMedia(
  client: Sb,
  input: {
    storagePath: string;
    publicUrl: string;
    mimeType: MediaAllowedMime;
    byteSize: number;
    originalName: string;
    uploadedBy?: string | null;
    title: string;
    caption?: string;
    imageType?: GalleryItem["type"];
    published?: boolean;
    placements?: PhotoPlacement[];
    author?: string;
  },
) {
  const galleryId = `gi-${randomUUID().slice(0, 12)}`;
  const sortOrder = await nextSortOrder(client, null, "behind_the_scenes");
  const placements = resolvePlacements("behind_the_scenes", {
    placements: input.placements,
    published: input.published,
  });
  const synced = withSyncedPublished({ placements });
  const galleryRow: Database["public"]["Tables"]["gallery_items"]["Insert"] = {
    id: galleryId,
    section: "behind_the_scenes",
    title: input.title,
    author: input.author?.trim() || "IVAF",
    image_url: input.publicUrl,
    type: input.imageType ?? "wide",
    placements: synced.placements,
    published: synced.published,
    sort_order: sortOrder,
    caption: input.caption?.trim() || input.title,
    member_id: null,
  };

  const { error: galleryError } = await client.from("gallery_items").insert(galleryRow);
  if (galleryError) throw new Error(galleryError.message);

  const assetRow: Database["public"]["Tables"]["member_media_assets"]["Insert"] = {
    scope: "bts",
    member_id: null,
    storage_path: input.storagePath,
    public_url: input.publicUrl,
    original_name: input.originalName,
    mime_type: input.mimeType,
    byte_size: input.byteSize,
    gallery_item_id: galleryId,
    uploaded_by: input.uploadedBy ?? null,
  };

  const { data: asset, error: assetError } = await client
    .from("member_media_assets")
    .insert(assetRow)
    .select("*")
    .single();
  if (assetError) throw new Error(assetError.message);

  return { asset, galleryItemId: galleryId, publicUrl: input.publicUrl };
}
