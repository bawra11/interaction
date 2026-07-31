import { randomUUID } from "crypto";
import { unstable_noStore as noStore } from "next/cache";
import type {
  AboutAccordionItem,
  CommunityMember,
  ContentCollection,
  DistinctionType,
  FaqItem,
  GalleryItem,
  MemberTestimonial,
  PhotoVote,
  PhotoVoteValue,
  Program,
  SiteInfo,
} from "@/lib/types";
import {
  coerceDistinctionTags,
  deriveGalleryItemFromMember,
  deriveMemberKindFromDistinctions,
  derivePhotoVoteCounts,
  isMemberOwnedSection,
  isVisibleOn,
  isValidMemberUsername,
  normalizeMemberUsername,
  normalizePlacements,
  resolveCanonicalDistinctionId,
  sanitizePlacementsForSection,
  withSyncedPublished,
  CANONICAL_DISTINCTION_LABELS,
  distinctionTypeToTag,
} from "@/lib/types";
import { resolveDb, type DbOpts, type Sb } from "@/lib/supabase/db";
import type { Database, Json } from "@/lib/supabase/database.types";
import { HERO_IMAGES, PHOTO_CREDITS } from "@/lib/data/seed";

export type ContentDbOpts = DbOpts;

async function db(opts?: ContentDbOpts): Promise<Sb> {
  return resolveDb(opts);
}

function asStringArray(value: Json | null | undefined): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is string => typeof v === "string");
}

function mapMember(
  row: Database["public"]["Tables"]["community_members"]["Row"],
  distinctions: string[] = [],
  testimonials: MemberTestimonial[] = [],
  distinctionTypeIds: string[] = [],
  externalDistinctions: string[] = [],
): CommunityMember {
  const tags = coerceDistinctionTags({ distinctions });
  const kind =
    distinctionTypeIds.length > 0
      ? "distinguished"
      : deriveMemberKindFromDistinctions(row.kind, tags);
  return {
    id: row.id,
    username: row.username,
    kind,
    full_name: row.full_name,
    bio: row.bio || undefined,
    avatar_url: row.avatar_url || undefined,
    location: row.location || undefined,
    active: row.active,
    sort_order: row.sort_order,
    distinctions: tags,
    distinction_type_ids: distinctionTypeIds,
    external_distinctions: externalDistinctions,
    testimonials,
  };
}

function mapDistinction(row: Database["public"]["Tables"]["distinction_types"]["Row"]): DistinctionType {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    fee_usd: Number(row.fee_usd),
    reapply_fee_usd: Number(row.reapply_fee_usd ?? 0),
    format: row.format,
    certificate_url: row.certificate_url,
    badge_url: row.badge_url,
    criteria: asStringArray(row.criteria),
    rewards: asStringArray(row.rewards),
    active: row.active,
    sort_order: row.sort_order,
  };
}

function mapProgram(row: Database["public"]["Tables"]["programs"]["Row"]): Program {
  return {
    id: row.id,
    kind: row.kind,
    event_category: row.event_category ?? undefined,
    title: row.title,
    slug: row.slug,
    description: row.description,
    image_url: row.image_url,
    level: row.level || undefined,
    location: row.location || undefined,
    starts_at: row.starts_at || undefined,
    ends_at: row.ends_at || undefined,
    price_inr: row.price_inr,
    features: asStringArray(row.features),
    active: row.active,
    sort_order: row.sort_order,
  };
}

function mapGallery(
  row: Database["public"]["Tables"]["gallery_items"]["Row"],
  votes: PhotoVote[] = [],
  memberKind?: CommunityMember["kind"],
): GalleryItem {
  const counts = derivePhotoVoteCounts(votes);
  const placements = sanitizePlacementsForSection(row.section, row.placements);
  const item: GalleryItem = {
    id: row.id,
    section: row.section,
    title: row.title,
    author: row.author,
    image_url: row.image_url,
    type: row.type,
    placements,
    published: placements.length > 0,
    sort_order: row.sort_order,
    caption: row.caption || undefined,
    member_id: row.member_id || undefined,
    member_kind: memberKind,
  };
  if (isMemberOwnedSection(item.section)) {
    item.votes = votes;
    item.upvotes = counts.upvotes;
    item.downvotes = counts.downvotes;
  }
  return item;
}

function mapFaq(row: Database["public"]["Tables"]["faqs"]["Row"]): FaqItem {
  return { id: row.id, question: row.question, answer: row.answer, sort_order: row.sort_order };
}

function mapAbout(row: Database["public"]["Tables"]["about_items"]["Row"]): AboutAccordionItem {
  return { id: row.id, title: row.title, body: row.body, sort_order: row.sort_order };
}

function bySortOrder<T extends { sort_order: number }>(a: T, b: T) {
  return a.sort_order - b.sort_order;
}

function normalizeMember(m: CommunityMember): CommunityMember {
  const distinctions = coerceDistinctionTags(m);
  const username = normalizeMemberUsername(m.username);
  return {
    ...m,
    username,
    kind: deriveMemberKindFromDistinctions(m.kind, distinctions),
    active: m.active ?? true,
    sort_order: m.sort_order ?? 0,
    testimonials: m.testimonials ?? [],
    distinctions,
  };
}

function normalizeProgram(p: Program): Program {
  const kind = p.kind;
  let event_category = p.event_category;
  if (kind === "event" && !event_category) {
    event_category = /exhibition/i.test(p.title) ? "exhibition" : "other";
  }
  if (kind !== "event") event_category = undefined;
  return {
    ...p,
    kind,
    event_category,
    active: p.active ?? true,
    sort_order: p.sort_order ?? 0,
    features: p.features ?? [],
  };
}

async function loadVotesByPhoto(client: Sb, photoIds: string[]) {
  const map = new Map<string, PhotoVote[]>();
  if (photoIds.length === 0) return map;
  const { data, error } = await client
    .from("gallery_votes")
    .select("*")
    .in("photo_id", photoIds);
  if (error) throw new Error(error.message);
  for (const row of data ?? []) {
    const list = map.get(row.photo_id) ?? [];
    list.push({
      member_id: row.member_id,
      value: row.value,
      created_at: row.created_at,
    });
    map.set(row.photo_id, list);
  }
  return map;
}

async function loadMemberChildren(client: Sb, memberIds: string[]) {
  const distinctionsByMember = new Map<string, string[]>();
  const distinctionIdsByMember = new Map<string, string[]>();
  const externalByMember = new Map<string, string[]>();
  const testimonialsByMember = new Map<string, MemberTestimonial[]>();
  if (memberIds.length === 0) {
    return { distinctionsByMember, distinctionIdsByMember, externalByMember, testimonialsByMember };
  }

  const [{ data: distinctionRows, error: distinctionError }, { data: testimonialRows, error: testimonialError }] =
    await Promise.all([
      client
        .from("member_distinctions")
        .select("*")
        .in("member_id", memberIds)
        .order("sort_order"),
      client
        .from("member_testimonials")
        .select("*")
        .in("member_id", memberIds)
        .order("sort_order"),
    ]);
  if (distinctionError) throw new Error(distinctionError.message);
  if (testimonialError) throw new Error(testimonialError.message);

  for (const row of distinctionRows ?? []) {
    // Hidden awards stay in the mapping (kind/role) but are omitted from public badges.
    const showBadge = row.visible !== false;
    if (row.distinction_type_id) {
      const ids = distinctionIdsByMember.get(row.member_id) ?? [];
      ids.push(row.distinction_type_id);
      distinctionIdsByMember.set(row.member_id, ids);
    } else if (showBadge) {
      const external = externalByMember.get(row.member_id) ?? [];
      external.push(row.label);
      externalByMember.set(row.member_id, external);
    }
    if (showBadge) {
      const labels = distinctionsByMember.get(row.member_id) ?? [];
      labels.push(row.label);
      distinctionsByMember.set(row.member_id, labels);
    }
  }
  for (const row of testimonialRows ?? []) {
    const list = testimonialsByMember.get(row.member_id) ?? [];
    list.push({
      id: row.id,
      from_member_id: row.from_member_id,
      quote: row.quote,
      visible: row.visible !== false,
    });
    testimonialsByMember.set(row.member_id, list);
  }
  return { distinctionsByMember, distinctionIdsByMember, externalByMember, testimonialsByMember };
}

async function replaceMemberChildren(client: Sb, member: CommunityMember) {
  const typeIds = Array.from(
    new Set(
      (member.distinction_type_ids?.length
        ? member.distinction_type_ids
        : (member.distinctions ?? []).map((label) => resolveCanonicalDistinctionId(label) ?? "")
      ).filter(Boolean),
    ),
  );
  const externalLabels =
    member.external_distinctions?.length
      ? member.external_distinctions
      : (member.distinctions ?? []).filter((label) => !resolveCanonicalDistinctionId(label));

  // Dynamic import avoids a circular dependency with member-provisioning.
  const { replaceMemberAwards, replaceMemberExternalDistinctions } = await import(
    "@/lib/member-provisioning"
  );
  await replaceMemberAwards(member.id, typeIds);
  await replaceMemberExternalDistinctions(member.id, externalLabels);

  const { error: clearTestimonials } = await client
    .from("member_testimonials")
    .delete()
    .eq("member_id", member.id);
  if (clearTestimonials) throw new Error(clearTestimonials.message);

  const testimonials = member.testimonials ?? [];
  if (testimonials.length) {
    const rows = testimonials.map((t, index) => ({
      id: t.id || `mt-${member.id}-${index}`,
      member_id: member.id,
      from_member_id: t.from_member_id,
      quote: t.quote,
      sort_order: index,
      visible: t.visible !== false,
    }));
    const { error } = await client.from("member_testimonials").insert(rows);
    if (error) throw new Error(error.message);
  }
}

export async function listContentMembers(opts?: ContentDbOpts) {
  noStore();
  const client = await db(opts);
  const { data, error } = await client.from("community_members").select("*").order("sort_order");
  if (error) throw new Error(error.message);
  const rows = data ?? [];
  const { distinctionsByMember, distinctionIdsByMember, externalByMember, testimonialsByMember } =
    await loadMemberChildren(
      client,
      rows.map((r) => r.id),
    );
  return rows
    .map((row) =>
      mapMember(
        row,
        distinctionsByMember.get(row.id) ?? [],
        testimonialsByMember.get(row.id) ?? [],
        distinctionIdsByMember.get(row.id) ?? [],
        externalByMember.get(row.id) ?? [],
      ),
    )
    .sort(bySortOrder);
}

export async function listContentGallery(opts?: ContentDbOpts) {
  noStore();
  const client = await db(opts);
  const { data, error } = await client.from("gallery_items").select("*").order("sort_order");
  if (error) throw new Error(error.message);
  const rows = data ?? [];
  const memberIds = Array.from(
    new Set(rows.map((r) => r.member_id).filter((id): id is string => Boolean(id))),
  );
  const memberById = new Map<
    string,
    Pick<CommunityMember, "full_name" | "kind" | "active">
  >();
  if (memberIds.length) {
    const { data: members, error: membersError } = await client
      .from("community_members")
      .select("id, full_name, kind, active")
      .in("id", memberIds);
    if (membersError) throw new Error(membersError.message);
    for (const member of members ?? []) {
      memberById.set(member.id, {
        full_name: member.full_name,
        kind: member.kind,
        active: member.active,
      });
    }
  }
  const votes = await loadVotesByPhoto(
    client,
    rows.filter((r) => isMemberOwnedSection(r.section)).map((r) => r.id),
  );
  return rows
    .map((r) => {
      const linked = r.member_id ? memberById.get(r.member_id) : undefined;
      return deriveGalleryItemFromMember(
        mapGallery(r, votes.get(r.id) ?? [], linked?.kind),
        linked,
      );
    })
    .sort(bySortOrder);
}

export async function listContentPrograms(opts?: ContentDbOpts) {
  noStore();
  const client = await db(opts);
  const { data, error } = await client.from("programs").select("*").order("sort_order");
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapProgram).sort(bySortOrder);
}

export async function listContentDistinctionTypes(opts?: ContentDbOpts) {
  noStore();
  const client = await db(opts);
  const { data, error } = await client.from("distinction_types").select("*").order("sort_order");
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapDistinction).sort(bySortOrder);
}

export async function listContentFaqs(opts?: ContentDbOpts) {
  noStore();
  const client = await db(opts);
  const { data, error } = await client.from("faqs").select("*").order("sort_order");
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapFaq).sort(bySortOrder);
}

export async function listContentAbout(opts?: ContentDbOpts) {
  noStore();
  const client = await db(opts);
  const { data, error } = await client.from("about_items").select("*").order("sort_order");
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapAbout).sort(bySortOrder);
}

export async function getContentSite(opts?: ContentDbOpts): Promise<SiteInfo> {
  noStore();
  const fallback: SiteInfo = {
    name: "Indian Visual Arts Foundation",
    shortName: "IVAF",
    email: "",
    phone: "",
    address: "",
    instagram: "",
    facebook: "",
  };
  try {
    const client = await db(opts);
    const { data, error } = await client.from("site_settings").select("*").eq("id", "main").maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return fallback;
    return {
      name: data.name,
      shortName: data.short_name,
      email: data.email,
      phone: data.phone,
      address: data.address,
      instagram: data.instagram,
      facebook: data.facebook,
    };
  } catch {
    return fallback;
  }
}

export async function getPublicMembers() {
  const members = await listContentMembers();
  return members
    .filter((m) => m.active)
    .map((m) => ({
      ...m,
      testimonials: (m.testimonials ?? []).filter((t) => t.visible !== false),
    }))
    .sort(bySortOrder);
}

export async function getCommunityMember(username: string, opts?: { includeInactive?: boolean }) {
  const members = await listContentMembers();
  const lookup = username.toLowerCase();
  const member = members.find((m) => m.username.toLowerCase() === lookup);
  if (!member) return undefined;
  if (!opts?.includeInactive && !member.active) return undefined;
  return {
    ...member,
    testimonials: (member.testimonials ?? []).filter((t) => t.visible !== false),
  };
}

export async function getMemberPhotos(
  memberId: string,
  opts?: { includeUnpublished?: boolean; placement?: "profile" | "gallery" | "hero" },
) {
  const gallery = await listContentGallery();
  const placement = opts?.placement ?? "profile";
  return gallery.filter((i) => {
    if (i.member_id !== memberId || !isMemberOwnedSection(i.section)) return false;
    if (opts?.includeUnpublished) return true;
    return normalizePlacements(i.placements).includes(placement);
  });
}

export async function getPublishedMemberGallery(opts?: ContentDbOpts) {
  const [gallery, members] = await Promise.all([
    listContentGallery(opts),
    listContentMembers(opts),
  ]);
  const activeById = new Map(members.map((m) => [m.id, m]));
  return gallery.filter((i) => {
    if (!i.member_id || !isMemberOwnedSection(i.section)) return false;
    return isVisibleOn(i, "gallery", activeById.get(i.member_id));
  });
}

export async function getBehindTheScenesGallery(opts?: ContentDbOpts) {
  const gallery = await listContentGallery(opts);
  return gallery
    .filter((i) => i.section === "behind_the_scenes" && isVisibleOn(i, "behind_the_scenes"))
    .sort(bySortOrder);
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

export async function getHeroPhotoPool(opts?: ContentDbOpts) {
  const [gallery, members] = await Promise.all([
    listContentGallery(opts),
    listContentMembers(opts),
  ]);
  const activeById = new Map(members.map((m) => [m.id, m]));
  const heroUrls = gallery
    .filter((i) => {
      if (i.section === "behind_the_scenes") return isVisibleOn(i, "hero");
      if (!i.member_id || !isMemberOwnedSection(i.section)) return false;
      return isVisibleOn(i, "hero", activeById.get(i.member_id));
    })
    .map((i) => i.image_url);
  return Array.from(new Set([...HERO_IMAGES, ...heroUrls])).filter(
    (src) => !/award|logo/i.test(src),
  );
}

export async function getPhotoCreditsMap(opts?: ContentDbOpts) {
  const [gallery, members] = await Promise.all([
    listContentGallery(opts),
    listContentMembers(opts),
  ]);
  const activeById = new Map(members.map((m) => [m.id, m]));
  const visible = gallery.filter((i) => {
    if (i.section === "behind_the_scenes") {
      return isVisibleOn(i, "behind_the_scenes") || isVisibleOn(i, "hero");
    }
    if (!i.member_id || !isMemberOwnedSection(i.section)) return false;
    const member = activeById.get(i.member_id);
    return (
      isVisibleOn(i, "gallery", member) ||
      isVisibleOn(i, "profile", member) ||
      isVisibleOn(i, "hero", member)
    );
  });
  const fromGallery = Object.fromEntries(
    visible.map((item) => [item.image_url, { title: item.title, author: item.author }]),
  );
  return { ...PHOTO_CREDITS, ...fromGallery };
}

export async function saveContentSite(site: SiteInfo) {
  const client = await db();
  const row = {
    id: "main",
    name: site.name,
    short_name: site.shortName,
    email: site.email,
    phone: site.phone,
    address: site.address,
    instagram: site.instagram,
    facebook: site.facebook,
    updated_at: new Date().toISOString(),
  };
  const { error } = await client.from("site_settings").upsert(row);
  if (error) throw new Error(error.message);
  return site;
}

export async function listContent(collection: ContentCollection) {
  if (collection === "site") return getContentSite();
  if (collection === "members") return listContentMembers();
  if (collection === "gallery") return listContentGallery();
  if (collection === "programs") return listContentPrograms();
  if (collection === "distinctionTypes") return listContentDistinctionTypes();
  if (collection === "faqs") return listContentFaqs();
  return listContentAbout();
}

type ItemMap = {
  members: CommunityMember;
  gallery: GalleryItem;
  programs: Program;
  distinctionTypes: DistinctionType;
  faqs: FaqItem;
  about: AboutAccordionItem;
};

function memberRow(member: CommunityMember) {
  const username = normalizeMemberUsername(member.username);
  if (!isValidMemberUsername(username)) {
    throw new Error("Username must be 3–30 lowercase letters, numbers, or underscores");
  }
  return {
    id: member.id,
    username,
    kind: member.kind,
    full_name: member.full_name,
    bio: member.bio ?? "",
    avatar_url: member.avatar_url ?? null,
    location: member.location ?? null,
    active: member.active,
    sort_order: member.sort_order,
    updated_at: new Date().toISOString(),
  };
}

function galleryRow(item: GalleryItem) {
  const synced = withSyncedPublished({
    ...item,
    placements: sanitizePlacementsForSection(item.section, item.placements),
  });
  return {
    id: synced.id,
    section: synced.section,
    title: synced.title,
    author: synced.author,
    image_url: synced.image_url,
    type: synced.type,
    placements: synced.placements,
    published: synced.published,
    sort_order: synced.sort_order,
    caption: synced.caption ?? null,
    member_id: isMemberOwnedSection(synced.section) ? synced.member_id ?? null : null,
  };
}

function programRow(p: Program) {
  const normalized = normalizeProgram(p);
  return {
    id: normalized.id,
    kind: normalized.kind,
    event_category: normalized.event_category ?? null,
    title: normalized.title,
    slug: normalized.slug,
    description: normalized.description,
    image_url: normalized.image_url,
    level: normalized.level ?? null,
    location: normalized.location ?? null,
    starts_at: normalized.starts_at ?? null,
    ends_at: normalized.ends_at ?? null,
    price_inr: normalized.price_inr,
    features: normalized.features as unknown as Json,
    active: normalized.active,
    sort_order: normalized.sort_order,
  };
}

function distinctionRow(d: DistinctionType) {
  return {
    id: d.id,
    name: d.name,
    slug: d.slug,
    description: d.description,
    fee_usd: d.fee_usd,
    reapply_fee_usd: d.reapply_fee_usd ?? 0,
    format: d.format ?? "",
    certificate_url: d.certificate_url ?? "",
    badge_url: d.badge_url ?? "",
    criteria: (d.criteria ?? []) as unknown as Json,
    rewards: (d.rewards ?? []) as unknown as Json,
    active: d.active ?? true,
    sort_order: d.sort_order ?? 0,
  };
}

export async function upsertContentItem<K extends Exclude<ContentCollection, "site">>(
  collection: K,
  item: ItemMap[K],
) {
  const client = await db();

  if (collection === "members") {
    const incoming = item as CommunityMember;
    const { data: existing, error: lookupError } = await client
      .from("community_members")
      .select("username")
      .eq("id", incoming.id)
      .maybeSingle();
    if (lookupError) throw new Error(lookupError.message);
    if (!existing) {
      throw new Error("Members must create their own username through the application flow");
    }
    const member = normalizeMember({ ...incoming, username: existing.username });
    const { error } = await client.from("community_members").upsert(memberRow(member));
    if (error) {
      if (error.code === "23505" && error.message.includes("username")) {
        throw new Error("That username is already taken");
      }
      throw new Error(error.message);
    }
    await replaceMemberChildren(client, member);
    await client
      .from("gallery_items")
      .update({ author: member.full_name })
      .eq("member_id", member.id);
    return member as ItemMap[K];
  }

  if (collection === "gallery") {
    const members = await listContentMembers();
    const g = item as GalleryItem;
    const linked = members.find((m) => m.id === g.member_id);
    const placements = sanitizePlacementsForSection(g.section, g.placements);
    const synced = withSyncedPublished({ placements });
    const normalized: GalleryItem = isMemberOwnedSection(g.section)
      ? {
          ...g,
          ...synced,
          author: linked?.full_name ?? g.author,
          member_kind: linked?.kind,
        }
      : {
          ...g,
          ...synced,
          member_id: undefined,
          member_kind: undefined,
          votes: undefined,
        };
    const { error } = await client.from("gallery_items").upsert(galleryRow(normalized));
    if (error) throw new Error(error.message);
    return normalized as ItemMap[K];
  }

  if (collection === "programs") {
    const program = normalizeProgram(item as Program);
    const { error } = await client.from("programs").upsert(programRow(program));
    if (error) throw new Error(error.message);
    return program as ItemMap[K];
  }

  if (collection === "distinctionTypes") {
    const dtype = item as DistinctionType;
    const { error } = await client.from("distinction_types").upsert(distinctionRow(dtype));
    if (error) throw new Error(error.message);
    return dtype as ItemMap[K];
  }

  if (collection === "faqs") {
    const faq = item as FaqItem;
    const { error } = await client.from("faqs").upsert({
      id: faq.id,
      question: faq.question,
      answer: faq.answer,
      sort_order: faq.sort_order,
    });
    if (error) throw new Error(error.message);
    return faq as ItemMap[K];
  }

  const about = item as AboutAccordionItem;
  const { error } = await client.from("about_items").upsert({
    id: about.id,
    title: about.title,
    body: about.body,
    sort_order: about.sort_order,
  });
  if (error) throw new Error(error.message);
  return about as ItemMap[K];
}

export async function createContentItem<K extends Exclude<ContentCollection, "site">>(
  collection: K,
  input: Omit<ItemMap[K], "id"> & { id?: string },
) {
  const item = { ...input, id: input.id ?? randomUUID() } as ItemMap[K];
  return upsertContentItem(collection, item);
}

const TABLE_BY_COLLECTION = {
  members: "community_members",
  gallery: "gallery_items",
  programs: "programs",
  distinctionTypes: "distinction_types",
  faqs: "faqs",
  about: "about_items",
} as const;

export async function deleteContentItem(
  collection: Exclude<ContentCollection, "site">,
  id: string,
) {
  const client = await db();
  const table = TABLE_BY_COLLECTION[collection];
  const { error, count } = await client.from(table).delete({ count: "exact" }).eq("id", id);
  if (error) throw new Error(error.message);
  return (count ?? 0) > 0;
}

export async function reorderContentItems(
  collection: Exclude<ContentCollection, "site">,
  orderedIds: string[],
) {
  const client = await db();
  const table = TABLE_BY_COLLECTION[collection];
  for (const [index, id] of orderedIds.entries()) {
    const { error } = await client.from(table).update({ sort_order: index + 1 }).eq("id", id);
    if (error) throw new Error(error.message);
  }
  return listContent(collection);
}

/**
 * Cast or switch a vote for the authenticated user's linked community member.
 * `memberId` from the client is ignored - voter is derived from auth.
 */
export async function castGalleryPhotoVote(
  photoId: string,
  _memberId: string,
  value: PhotoVoteValue,
  opts?: { userId?: string },
) {
  const client = await db();
  if (!opts?.userId) throw new Error("Sign in required to vote");

  const { data: voter, error: voterErr } = await client
    .from("community_members")
    .select("*")
    .eq("user_id", opts.userId)
    .maybeSingle();
  if (voterErr) throw new Error(voterErr.message);
  if (!voter) throw new Error("Link your account to a community member profile to vote");
  if (!voter.active) throw new Error("Only active members can vote");

  const { data: photo, error: photoErr } = await client
    .from("gallery_items")
    .select("*")
    .eq("id", photoId)
    .maybeSingle();
  if (photoErr) throw new Error(photoErr.message);
  if (!photo) throw new Error("Photo not found");
  if (!isMemberOwnedSection(photo.section)) throw new Error("Org photos cannot be voted on");

  const { error: voteErr } = await client.from("gallery_votes").upsert({
    photo_id: photoId,
    member_id: voter.id,
    value,
    created_at: new Date().toISOString(),
  });
  if (voteErr) throw new Error(voteErr.message);

  const votesMap = await loadVotesByPhoto(client, [photoId]);
  return mapGallery(photo, votesMap.get(photoId) ?? []);
}
