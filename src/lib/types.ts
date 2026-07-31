export type UserRole = "admin" | "member" | "distinguished";

/**
 * Auth hierarchy (lowest → highest): member → distinguished → admin.
 * Distinguished is derived from collectible awards (AIVF / FIVF / MIVF / Hon.IVAF).
 */
export const USER_ROLE_RANK: Record<UserRole, number> = {
  member: 1,
  distinguished: 2,
  admin: 3,
};

export const USER_ROLES: UserRole[] = ["member", "distinguished", "admin"];

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  member: "Member",
  distinguished: "Distinguished",
  admin: "Admin",
};

export function hasMinimumRole(role: UserRole | null | undefined, required: UserRole): boolean {
  if (!role) return false;
  return USER_ROLE_RANK[role] >= USER_ROLE_RANK[required];
}

/**
 * Public member kind (directory):
 * distinguished (holds one or more awards) > member
 */
export type CommunityMemberKind = "distinguished" | "member";

/** Canonical collectible distinction type IDs. */
export const CANONICAL_DISTINCTION_IDS = [
  "dt-aivf",
  "dt-fivf",
  "dt-mivf",
  "dt-hon-ivaf",
] as const;

export type CanonicalDistinctionId = (typeof CANONICAL_DISTINCTION_IDS)[number];

export const CANONICAL_DISTINCTION_LABELS: Record<CanonicalDistinctionId, string> = {
  "dt-aivf": "AIVF",
  "dt-fivf": "FIVF",
  "dt-mivf": "MIVF",
  "dt-hon-ivaf": "Hon.IVAF",
};

/** Short descriptions for badge hover tooltips (catalog overrides when loaded). */
export const CANONICAL_DISTINCTION_DESCRIPTIONS: Record<CanonicalDistinctionId, string> = {
  "dt-aivf": "Associate of the Indian Visual Arts Foundation.",
  "dt-fivf": "Fellow of the Indian Visual Arts Foundation.",
  "dt-mivf": "Master of the Indian Visual Arts Foundation.",
  "dt-hon-ivaf": "Honorary distinction of the Indian Visual Arts Foundation.",
};

/** Public SVG basenames under `/images/{file}.svg` for canonical badge icons. */
export const CANONICAL_DISTINCTION_ICON_FILES: Record<CanonicalDistinctionId, string> = {
  "dt-aivf": "AIVF",
  "dt-fivf": "FIVF",
  "dt-mivf": "MIVF",
  "dt-hon-ivaf": "HIVF",
};

/** Local public path for a canonical distinction badge SVG. */
export function canonicalDistinctionIconUrl(id: CanonicalDistinctionId): string {
  return `/images/${CANONICAL_DISTINCTION_ICON_FILES[id]}.svg`;
}

/** Local public path for the free-text “other distinctions” count badge. */
export const OTHER_DISTINCTIONS_ICON_URL = "/images/other_distinctions.svg";

export type PaymentStatus = "pending" | "paid" | "failed" | "skipped" | "refunded";
export interface OfflinePaymentDetails {
  /** Applicant-provided HTTPS image/share link. */
  /**
   * Applicant payment-slip Supabase Storage public URL (max 500 KB image).
   */
  payment_slip_url?: string;
  /**
   * Set to the same Supabase slip URL when admin marks paid (legacy archive field).
   */
  payment_archive_url?: string;
  payment_verified_at?: string;
  payment_verified_by?: string;
}
/** Lifecycle of a distinction application (not the catalog type). */
export type ApplicationStatus =
  | "draft"
  | "applied"
  | "processed"
  | "certified"
  | "rejected";
export type RegistrationStatus = "pending" | "confirmed" | "cancelled";

/** Open (non-awarded) statuses that block a second apply for the same pathway. */
export const OPEN_APPLICATION_STATUSES: ApplicationStatus[] = [
  "draft",
  "applied",
  "processed",
  "rejected",
];

/** Gallery sections owned by a member (votes + inherited member_kind). */
export type MemberOwnedGallerySection = "members" | "portfolio";
/** Org photos - no member owner, no votes. */
export type OrgGallerySection = "behind_the_scenes" | "hero";
export type GallerySection = MemberOwnedGallerySection | OrgGallerySection;

/** Public surfaces a photo may appear on (independent of storage `section`). */
export type PhotoPlacement = "profile" | "gallery" | "behind_the_scenes" | "hero";

export const PHOTO_PLACEMENTS: PhotoPlacement[] = [
  "profile",
  "gallery",
  "behind_the_scenes",
  "hero",
];

export const PHOTO_PLACEMENT_LABELS: Record<PhotoPlacement, string> = {
  profile: "Profile",
  gallery: "Gallery",
  behind_the_scenes: "Behind the Scenes",
  hero: "Hero",
};

export const MEMBER_PHOTO_PLACEMENTS: PhotoPlacement[] = ["profile", "gallery", "hero"];
export const BTS_PHOTO_PLACEMENTS: PhotoPlacement[] = ["behind_the_scenes", "hero"];

export function isPhotoPlacement(value: string): value is PhotoPlacement {
  return (PHOTO_PLACEMENTS as string[]).includes(value);
}

export function normalizePlacements(values: unknown): PhotoPlacement[] {
  if (!Array.isArray(values)) return [];
  const out: PhotoPlacement[] = [];
  for (const value of values) {
    if (typeof value !== "string" || !isPhotoPlacement(value)) continue;
    if (!out.includes(value)) out.push(value);
  }
  return out;
}

/** Allowed placement options for a gallery storage section. */
export function placementsForSection(section: GallerySection): PhotoPlacement[] {
  if (section === "behind_the_scenes") return [...BTS_PHOTO_PLACEMENTS];
  if (section === "hero") return ["hero"];
  return [...MEMBER_PHOTO_PLACEMENTS];
}

/**
 * Defaults for newly created photos (upload or admin “new” form).
 * Member portfolio → Profile + Gallery; BTS → nowhere (draft).
 */
export function defaultPlacementsForSection(section: GallerySection): PhotoPlacement[] {
  if (section === "behind_the_scenes") return [];
  if (section === "hero") return ["hero"];
  return ["profile", "gallery"];
}

export function sanitizePlacementsForSection(
  section: GallerySection,
  values: unknown,
): PhotoPlacement[] {
  const allowed = new Set(placementsForSection(section));
  return normalizePlacements(values).filter((p) => allowed.has(p));
}

export function withSyncedPublished<T extends { placements?: PhotoPlacement[]; published?: boolean }>(
  item: T,
): T & { placements: PhotoPlacement[]; published: boolean } {
  const placements = normalizePlacements(item.placements);
  return { ...item, placements, published: placements.length > 0 };
}

export function hasPlacement(
  item: Pick<GalleryItem, "placements">,
  placement: PhotoPlacement,
): boolean {
  return (item.placements ?? []).includes(placement);
}

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  avatar_url?: string;
  created_at: string;
}

/** Testimonial written by another community member about this member. */
export interface MemberTestimonial {
  id: string;
  from_member_id: string;
  quote: string;
  /** When false, hidden from the public portfolio. Defaults to shown. */
  visible?: boolean;
}

export interface CommunityMember {
  id: string;
  /** Unique public handle used in shareable profile URLs. */
  username: string;
  kind: CommunityMemberKind;
  full_name: string;
  bio?: string;
  avatar_url?: string;
  location?: string;
  /** Visible to public when true; admins always see inactive members. */
  active: boolean;
  /** Directory display order (lower first). */
  sort_order: number;
  /**
   * Collectible award labels (AIVF / FIVF / MIVF / Hon.IVAF) plus any free-text
   * external tags. Canonical awards drive distinguished; external tags do not.
   */
  distinctions: string[];
  /** Canonical award type IDs (preferred for admin edits). */
  distinction_type_ids?: string[];
  /** Free-text external distinctions not linked to distinction_types. */
  external_distinctions?: string[];
  /** Quotes from other members about this person */
  testimonials: MemberTestimonial[];
}

export type MediaScope = "members" | "bts";

export interface MemberMediaAsset {
  id: string;
  scope: MediaScope;
  member_id?: string;
  storage_path: string;
  public_url: string;
  original_name: string;
  mime_type: string;
  byte_size: number;
  gallery_item_id?: string;
  uploaded_by?: string;
  created_at: string;
  updated_at: string;
}

export function normalizeMemberUsername(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 30);
}

export function isValidMemberUsername(value: string): boolean {
  return /^[a-z0-9_]{3,30}$/.test(value);
}

/** Legacy shapes still present in older `.data` / seed JSON. */
type MemberDistinctionLegacy = {
  distinctions?: string[];
  distinction_type_id?: string;
  distinction_type_ids?: string[];
};

export function normalizeDistinctionTag(raw: string): string {
  return raw.replace(/\s+/g, " ").trim();
}

/** Short label for chips - strips trailing "Distinction". */
export function distinctionTagLabel(name: string): string {
  return normalizeDistinctionTag(name.replace(/\s*Distinction$/i, ""));
}

export function distinctionTypeToTag(type: { name: string; slug: string }): string {
  return distinctionTagLabel(type.name) || type.slug.toUpperCase();
}

export function coerceDistinctionTags(
  member: MemberDistinctionLegacy,
  idToLabel: Record<string, string> = {},
): string[] {
  const out: string[] = [];
  const push = (value: string) => {
    const tag = normalizeDistinctionTag(value);
    if (!tag) return;
    if (out.some((x) => x.toLowerCase() === tag.toLowerCase())) return;
    out.push(tag);
  };

  for (const tag of member.distinctions ?? []) {
    if (typeof tag === "string") push(tag);
  }
  for (const id of member.distinction_type_ids ?? []) {
    if (typeof id !== "string" || !id) continue;
    push(idToLabel[id] ?? distinctionTagLabel(id));
  }
  if (typeof member.distinction_type_id === "string" && member.distinction_type_id) {
    push(idToLabel[member.distinction_type_id] ?? distinctionTagLabel(member.distinction_type_id));
  }
  return out;
}

/** Apply product rule: any award ⇒ distinguished; none ⇒ member. */
export function deriveMemberKindFromDistinctions(
  _kind: CommunityMemberKind,
  distinctions: string[],
): CommunityMemberKind {
  const hasCanonical = distinctions.some((tag) => Boolean(resolveCanonicalDistinctionId(tag)));
  return hasCanonical ? "distinguished" : "member";
}

/** True when the tag maps to an IVAF collectible award. */
export function isCanonicalDistinctionTag(tag: string): boolean {
  return Boolean(resolveCanonicalDistinctionId(tag));
}

/** Labels that are free-text / external (not AIVF · FIVF · MIVF · Hon.IVAF). */
export function externalDistinctionLabels(tags: string[]): string[] {
  const out: string[] = [];
  for (const raw of tags) {
    const tag = normalizeDistinctionTag(raw);
    if (!tag || resolveCanonicalDistinctionId(tag)) continue;
    if (out.some((x) => x.toLowerCase() === tag.toLowerCase())) continue;
    out.push(tag);
  }
  return out;
}

/** Collect unique tags from members (optionally excluding one), case-insensitive. */
export function collectDistinctionTagSuggestions(
  members: Array<MemberDistinctionLegacy>,
  opts?: { excludeMemberId?: string; extra?: string[] },
): string[] {
  const out: string[] = [];
  const push = (value: string) => {
    const tag = normalizeDistinctionTag(value);
    if (!tag) return;
    if (out.some((x) => x.toLowerCase() === tag.toLowerCase())) return;
    out.push(tag);
  };
  for (const extra of opts?.extra ?? []) push(extra);
  for (const member of members) {
    if (opts?.excludeMemberId && "id" in member && (member as { id?: string }).id === opts.excludeMemberId) {
      continue;
    }
    for (const tag of coerceDistinctionTags(member)) push(tag);
  }
  return out.sort((a, b) => a.localeCompare(b));
}

export interface DistinctionType {
  id: string;
  name: string;
  slug: string;
  description: string;
  /** Application fee / price value (USD). */
  fee_usd: number;
  /** Subsidised fee after rejection before reapply (USD). */
  reapply_fee_usd: number;
  /** Basic format / portfolio requirements summary. */
  format: string;
  /** Certificate artwork / template asset. */
  certificate_url: string;
  /** Distinction badge artwork. */
  badge_url: string;
  criteria: string[];
  rewards: string[];
  /** Catalog visibility - inactive types hidden from public apply. */
  active: boolean;
  sort_order: number;
}

export interface DistinctionApplication extends OfflinePaymentDetails {
  id: string;
  user_id?: string;
  /** Linked community member profile (created at apply, published at certify). */
  member_id?: string;
  distinction_type_id: string;
  full_name: string;
  email: string;
  phone: string;
  address?: string;
  bio?: string;
  certificate_name?: string;
  certificate_issuer?: string;
  certificate_year?: string;
  certificate_file_url?: string;
  /** Aggregated from application_images rows. */
  image_urls: string[];
  /** draft → applied → processed → certified | rejected (reapply → draft → processed) */
  status: ApplicationStatus;
  payment_status: PaymentStatus;
  locked_preview: boolean;
  certified_at?: string;
  created_at: string;
}

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  draft: "Draft",
  applied: "Applied",
  processed: "Processed",
  certified: "Awarded",
  rejected: "Rejected",
};

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  "draft",
  "applied",
  "processed",
  "certified",
  "rejected",
];

export const REGISTRATION_STATUS_LABELS: Record<RegistrationStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
};

/** Learn: course | session · Events: camp (tours/walks) | event (+ category) */
export type ProgramKind = "course" | "session" | "event" | "camp";
/** Only for kind === "event" - tours/walks use kind "camp". */
export type EventCategory = "exhibition" | "other";

export interface Program {
  id: string;
  kind: ProgramKind;
  /** Required for exhibitions / other gatherings (kind event). */
  event_category?: EventCategory;
  title: string;
  slug: string;
  description: string;
  image_url: string;
  level?: string;
  location?: string;
  starts_at?: string;
  ends_at?: string;
  price_inr: number;
  features: string[];
  active: boolean;
  sort_order: number;
}

export const PROGRAM_KINDS: ProgramKind[] = ["course", "session", "event", "camp"];
export const EVENT_CATEGORIES: EventCategory[] = ["exhibition", "other"];

export interface Registration extends OfflinePaymentDetails {
  id: string;
  user_id?: string;
  /** Linked community member profile when known. */
  member_id?: string;
  program_id: string;
  full_name: string;
  email: string;
  phone: string;
  notes?: string;
  status: RegistrationStatus;
  payment_status: PaymentStatus;
  amount_inr: number;
  created_at: string;
}

export interface GalleryItem {
  id: string;
  section: GallerySection;
  title: string;
  /** Display name - derived from linked member when member_id is set */
  author: string;
  image_url: string;
  type: "wide" | "portrait" | "square";
  /**
   * Derived from placements (true when placements is non-empty).
   * Prefer reading/writing `placements` in new code.
   */
  published: boolean;
  /** Public surfaces where this photo may appear. Empty = admin-only draft. */
  placements: PhotoPlacement[];
  sort_order: number;
  caption?: string;
  /** Set for member-owned sections; drives author + derived member_kind */
  member_id?: string;
  /** Derived from linked member - not stored on gallery_items */
  member_kind?: CommunityMemberKind;
  /**
   * One entry per voting member. Each member may cast either an upvote or a
   * downvote on a photo - never both, never more than one.
   */
  votes?: PhotoVote[];
  /** Derived from votes - read-only in admin forms */
  upvotes?: number;
  /** Derived from votes - read-only in admin forms */
  downvotes?: number;
}

/** A single member's vote on a gallery photo */
export interface PhotoVote {
  member_id: string;
  value: PhotoVoteValue;
  created_at: string;
}

export type PhotoVoteValue = "up" | "down";

export interface MemberPhotoVote {
  photo_id: string;
  value: PhotoVoteValue;
}

export function derivePhotoVoteCounts(votes: PhotoVote[] | undefined): {
  upvotes: number;
  downvotes: number;
} {
  const list = votes ?? [];
  return {
    upvotes: list.filter((v) => v.value === "up").length,
    downvotes: list.filter((v) => v.value === "down").length,
  };
}

/** How this member voted on a photo, if at all. */
export function getMemberVoteForPhoto(
  memberId: string,
  photo: GalleryItem,
): PhotoVoteValue | null {
  return photo.votes?.find((v) => v.member_id === memberId)?.value ?? null;
}

/** All photo votes cast by a member (getter for member data model). */
export function getVotesCastByMember(
  memberId: string,
  gallery: GalleryItem[],
): MemberPhotoVote[] {
  const out: MemberPhotoVote[] = [];
  for (const photo of gallery) {
    const value = getMemberVoteForPhoto(memberId, photo);
    if (value) out.push({ photo_id: photo.id, value });
  }
  return out;
}

/**
 * Apply or change a member's single vote on a photo (up XOR down).
 * Returns null if the member already has that exact vote (no-op).
 */
export function withMemberPhotoVote(
  photo: GalleryItem,
  memberId: string,
  value: PhotoVoteValue,
): GalleryItem {
  const existing = photo.votes ?? [];
  const without = existing.filter((v) => v.member_id !== memberId);
  const prev = existing.find((v) => v.member_id === memberId);
  if (prev?.value === value) {
    const counts = derivePhotoVoteCounts(existing);
    return { ...photo, ...counts };
  }
  const votes: PhotoVote[] = [
    ...without,
    { member_id: memberId, value, created_at: new Date().toISOString() },
  ];
  return { ...photo, votes, ...derivePhotoVoteCounts(votes) };
}

export interface SiteContent {
  key: string;
  title: string;
  body: string;
  meta?: Record<string, string>;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
}

export interface AboutAccordionItem {
  id: string;
  title: string;
  body: string;
  sort_order: number;
}

export interface SiteInfo {
  name: string;
  shortName: string;
  email: string;
  phone: string;
  address: string;
  instagram: string;
  facebook: string;
}

/** Admin-editable content collections backed by the local store */
export type ContentCollection =
  | "members"
  | "gallery"
  | "programs"
  | "distinctionTypes"
  | "faqs"
  | "about"
  | "site";

export const MEMBER_KIND_LABELS: Record<CommunityMemberKind, string> = {
  distinguished: "Distinguished",
  member: "Members",
};

/** Display order: distinguished first, then members */
export const MEMBER_KINDS: CommunityMemberKind[] = ["distinguished", "member"];

export const MEMBER_OWNED_SECTIONS: MemberOwnedGallerySection[] = ["portfolio", "members"];

export function isMemberOwnedSection(section: GallerySection): section is MemberOwnedGallerySection {
  return section === "portfolio" || section === "members";
}

/** Canonical section for newly created member-owned photos. */
export const DEFAULT_MEMBER_GALLERY_SECTION: MemberOwnedGallerySection = "portfolio";

/** Resolve display author/kind from the linked member (member is source of truth). */
export function deriveGalleryItemFromMember(
  item: GalleryItem,
  member?: Pick<CommunityMember, "full_name" | "kind" | "active"> | null,
): GalleryItem {
  if (!item.member_id || !isMemberOwnedSection(item.section)) {
    return {
      ...item,
      member_id: isMemberOwnedSection(item.section) ? item.member_id : undefined,
      member_kind: undefined,
    };
  }
  if (!member) {
    return { ...item, member_kind: undefined };
  }
  return {
    ...item,
    author: member.full_name,
    member_kind: member.kind,
  };
}

/** Public member-owned photo on a specific surface: placement + linked + active member. */
export function isVisibleOn(
  item: Pick<GalleryItem, "placements" | "published" | "member_id" | "section">,
  placement: PhotoPlacement,
  member?: Pick<CommunityMember, "active"> | null,
): boolean {
  if (!hasPlacement(item, placement)) return false;

  if (placement === "behind_the_scenes") {
    return item.section === "behind_the_scenes";
  }

  if (placement === "hero") {
    if (item.section === "behind_the_scenes") return true;
    if (!isMemberOwnedSection(item.section)) return item.section === "hero";
    return Boolean(item.member_id && member?.active);
  }

  // profile / gallery — member-owned only
  if (!isMemberOwnedSection(item.section) || !item.member_id) return false;
  return Boolean(member?.active);
}

/** @deprecated Prefer isVisibleOn(item, "gallery", member) */
export function isPublicMemberPhoto(
  item: GalleryItem,
  member?: Pick<CommunityMember, "active"> | null,
): boolean {
  return isVisibleOn(item, "gallery", member);
}

export function isPublicMember(member: CommunityMember): boolean {
  return member.active;
}

export function parseMemberKindParam(value: string | undefined | null): CommunityMemberKind | null {
  if (value === "distinguished" || value === "member") return value;
  if (value === "honorary") return "distinguished";
  return null;
}

/** Map legacy award labels / IDs onto canonical distinction type IDs. */
export function resolveCanonicalDistinctionId(raw: string): CanonicalDistinctionId | null {
  const value = raw.trim().toLowerCase();
  if (value === "dt-aivf" || value === "aivf" || value === "afiap") return "dt-aivf";
  if (value === "dt-fivf" || value === "fivf" || value === "efiap") return "dt-fivf";
  if (value === "dt-mivf" || value === "mivf" || value === "ivaf artist" || value === "dt-ivaf-artist") {
    return "dt-mivf";
  }
  if (
    value === "dt-hon-ivaf" ||
    value === "hon.ivaf" ||
    value === "hon ivaf" ||
    value === "hivf" ||
    value === "honorary"
  ) {
    return "dt-hon-ivaf";
  }
  return null;
}
