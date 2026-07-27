export type UserRole = "admin" | "member" | "certified";

/**
 * Member hierarchy (top → bottom):
 * honorary > distinguished (linked to a DistinctionType) > member | visiting
 * member + visiting are non-distinguished subtypes.
 */
export type CommunityMemberKind = "honorary" | "distinguished" | "member" | "visiting";

export type PaymentStatus = "pending" | "paid" | "failed" | "skipped" | "refunded";
/** Lifecycle of a distinction application (not the catalog type). */
export type ApplicationStatus = "draft" | "applied" | "paid" | "certified";
export type RegistrationStatus = "pending" | "confirmed" | "cancelled";

/** Gallery sections owned by a member (votes + inherited member_kind). */
export type MemberOwnedGallerySection = "members" | "portfolio";
/** Org photos — no member owner, no votes. */
export type OrgGallerySection = "behind_the_scenes" | "hero";
export type GallerySection = MemberOwnedGallerySection | OrgGallerySection;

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
}

export interface CommunityMember {
  id: string;
  slug: string;
  kind: CommunityMemberKind;
  full_name: string;
  bio?: string;
  avatar_url?: string;
  location?: string;
  /** Visible to public when true; admins always see inactive members. */
  active: boolean;
  /** Directory display order (lower first). */
  sort_order: number;
  /** Required when kind is distinguished — links to DistinctionType.id */
  distinction_type_id?: string;
  /** Quotes from other members about this person */
  testimonials: MemberTestimonial[];
}

export interface DistinctionType {
  id: string;
  name: string;
  slug: string;
  description: string;
  /** Application fee / price value (USD). */
  fee_usd: number;
  /** Basic format / portfolio requirements summary. */
  format: string;
  /** Certificate artwork / template asset. */
  certificate_url: string;
  /** Distinction badge artwork. */
  badge_url: string;
  criteria: string[];
  rewards: string[];
  /** Catalog visibility — inactive types hidden from public apply. */
  active: boolean;
  sort_order: number;
}

export interface DistinctionApplication {
  id: string;
  user_id?: string;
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
  image_urls: string[];
  /** draft → applied → paid → certified */
  status: ApplicationStatus;
  payment_status: PaymentStatus;
  stripe_session_id?: string;
  locked_preview: boolean;
  certified_at?: string;
  created_at: string;
}

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  draft: "Draft",
  applied: "Applied",
  paid: "Paid",
  certified: "Certified",
};

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  "draft",
  "applied",
  "paid",
  "certified",
];

export interface Program {
  id: string;
  kind: "event" | "course" | "camp";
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

export interface Registration {
  id: string;
  user_id?: string;
  program_id: string;
  full_name: string;
  email: string;
  phone: string;
  notes?: string;
  status: RegistrationStatus;
  payment_status: PaymentStatus;
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  amount_inr: number;
  created_at: string;
}

export interface GalleryItem {
  id: string;
  section: GallerySection;
  title: string;
  /** Display name — derived from linked member when member_id is set */
  author: string;
  image_url: string;
  type: "wide" | "portrait" | "square";
  published: boolean;
  sort_order: number;
  caption?: string;
  /** Set for member-owned sections; drives author + member_kind */
  member_id?: string;
  /** Inherited from parent member — do not edit freely in forms */
  member_kind?: CommunityMemberKind;
  /**
   * One entry per voting member. Each member may cast either an upvote or a
   * downvote on a photo — never both, never more than one.
   */
  votes?: PhotoVote[];
  /** Derived from votes — read-only in admin forms */
  upvotes?: number;
  /** Derived from votes — read-only in admin forms */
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
  honorary: "Honorary",
  distinguished: "Distinguished",
  member: "Members",
  visiting: "Visiting",
};

/** Display order: honorary first, then distinguished, then non-distinguished subtypes */
export const MEMBER_KINDS: CommunityMemberKind[] = [
  "honorary",
  "distinguished",
  "member",
  "visiting",
];

export const MEMBER_OWNED_SECTIONS: MemberOwnedGallerySection[] = ["portfolio", "members"];

export function isMemberOwnedSection(section: GallerySection): section is MemberOwnedGallerySection {
  return section === "portfolio" || section === "members";
}

export function isPublicMember(member: CommunityMember): boolean {
  return member.active;
}

export function parseMemberKindParam(value: string | undefined | null): CommunityMemberKind | null {
  if (
    value === "honorary" ||
    value === "distinguished" ||
    value === "member" ||
    value === "visiting"
  ) {
    return value;
  }
  return null;
}
