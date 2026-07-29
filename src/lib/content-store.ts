import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { unstable_noStore as noStore } from "next/cache";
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
import {
  coerceDistinctionTags,
  deriveMemberKindFromDistinctions,
  distinctionTypeToTag,
  isMemberOwnedSection,
  derivePhotoVoteCounts,
  withMemberPhotoVote,
} from "@/lib/types";
import type { PhotoVoteValue } from "@/lib/types";
import { IMAGES } from "@/lib/content/images";
import {
  ABOUT_ACCORDION,
  BTS_GALLERY,
  COMMUNITY_MEMBERS,
  DISTINCTION_TYPES,
  FAQS,
  HERO_IMAGES,
  PHOTO_CREDITS,
  PORTFOLIO_ITEMS,
  PROGRAMS,
  SITE,
} from "@/lib/data/seed";

const DISTINCTION_ID_TO_TAG: Record<string, string> = Object.fromEntries(
  DISTINCTION_TYPES.map((d) => [d.id, distinctionTypeToTag(d)]),
);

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
  const distinctions = coerceDistinctionTags(m, DISTINCTION_ID_TO_TAG);
  const kind = deriveMemberKindFromDistinctions(m.kind, distinctions);
  const legacy = m as CommunityMember & {
    distinction_type_id?: string;
    distinction_type_ids?: string[];
  };
  const {
    distinction_type_id: _legacyId,
    distinction_type_ids: _legacyIds,
    ...rest
  } = legacy;
  return {
    ...rest,
    kind,
    active: m.active ?? true,
    sort_order: m.sort_order ?? index + 1,
    testimonials: m.testimonials ?? [],
    distinctions,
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
  let kind = p.kind;
  let event_category = p.event_category;

  // Legacy: monthly critique lived under events — migrate to Sessions.
  if (
    (p.id === "event-critique" || p.slug === "monthly-critique") &&
    kind === "event"
  ) {
    kind = "session";
    event_category = undefined;
  }

  if (kind === "event" && !event_category) {
    event_category =
      p.id === "event-faces" || /exhibition/i.test(p.title) ? "exhibition" : "other";
  }

  if (kind !== "event") {
    event_category = undefined;
  }

  return {
    ...p,
    id: kind === "session" && p.id === "event-critique" ? "session-critique" : p.id,
    kind,
    event_category,
    active: p.active ?? true,
    sort_order: p.sort_order ?? index + 1,
    features: p.features ?? [],
  };
}

/** Ensure seed programs (new Sessions, etc.) appear even if .data was written earlier. */
function mergeSeedPrograms(existing: Program[]): Program[] {
  const byId = new Map(existing.map((p) => [p.id, p]));
  const bySlug = new Map(existing.map((p) => [p.slug, p]));

  for (const seed of PROGRAMS) {
    if (byId.has(seed.id)) continue;
    // Old critique id may already exist under a different id after normalize
    if (seed.slug === "monthly-critique" && bySlug.has(seed.slug)) continue;
    byId.set(seed.id, seed);
  }

  // Drop obsolete event-critique if session-critique present
  if (byId.has("session-critique")) {
    byId.delete("event-critique");
  }

  // Removed from public Programs catalog
  byId.delete("session-critique");
  byId.delete("session-curation");
  byId.delete("event-critique");
  for (const [id, p] of byId) {
    if (p.slug === "monthly-critique" || p.slug === "exhibition-curation") {
      byId.delete(id);
    }
  }

  return Array.from(byId.values());
}

function mergeSeedGallery(existing: GalleryItem[]): GalleryItem[] {
  const byId = new Map(existing.map((g) => [g.id, g]));
  for (const seed of [...PORTFOLIO_ITEMS, ...BTS_GALLERY]) {
    if (!byId.has(seed.id)) byId.set(seed.id, seed);
  }
  return Array.from(byId.values());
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
  noStore();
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
    const migrated = mergeSeedPrograms(
      (existing as Program[]).map((p, i) => normalizeProgram(p, i)),
    ).sort(bySortOrder);
    // Persist migrations so admin JSON stays aligned with product IA.
    await writeJson(file, migrated);
    return migrated as (typeof SEED)[K];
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
    const merged = mergeSeedGallery(
      (existing as GalleryItem[]).map((g) => normalizeGalleryItem(g, members)),
    );
    const normalized = merged
      .map((g) => normalizeGalleryItem(g, members))
      .sort(bySortOrder);
    await writeJson(file, normalized);
    return normalized as (typeof SEED)[K];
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
  noStore();
  return readJson<SiteInfo>("content-site.json", SITE);
}

/** Public readers — always prefer these over seed constants on live pages. */
export async function getPublicMembers() {
  const members = await listContentMembers();
  return members.filter((m) => m.active).sort(bySortOrder);
}

export async function getCommunityMember(slugOrId: string, opts?: { includeInactive?: boolean }) {
  const members = await listContentMembers();
  const member = members.find((m) => m.slug === slugOrId || m.id === slugOrId);
  if (!member) return undefined;
  if (!opts?.includeInactive && !member.active) return undefined;
  return member;
}

export async function getMemberPhotos(memberId: string) {
  const gallery = await listContentGallery();
  return gallery.filter(
    (i) => i.member_id === memberId && i.published && isMemberOwnedSection(i.section),
  );
}

export async function getPublishedMemberGallery() {
  const gallery = await listContentGallery();
  return gallery.filter((i) => i.published && isMemberOwnedSection(i.section));
}

export async function getBehindTheScenesGallery() {
  const gallery = await listContentGallery();
  return gallery.filter((i) => i.section === "behind_the_scenes" && i.published).sort(bySortOrder);
}

export async function getActivePrograms(kind?: Program["kind"]) {
  const programs = await listContentPrograms();
  return programs.filter((p) => p.active && (!kind || p.kind === kind));
}

export async function getProgramById(id: string) {
  const programs = await listContentPrograms();
  return programs.find((p) => p.id === id) ?? null;
}

export async function getProgramBySlug(kind: Program["kind"], slug: string) {
  const programs = await listContentPrograms();
  return programs.find((p) => p.kind === kind && p.slug === slug && p.active) ?? null;
}

export async function getActiveDistinctionTypes() {
  const types = await listContentDistinctionTypes();
  return types.filter((t) => t.active);
}

export async function getDistinctionTypeById(id: string) {
  const types = await listContentDistinctionTypes();
  return types.find((t) => t.id === id) ?? null;
}

export async function getHeroPhotoPool() {
  const gallery = await listContentGallery();
  return Array.from(
    new Set([...HERO_IMAGES, ...gallery.map((i) => i.image_url)]),
  ).filter((src) => !/award|logo/i.test(src));
}

export async function getPhotoCreditsMap() {
  const gallery = await listContentGallery();
  const fromGallery = Object.fromEntries(
    gallery.map((item) => [item.image_url, { title: item.title, author: item.author }]),
  );
  return { ...PHOTO_CREDITS, ...fromGallery };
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
