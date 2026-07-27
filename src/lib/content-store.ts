import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import type {
  AboutAccordionItem,
  CommunityMember,
  ContentCollection,
  DistinctionType,
  FaqItem,
  GalleryItem,
  Program,
  SiteInfo,
} from "@/lib/types";
import { isMemberOwnedSection, derivePhotoVoteCounts, withMemberPhotoVote } from "@/lib/types";
import type { PhotoVoteValue } from "@/lib/types";
import { IMAGES } from "@/lib/content/images";
import {
  ABOUT_ACCORDION,
  BTS_GALLERY,
  COMMUNITY_MEMBERS,
  DISTINCTION_TYPES,
  FAQS,
  PORTFOLIO_ITEMS,
  PROGRAMS,
  SITE,
} from "@/lib/data/seed";

const DATA_DIR = path.join(process.cwd(), ".data");

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  await ensureDir();
  const full = path.join(DATA_DIR, file);
  try {
    const raw = await fs.readFile(full, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson<T>(file: string, data: T) {
  await ensureDir();
  await fs.writeFile(path.join(DATA_DIR, file), JSON.stringify(data, null, 2), "utf8");
}

const FILES: Record<Exclude<ContentCollection, "site">, string> = {
  members: "content-members.json",
  gallery: "content-gallery.json",
  programs: "content-programs.json",
  distinctionTypes: "content-distinction-types.json",
  faqs: "content-faqs.json",
  about: "content-about.json",
};

function normalizeMember(m: CommunityMember, index = 0): CommunityMember {
  return {
    ...m,
    active: m.active ?? true,
    sort_order: m.sort_order ?? index + 1,
    testimonials: m.testimonials ?? [],
    distinction_type_id: m.kind === "distinguished" ? m.distinction_type_id : undefined,
  };
}

function normalizeDistinctionType(d: DistinctionType, index = 0): DistinctionType {
  return {
    ...d,
    format: d.format ?? "",
    certificate_url: d.certificate_url ?? IMAGES.award,
    badge_url: d.badge_url ?? IMAGES.logo,
    criteria: d.criteria ?? [],
    rewards: d.rewards ?? [],
    active: d.active ?? true,
    sort_order: d.sort_order ?? index + 1,
  };
}

function normalizeProgram(p: Program, index = 0): Program {
  return { ...p, active: p.active ?? true, sort_order: p.sort_order ?? index + 1, features: p.features ?? [] };
}

function normalizeFaq(f: FaqItem, index = 0): FaqItem {
  return { ...f, sort_order: f.sort_order ?? index + 1 };
}

function normalizeAbout(a: AboutAccordionItem, index = 0): AboutAccordionItem {
  return { ...a, sort_order: a.sort_order ?? index + 1 };
}

function bySortOrder<T extends { sort_order: number }>(a: T, b: T) {
  return a.sort_order - b.sort_order;
}

function normalizeGalleryItem(item: GalleryItem, members: CommunityMember[]): GalleryItem {
  if (!isMemberOwnedSection(item.section)) {
    return {
      ...item,
      member_id: undefined,
      member_kind: undefined,
      votes: undefined,
      upvotes: undefined,
      downvotes: undefined,
    };
  }
  const linked = members.find((m) => m.id === item.member_id);
  const votes = item.votes ?? [];
  const counts = derivePhotoVoteCounts(votes);
  return {
    ...item,
    caption: item.caption ?? item.title,
    author: linked?.full_name ?? item.author,
    member_kind: linked?.kind ?? item.member_kind,
    votes,
    upvotes: counts.upvotes,
    downvotes: counts.downvotes,
  };
}

const SEED: {
  members: CommunityMember[];
  gallery: GalleryItem[];
  programs: Program[];
  distinctionTypes: DistinctionType[];
  faqs: FaqItem[];
  about: AboutAccordionItem[];
} = {
  members: COMMUNITY_MEMBERS,
  gallery: [...PORTFOLIO_ITEMS, ...BTS_GALLERY],
  programs: PROGRAMS,
  distinctionTypes: DISTINCTION_TYPES,
  faqs: FAQS,
  about: ABOUT_ACCORDION,
};

async function listCollection<K extends Exclude<ContentCollection, "site">>(
  collection: K,
): Promise<(typeof SEED)[K]> {
  const file = FILES[collection];
  const existing = await readJson<(typeof SEED)[K] | null>(file, null);
  if (!existing) {
    await writeJson(file, SEED[collection]);
    return SEED[collection];
  }
  if (collection === "members") {
    return (existing as CommunityMember[])
      .map((m, i) => normalizeMember(m, i))
      .sort(bySortOrder) as (typeof SEED)[K];
  }
  if (collection === "distinctionTypes") {
    return (existing as DistinctionType[])
      .map((d, i) => normalizeDistinctionType(d, i))
      .sort(bySortOrder) as (typeof SEED)[K];
  }
  if (collection === "programs") {
    return (existing as Program[])
      .map((p, i) => normalizeProgram(p, i))
      .sort(bySortOrder) as (typeof SEED)[K];
  }
  if (collection === "faqs") {
    return (existing as FaqItem[]).map((f, i) => normalizeFaq(f, i)).sort(bySortOrder) as (typeof SEED)[K];
  }
  if (collection === "about") {
    return (existing as AboutAccordionItem[])
      .map((a, i) => normalizeAbout(a, i))
      .sort(bySortOrder) as (typeof SEED)[K];
  }
  if (collection === "gallery") {
    const members = await listCollection("members");
    return (existing as GalleryItem[])
      .map((g) => normalizeGalleryItem(g, members))
      .sort(bySortOrder) as (typeof SEED)[K];
  }
  return existing;
}

async function saveCollection<K extends Exclude<ContentCollection, "site">>(
  collection: K,
  items: (typeof SEED)[K],
) {
  await writeJson(FILES[collection], items);
  return items;
}

export async function listContentMembers() {
  return listCollection("members");
}

export async function listContentGallery() {
  return listCollection("gallery");
}

export async function listContentPrograms() {
  return listCollection("programs");
}

export async function listContentDistinctionTypes() {
  return listCollection("distinctionTypes");
}

export async function listContentFaqs() {
  return listCollection("faqs");
}

export async function listContentAbout() {
  return listCollection("about");
}

export async function getContentSite(): Promise<SiteInfo> {
  return readJson<SiteInfo>("content-site.json", SITE);
}

export async function saveContentSite(site: SiteInfo) {
  await writeJson("content-site.json", site);
  return site;
}

export async function listContent(collection: ContentCollection) {
  if (collection === "site") return getContentSite();
  return listCollection(collection);
}

type ItemMap = {
  members: CommunityMember;
  gallery: GalleryItem;
  programs: Program;
  distinctionTypes: DistinctionType;
  faqs: FaqItem;
  about: AboutAccordionItem;
};

export async function upsertContentItem<K extends Exclude<ContentCollection, "site">>(
  collection: K,
  item: ItemMap[K],
) {
  if (collection === "members") {
    const member = normalizeMember(item as CommunityMember);
    const items = await listCollection("members");
    const idx = items.findIndex((i) => i.id === member.id);
    if (idx === -1) items.push(member);
    else items[idx] = member;
    await saveCollection("members", items);

    // Keep linked gallery author + kind in sync with parent member
    const gallery = await listCollection("gallery");
    let galleryChanged = false;
    const nextGallery = gallery.map((g) => {
      if (g.member_id !== member.id) return g;
      galleryChanged = true;
      return {
        ...g,
        author: member.full_name,
        member_kind: member.kind,
      };
    });
    if (galleryChanged) await saveCollection("gallery", nextGallery);
    return member as ItemMap[K];
  }

  if (collection === "gallery") {
    const members = await listCollection("members");
    const normalized = normalizeGalleryItem(item as GalleryItem, members);
    const items = await listCollection("gallery");
    const idx = items.findIndex((i) => i.id === normalized.id);
    if (idx === -1) items.push(normalized);
    else items[idx] = normalized;
    await saveCollection("gallery", items);
    return normalized as ItemMap[K];
  }

  const items = await listCollection(collection);
  const idx = items.findIndex((i) => i.id === (item as { id: string }).id);
  if (idx === -1) {
    (items as ItemMap[K][]).push(item);
  } else {
    items[idx] = item;
  }
  await saveCollection(collection, items);
  return item;
}

export async function createContentItem<K extends Exclude<ContentCollection, "site">>(
  collection: K,
  input: Omit<ItemMap[K], "id"> & { id?: string },
) {
  const item = { ...input, id: input.id ?? randomUUID() } as ItemMap[K];
  return upsertContentItem(collection, item);
}

export async function deleteContentItem(
  collection: Exclude<ContentCollection, "site">,
  id: string,
) {
  const items = await listCollection(collection);
  const next = items.filter((i) => i.id !== id);
  if (next.length !== items.length) {
    await saveCollection(collection, next as typeof items);
    return true;
  }
  return false;
}

/** Persist UI list/grid order for a content collection. */
export async function reorderContentItems(
  collection: Exclude<ContentCollection, "site">,
  orderedIds: string[],
) {
  const items = (await listCollection(collection)) as Array<{ id: string; sort_order: number }>;
  const byId = new Map(items.map((i) => [i.id, i]));
  const ordered: typeof items = [];
  for (const [index, id] of orderedIds.entries()) {
    const item = byId.get(id);
    if (!item) continue;
    ordered.push({ ...item, sort_order: index + 1 });
    byId.delete(id);
  }
  for (const leftover of byId.values()) {
    ordered.push({ ...leftover, sort_order: ordered.length + 1 });
  }
  await writeJson(FILES[collection], ordered);
  return ordered;
}

/**
 * Cast or switch a member's single vote on a member-owned photo.
 * One upvote XOR one downvote per member per photo. Active members only.
 */
export async function castGalleryPhotoVote(
  photoId: string,
  memberId: string,
  value: PhotoVoteValue,
) {
  const members = await listCollection("members");
  const voter = members.find((m) => m.id === memberId);
  if (!voter) throw new Error("Member not found");
  if (!voter.active) throw new Error("Only active members can vote");

  const gallery = await listCollection("gallery");
  const idx = gallery.findIndex((g) => g.id === photoId);
  if (idx === -1) throw new Error("Photo not found");
  const photo = gallery[idx];
  if (!isMemberOwnedSection(photo.section)) {
    throw new Error("Org photos cannot be voted on");
  }

  const updated = withMemberPhotoVote(photo, memberId, value);
  gallery[idx] = updated;
  await saveCollection("gallery", gallery);
  return updated;
}
