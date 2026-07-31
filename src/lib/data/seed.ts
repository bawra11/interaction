import type {
  AboutAccordionItem,
  CommunityMember,
  DistinctionApplication,
  DistinctionType,
  FaqItem,
  GalleryItem,
  PhotoPlacement,
  Program,
  Profile,
  SiteInfo,
} from "../types";
import type { CommunityMemberKind } from "../types";
import { derivePhotoVoteCounts, getVotesCastByMember, withSyncedPublished } from "../types";

import { IMAGES } from "@/lib/content/images";

export const SITE: SiteInfo = {
  name: "Indian Visual Arts Foundation",
  shortName: "IVAF",
  email: "team@ivaf.in",
  phone: "+91 98300 23603",
  address: "17, Sardar Shankar Rd, Lake Market,\nKalighat, Kolkata,\nWest Bengal 700026",
  instagram: "https://www.instagram.com/ivaf.in/",
  facebook: "https://www.facebook.com/ivaf2013",
};

export const MARQUEE_ITEMS = [
  "TRAVEL",
  "STREET",
  "PORTRAIT",
  "DOCUMENTARY",
  "BLACK & WHITE",
  "LANDSCAPE",
  "THEMATIC",
  "NATURE",
  "ARCHITECTURE",
  "CONCEPTUAL",
];

export const FAQS: FaqItem[] = [
  {
    id: "faq-1",
    question: "WHAT TYPE OF PHOTOGRAPHY DO YOU SPECIALIZE IN?",
    answer:
      "We specialize in a broad range of photography styles including documentary, street, portrait, and fine art conceptual photography, focusing on capturing the essence of Indian culture.",
    sort_order: 1,
  },
  {
    id: "faq-2",
    question: "WHAT IS YOUR EDITING PROCESS LIKE?",
    answer:
      "Our editing process involves color correction, exposure balancing, and signature grading to ensure a timeless, cinematic look while maintaining the authenticity of the moment.",
    sort_order: 2,
  },
  {
    id: "faq-3",
    question: "HOW CAN I BOOK A SESSION WITH YOU?",
    answer:
      "You can book a session by visiting our 'Contact' section below or emailing us directly. We require a 50% deposit to secure your date.",
    sort_order: 3,
  },
  {
    id: "faq-4",
    question: "ARE DIGITAL FILES INCLUDED IN YOUR PACKAGES?",
    answer:
      "Yes, high-resolution digital files are included in all our premium packages, delivered via a secure private online gallery.",
    sort_order: 4,
  },
  {
    id: "faq-5",
    question: "DO YOU OFFER PRINTS OF YOUR PHOTOGRAPHS?",
    answer:
      "Absolutely. We offer museum-quality fine art prints on various archival papers. Please inquire via email for our print catalog.",
    sort_order: 5,
  },
];

export const ABOUT_ACCORDION: AboutAccordionItem[] = [
  {
    id: "about-travel",
    title: "Travel",
    body: "Explore breathtaking destinations through our lens. From remote Himalayan villages to vibrant cityscapes, our travel photography captures the essence of places and the stories they hold.",
    sort_order: 1,
  },
  {
    id: "about-conceptual",
    title: "Conceptual",
    body: "Pushing boundaries of visual storytelling through abstract and thought-provoking imagery. Our conceptual work challenges perception and invites viewers to interpret deeper meanings.",
    sort_order: 2,
  },
  {
    id: "about-street",
    title: "Street",
    body: "Candid moments of everyday life captured in urban environments. Our street photography documents the raw, unscripted beauty of human interactions and city rhythms.",
    sort_order: 3,
  },
  {
    id: "about-fashion",
    title: "High Fashion",
    body: "Elevating style through artistic vision. Our high fashion photography blends couture aesthetics with creative direction to produce stunning editorial and commercial imagery.",
    sort_order: 4,
  },
];

export const HERO_IMAGES = [
  IMAGES.dhStillWaters,
  IMAGES.abRainbowOverLake,
  IMAGES.somnathDeepavali,
  IMAGES.asValleyLight,
  IMAGES.smRiverSteps,
  IMAGES.cmCulturalHeritage,
  IMAGES.rdEveningGlow,
  IMAGES.abZangla,
  IMAGES.drMorningBath,
  IMAGES.asLandscape,
];

export const COMMUNITY_MEMBERS: CommunityMember[] = [
  {
    id: "cm-honorary-founding",
    username: "foundingpatron",
    kind: "distinguished",
    full_name: "IVAF Founding Patron",
    bio: "Honorary recognition for lifelong contribution to IVAF and Indian visual arts.",
    avatar_url: IMAGES.award,
    location: "Kolkata",
    active: false,
    sort_order: 1,
    distinctions: ["Hon.IVAF"],
    distinction_type_ids: ["dt-hon-ivaf"],
    testimonials: [],
  },
  {
    id: "cm-abhirup",
    username: "abhirupbose",
    kind: "distinguished",
    full_name: "Abhirup Bose",
    bio: "Travel and landscape photographer known for Himalayan series.",
    avatar_url: IMAGES.abLadakh,
    location: "Kolkata",
    active: true,
    sort_order: 2,
    distinctions: ["AIVF", "FIVF"],
    distinction_type_ids: ["dt-aivf", "dt-fivf"],
    testimonials: [
      {
        id: "t-ab-1",
        from_member_id: "cm-dipak",
        quote: "Abhirup's Himalayan work sets a standard for patience and light.",
      },
    ],
  },
  {
    id: "cm-dipak",
    username: "dipakray",
    kind: "distinguished",
    full_name: "Dipak Ray",
    bio: "Street and documentary practitioner with a focus on tradition and modernity.",
    avatar_url: IMAGES.drMorningSaga,
    location: "Kolkata",
    active: true,
    sort_order: 3,
    distinctions: ["FIVF"],
    distinction_type_ids: ["dt-fivf"],
    testimonials: [
      {
        id: "t-dr-1",
        from_member_id: "cm-abhirup",
        quote: "Dipak finds poetry in everyday streets without forcing the frame.",
      },
    ],
  },
  {
    id: "cm-sunita",
    username: "sunitaaich",
    kind: "distinguished",
    full_name: "Sunita Aich",
    bio: "Documentary photographer exploring resilience across rural Bengal.",
    avatar_url: IMAGES.cmExhibition,
    location: "Kolkata",
    active: true,
    sort_order: 4,
    distinctions: ["MIVF"],
    distinction_type_ids: ["dt-mivf"],
    testimonials: [],
  },
  {
    id: "cm-debabrata",
    username: "debabratahore",
    kind: "member",
    full_name: "Debabrata Hore",
    bio: "IVAF member working in black-and-white documentary and portraiture.",
    avatar_url: IMAGES.dhCowboy,
    location: "Kolkata",
    active: true,
    sort_order: 5,
    distinctions: [],
    testimonials: [],
  },
  {
    id: "cm-tapas",
    username: "tapasdas",
    kind: "member",
    full_name: "Tapas Das",
    bio: "Internal member focused on reflective landscapes and field workshops.",
    avatar_url: IMAGES.tdReflection,
    location: "Kolkata",
    active: true,
    sort_order: 6,
    distinctions: [],
    testimonials: [],
  },
  {
    id: "cm-swarup",
    username: "swarupbera",
    kind: "member",
    full_name: "Swarup Bera",
    bio: "Member photographer exploring quiet, contemplative frames.",
    avatar_url: IMAGES.sbSilentMoments,
    location: "Kolkata",
    active: true,
    sort_order: 7,
    distinctions: [],
    testimonials: [],
  },
  {
    id: "cm-soumyo",
    username: "soumyoprabhomukherjee",
    kind: "member",
    full_name: "Soumyoprabho Mukherjee",
    bio: "Member photographer known for golden-hour river and street work.",
    avatar_url: IMAGES.smGoldenHour,
    location: "Kolkata",
    active: true,
    sort_order: 8,
    distinctions: [],
    testimonials: [],
  },
  {
    id: "cm-chandan",
    username: "chandanmukherjee",
    kind: "member",
    full_name: "Chandan Mukherjee",
    bio: "Member documenting cultural heritage and community projects.",
    avatar_url: IMAGES.cmCulturalHeritage,
    location: "Kolkata",
    active: true,
    sort_order: 9,
    distinctions: [],
    testimonials: [],
  },
  {
    id: "cm-avijeet",
    username: "avijeetsheel",
    kind: "member",
    full_name: "Avijeet Sheel",
    bio: "Visiting photographer contributing landscape work from the hills.",
    avatar_url: IMAGES.asMountainLight,
    location: "Visiting",
    active: true,
    sort_order: 10,
    distinctions: [],
    testimonials: [],
  },
  {
    id: "cm-somnath",
    username: "somnathde",
    kind: "member",
    full_name: "Somnath De",
    bio: "Visiting contributor sharing festival and cultural series.",
    avatar_url: IMAGES.somnathDeepavali,
    location: "Visiting",
    active: true,
    sort_order: 11,
    distinctions: [],
    testimonials: [],
  },
  {
    id: "cm-biswarup",
    username: "biswarupghosh",
    kind: "member",
    full_name: "Biswarup Ghosh",
    bio: "Visiting street photographer guesting with IVAF exhibitions.",
    avatar_url: IMAGES.bgUrbanTales,
    location: "Visiting",
    active: true,
    sort_order: 12,
    distinctions: [],
    testimonials: [],
  },
  {
    id: "cm-ritankar",
    username: "ritankardas",
    kind: "member",
    full_name: "Ritankar Das",
    bio: "Visiting artist exploring ethereal light and atmosphere.",
    avatar_url: IMAGES.rdEtherealLight,
    location: "Visiting",
    active: true,
    sort_order: 13,
    distinctions: [],
    testimonials: [],
  },
  {
    id: "cm-debasree",
    username: "debasreedas",
    kind: "member",
    full_name: "Debasree Das",
    bio: "Visiting photographer contributing street-life studies.",
    avatar_url: IMAGES.ddStreetLife,
    location: "Visiting",
    active: true,
    sort_order: 14,
    distinctions: [],
    testimonials: [],
  },
  {
    id: "cm-sumit",
    username: "sumitbasu",
    kind: "member",
    full_name: "Sumit Basu",
    bio: "Visiting photographer sharing timeless documentary frames.",
    avatar_url: IMAGES.sumitTimeless,
    location: "Visiting",
    active: true,
    sort_order: 15,
    distinctions: [],
    testimonials: [],
  },
];

const MEMBER_BY_NAME = Object.fromEntries(
  COMMUNITY_MEMBERS.map((m) => [m.full_name, m]),
) as Record<string, CommunityMember>;

function defaultPlacements(
  section: GalleryItem["section"],
  published: boolean,
): PhotoPlacement[] {
  if (!published) return [];
  if (section === "behind_the_scenes") return ["behind_the_scenes", "hero"];
  if (section === "hero") return ["hero"];
  return ["profile", "gallery", "hero"];
}

function withMember(
  item: Omit<GalleryItem, "member_id" | "member_kind" | "upvotes" | "downvotes" | "votes" | "placements"> & {
    author: string;
    votes?: GalleryItem["votes"];
    placements?: PhotoPlacement[];
  },
): GalleryItem {
  const member = MEMBER_BY_NAME[item.author];
  const votes = item.votes ?? [];
  const counts = derivePhotoVoteCounts(votes);
  const synced = withSyncedPublished({
    placements: item.placements ?? defaultPlacements(item.section, item.published),
  });
  return {
    ...item,
    ...synced,
    caption: item.caption ?? item.title,
    member_id: member?.id,
    member_kind: member?.kind,
    votes,
    upvotes: counts.upvotes,
    downvotes: counts.downvotes,
  };
}

export const PORTFOLIO_ITEMS: GalleryItem[] = [
  withMember({
    id: "p1",
    section: "portfolio",
    title: "Ladakh Dreams",
    author: "Abhirup Bose",
    image_url: IMAGES.abLadakh,
    type: "wide",
    published: true,
    sort_order: 1,
    votes: [
      { member_id: "cm-dipak", value: "up", created_at: "2026-01-10T10:00:00Z" },
      { member_id: "cm-debabrata", value: "up", created_at: "2026-01-11T10:00:00Z" },
      { member_id: "cm-tapas", value: "up", created_at: "2026-01-12T10:00:00Z" },
    ],
  }),
  withMember({
    id: "p2",
    section: "portfolio",
    title: "The Cowboy",
    author: "Debabrata Hore",
    image_url: IMAGES.dhCowboy,
    type: "portrait",
    published: true,
    sort_order: 2,
    votes: [
      { member_id: "cm-abhirup", value: "up", created_at: "2026-01-10T10:00:00Z" },
      { member_id: "cm-sunita", value: "down", created_at: "2026-01-11T10:00:00Z" },
    ],
  }),
  withMember({ id: "p3", section: "portfolio", title: "Reflection", author: "Tapas Das", image_url: IMAGES.tdReflection, type: "square", published: true, sort_order: 3 }),
  withMember({ id: "p4", section: "portfolio", title: "Mountain Light", author: "Avijeet Sheel", image_url: IMAGES.asMountainLight, type: "wide", published: true, sort_order: 4 }),
  withMember({
    id: "p5",
    section: "portfolio",
    title: "Morning Saga",
    author: "Dipak Ray",
    image_url: IMAGES.drMorningSaga,
    type: "portrait",
    published: true,
    sort_order: 5,
    votes: [
      { member_id: "cm-abhirup", value: "up", created_at: "2026-02-01T10:00:00Z" },
      { member_id: "cm-swarup", value: "up", created_at: "2026-02-02T10:00:00Z" },
    ],
  }),
  withMember({ id: "p6", section: "portfolio", title: "Silent Moments", author: "Swarup Bera", image_url: IMAGES.sbSilentMoments, type: "square", published: true, sort_order: 6 }),
  withMember({ id: "p7", section: "portfolio", title: "Golden Hour", author: "Soumyoprabho Mukherjee", image_url: IMAGES.smGoldenHour, type: "wide", published: true, sort_order: 7 }),
  withMember({ id: "p8", section: "portfolio", title: "Deepavali", author: "Somnath De", image_url: IMAGES.somnathDeepavali, type: "portrait", published: true, sort_order: 8 }),
  withMember({ id: "p9", section: "portfolio", title: "Urban Tales", author: "Biswarup Ghosh", image_url: IMAGES.bgUrbanTales, type: "square", published: true, sort_order: 9 }),
  withMember({ id: "p10", section: "portfolio", title: "Ethereal Light", author: "Ritankar Das", image_url: IMAGES.rdEtherealLight, type: "wide", published: true, sort_order: 10 }),
  withMember({ id: "p11", section: "portfolio", title: "Cultural Heritage", author: "Chandan Mukherjee", image_url: IMAGES.cmCulturalHeritage, type: "portrait", published: true, sort_order: 11 }),
  withMember({ id: "p12", section: "portfolio", title: "Street Life", author: "Debasree Das", image_url: IMAGES.ddStreetLife, type: "square", published: true, sort_order: 12 }),
  withMember({ id: "p13", section: "portfolio", title: "Timeless", author: "Sumit Basu", image_url: IMAGES.sumitTimeless, type: "wide", published: true, sort_order: 13 }),
  withMember({
    id: "p14",
    section: "portfolio",
    title: "Lingshed Village",
    author: "Abhirup Bose",
    image_url: IMAGES.abLingshed,
    type: "portrait",
    published: true,
    sort_order: 14,
    votes: [{ member_id: "cm-dipak", value: "up", created_at: "2026-03-01T10:00:00Z" }],
  }),
  withMember({ id: "p15", section: "portfolio", title: "Working in the Field", author: "Tapas Das", image_url: IMAGES.tdFieldWork, type: "square", published: true, sort_order: 15 }),
  withMember({ id: "p16", section: "portfolio", title: "Serenity", author: "Dipak Ray", image_url: IMAGES.drSerenity, type: "wide", published: true, sort_order: 16 }),
  withMember({ id: "p17", section: "portfolio", title: "Zangla", author: "Abhirup Bose", image_url: IMAGES.abZangla, type: "wide", published: true, sort_order: 17 }),
  withMember({ id: "p18", section: "portfolio", title: "Transit", author: "Abhirup Bose", image_url: IMAGES.abTransit, type: "portrait", published: true, sort_order: 18 }),
  withMember({ id: "p19", section: "portfolio", title: "Monochrome Path", author: "Avijeet Sheel", image_url: IMAGES.asMono, type: "wide", published: true, sort_order: 19 }),
  withMember({ id: "p20", section: "portfolio", title: "Open Landscape", author: "Avijeet Sheel", image_url: IMAGES.asLandscape, type: "wide", published: true, sort_order: 20 }),
  withMember({ id: "p21", section: "portfolio", title: "Night Street", author: "Biswarup Ghosh", image_url: IMAGES.bgNight, type: "square", published: true, sort_order: 21 }),
  withMember({ id: "p22", section: "portfolio", title: "Market Light", author: "Biswarup Ghosh", image_url: IMAGES.bgMarket, type: "square", published: true, sort_order: 22 }),
  withMember({ id: "p23", section: "portfolio", title: "Morning Bath", author: "Dipak Ray", image_url: IMAGES.drMorningBath, type: "portrait", published: true, sort_order: 23 }),
  withMember({ id: "p24", section: "portfolio", title: "Servant of God", author: "Dipak Ray", image_url: IMAGES.drServantOfGod, type: "wide", published: true, sort_order: 24 }),
  withMember({ id: "p25", section: "portfolio", title: "River Mist", author: "Ritankar Das", image_url: IMAGES.rdMist, type: "wide", published: true, sort_order: 25 }),
  withMember({ id: "p26", section: "portfolio", title: "Dusk", author: "Ritankar Das", image_url: IMAGES.rdDusk, type: "portrait", published: true, sort_order: 26 }),
  withMember({ id: "p27", section: "portfolio", title: "Harbor Quiet", author: "Swarup Bera", image_url: IMAGES.sbHarbor, type: "square", published: true, sort_order: 27 }),
  withMember({ id: "p28", section: "portfolio", title: "Quiet Street", author: "Swarup Bera", image_url: IMAGES.sbQuietStreet, type: "wide", published: true, sort_order: 28 }),
  withMember({ id: "p29", section: "portfolio", title: "Imagination of Future", author: "Somnath De", image_url: IMAGES.somnathImagination, type: "portrait", published: true, sort_order: 29 }),
  withMember({ id: "p30", section: "portfolio", title: "Temple Steps", author: "Somnath De", image_url: IMAGES.somnathTemple, type: "wide", published: true, sort_order: 30 }),
  withMember({ id: "p31", section: "portfolio", title: "Courtyard Talk", author: "Tapas Das", image_url: IMAGES.tdGossip, type: "square", published: true, sort_order: 31 }),
  withMember({ id: "p32", section: "portfolio", title: "Temple Court", author: "Tapas Das", image_url: IMAGES.tdTemple, type: "wide", published: true, sort_order: 32 }),
  withMember({ id: "p33", section: "portfolio", title: "Alley Light", author: "Debasree Das", image_url: IMAGES.ddAlley, type: "square", published: true, sort_order: 33 }),
  withMember({ id: "p34", section: "portfolio", title: "Crowd Flow", author: "Debasree Das", image_url: IMAGES.ddCrowd, type: "wide", published: true, sort_order: 34 }),
  withMember({ id: "p35", section: "portfolio", title: "Frame One", author: "Sumit Basu", image_url: IMAGES.sumit001, type: "wide", published: true, sort_order: 35 }),
  withMember({ id: "p36", section: "portfolio", title: "Frame Two", author: "Sumit Basu", image_url: IMAGES.sumit002, type: "portrait", published: true, sort_order: 36 }),
  withMember({ id: "p37", section: "portfolio", title: "Festival Court", author: "IVAF Member", image_url: IMAGES.mrcFestival, type: "wide", published: true, sort_order: 37 }),
];

/** All published member photos for the unified gallery (all three kinds). */
export const UNIFIED_GALLERY: GalleryItem[] = PORTFOLIO_ITEMS.filter((i) => i.published);

/** @deprecated Prefer UNIFIED_GALLERY filtered by member_kind === "member" */
export const MEMBERS_GALLERY: GalleryItem[] = PORTFOLIO_ITEMS.filter(
  (i) => i.member_kind === "member",
).map((item, i) => ({
  ...item,
  id: `m${i + 1}`,
  section: "members" as const,
}));

export function getCommunityMember(username: string, opts?: { includeInactive?: boolean }) {
  const member = COMMUNITY_MEMBERS.find((m) => m.username === username);
  if (!member) return undefined;
  if (!opts?.includeInactive && !member.active) return undefined;
  return member;
}

export function getInternalMembers() {
  return COMMUNITY_MEMBERS.filter((m) => m.kind === "member" && m.active);
}

export function getPublicMembers() {
  return COMMUNITY_MEMBERS.filter((m) => m.active).sort((a, b) => a.sort_order - b.sort_order);
}

export function getMemberPhotos(memberId: string) {
  return UNIFIED_GALLERY.filter(
    (i) => i.member_id === memberId && (i.placements ?? []).includes("profile"),
  );
}

export function getPhotosByKind(kind: CommunityMemberKind) {
  return UNIFIED_GALLERY.filter((i) => i.member_kind === kind);
}

/** Getter: votes this member has cast on gallery photos (one up or down per photo). */
export function getMemberPhotoVotes(memberId: string) {
  return getVotesCastByMember(memberId, UNIFIED_GALLERY);
}

function withBts(
  item: Omit<GalleryItem, "placements"> & { placements?: PhotoPlacement[] },
): GalleryItem {
  return withSyncedPublished({
    ...item,
    placements: item.placements ?? defaultPlacements(item.section, item.published),
  });
}

export const BTS_GALLERY: GalleryItem[] = [
  withBts({ id: "b1", section: "behind_the_scenes", title: "Field Workshop", author: "IVAF Team", image_url: IMAGES.tdFieldWork, type: "wide", published: true, sort_order: 1 }),
  withBts({ id: "b2", section: "behind_the_scenes", title: "Critique Session", author: "IVAF Team", image_url: IMAGES.smCritique, type: "square", published: true, sort_order: 2 }),
  withBts({ id: "b3", section: "behind_the_scenes", title: "Exhibition Setup", author: "IVAF Team", image_url: IMAGES.cmExhibition, type: "wide", published: true, sort_order: 3 }),
  withBts({ id: "b4", section: "behind_the_scenes", title: "Mentor Walk", author: "IVAF Team", image_url: IMAGES.drTraditionModernity, type: "portrait", published: true, sort_order: 4 }),
  withBts({ id: "b5", section: "behind_the_scenes", title: "Print Review", author: "IVAF Team", image_url: IMAGES.award, type: "wide", published: true, sort_order: 5 }),
  withBts({ id: "b6", section: "behind_the_scenes", title: "Camp Morning", author: "IVAF Team", image_url: IMAGES.abLadakh, type: "wide", published: true, sort_order: 6 }),
  withBts({ id: "b7", section: "behind_the_scenes", title: "Courtyard Mentoring", author: "IVAF Team", image_url: IMAGES.tdGossip, type: "square", published: true, sort_order: 7 }),
  withBts({ id: "b8", section: "behind_the_scenes", title: "Temple Walk", author: "IVAF Team", image_url: IMAGES.mrcTemple, type: "wide", published: true, sort_order: 8 }),
  withBts({ id: "b9", section: "behind_the_scenes", title: "Street Session", author: "IVAF Team", image_url: IMAGES.bgStreet, type: "portrait", published: true, sort_order: 9 }),
];

/** Deduped hero collage pool: HERO_IMAGES + gallery/seed photos (excludes logos/awards). */
export const HERO_PHOTO_POOL: string[] = Array.from(
  new Set([
    ...HERO_IMAGES,
    ...PORTFOLIO_ITEMS.map((i) => i.image_url),
    ...MEMBERS_GALLERY.map((i) => i.image_url),
    ...BTS_GALLERY.map((i) => i.image_url),
  ]),
).filter((src) => !/award|logo/i.test(src));

/** Title + author for lightbox captions (hero-only images + published galleries). */
const HERO_ONLY_CREDITS: { image_url: string; title: string; author: string }[] = [
  { image_url: IMAGES.dhStillWaters, title: "Still Waters", author: "Debabrata Hore" },
  { image_url: IMAGES.abRainbowOverLake, title: "Rainbow over Lake", author: "Abhirup Bose" },
  { image_url: IMAGES.asValleyLight, title: "Valley Light", author: "Avijeet Sheel" },
  { image_url: IMAGES.smRiverSteps, title: "River Steps", author: "Soumyoprabho Mukherjee" },
  { image_url: IMAGES.rdEveningGlow, title: "Evening Glow", author: "Ritankar Das" },
  { image_url: IMAGES.abZangla, title: "Zangla", author: "Abhirup Bose" },
  { image_url: IMAGES.drMorningBath, title: "Morning Bath", author: "Dipak Ray" },
  { image_url: IMAGES.asLandscape, title: "Open Landscape", author: "Avijeet Sheel" },
];

export const PHOTO_CREDITS: Record<string, { title: string; author: string }> = Object.fromEntries(
  [
    ...HERO_ONLY_CREDITS,
    ...PORTFOLIO_ITEMS,
    ...MEMBERS_GALLERY,
    ...BTS_GALLERY,
  ].map((item) => [item.image_url, { title: item.title, author: item.author }]),
);

export const DISTINCTION_TYPES: DistinctionType[] = [
  {
    id: "dt-aivf",
    name: "AIVF",
    slug: "aivf",
    description: "Associate of the Indian Visual Arts Foundation.",
    fee_usd: 45,
    reapply_fee_usd: 22.5,
    format: "Portfolio review and application through IVAF.",
    certificate_url: IMAGES.award,
    badge_url: IMAGES.badgeAivf,
    criteria: ["Portfolio demonstrating artistic consistency", "Evidence of exhibition or publication"],
    rewards: ["AIVF certificate", "Distinguished member badge", "Listing on IVAF Distinguished Members"],
    active: true,
    sort_order: 1,
  },
  {
    id: "dt-fivf",
    name: "FIVF",
    slug: "fivf",
    description: "Fellow of the Indian Visual Arts Foundation.",
    fee_usd: 85,
    reapply_fee_usd: 42.5,
    format: "Advanced portfolio and sustained contribution.",
    certificate_url: IMAGES.award,
    badge_url: IMAGES.badgeFivf,
    criteria: ["Advanced portfolio", "Sustained exhibition record"],
    rewards: ["FIVF certificate", "Distinguished member badge", "Priority exhibition access"],
    active: true,
    sort_order: 2,
  },
  {
    id: "dt-mivf",
    name: "MIVF",
    slug: "mivf",
    description: "Master of the Indian Visual Arts Foundation.",
    fee_usd: 120,
    reapply_fee_usd: 60,
    format: "Master-level body of work and mentoring contribution.",
    certificate_url: IMAGES.award,
    badge_url: IMAGES.badgeMivf,
    criteria: ["Master-level body of work", "Demonstrated excellence over multiple years"],
    rewards: ["MIVF certificate", "Featured placement", "Invitation to mentor"],
    active: true,
    sort_order: 3,
  },
  {
    id: "dt-hon-ivaf",
    name: "Hon.IVAF",
    slug: "hon-ivaf",
    description: "Honorary distinction of the Indian Visual Arts Foundation.",
    fee_usd: 0,
    reapply_fee_usd: 0,
    format: "By invitation / recognition of lifelong contribution.",
    certificate_url: IMAGES.award,
    badge_url: IMAGES.badgeHonIvaf,
    criteria: ["Exceptional contribution to IVAF or Indian visual arts"],
    rewards: ["Hon.IVAF recognition", "Distinguished member badge"],
    active: true,
    sort_order: 4,
  },
];

export const PROGRAMS: Program[] = [
  {
    id: "course-basic",
    kind: "course",
    title: "Basic Photography",
    slug: "basic-photography",
    description: "Master the fundamentals of composition, exposure, and lighting. Perfect for those starting their journey with a DSLR or Mirrorless camera.",
    image_url: IMAGES.smCritique,
    level: "Beginner",
    location: "Kolkata",
    price_inr: 4500,
    features: ["Camera Settings", "Composition Rules", "Natural Lighting", "Post-Processing"],
    active: true,
    sort_order: 1,
  },
  {
    id: "course-street",
    kind: "course",
    title: "Street & Documentary",
    slug: "street-documentary",
    description: "Learn to capture the soul of the streets. This course focuses on storytelling, candid moments, and an ethical approach to public photography.",
    image_url: IMAGES.drTraditionModernity,
    level: "Advanced",
    location: "Kolkata",
    price_inr: 7500,
    features: ["Visual Storytelling", "Candid Approach", "Editing Workflow", "Project Building"],
    active: true,
    sort_order: 2,
  },
  {
    id: "session-mentorship",
    kind: "session",
    title: "Mentorship",
    slug: "mentorship",
    description: "One-to-one mentoring with IVAF faculty — goals, project direction, and sustained craft development.",
    image_url: IMAGES.mrcCourtyard,
    location: "Kolkata / online",
    price_inr: 3500,
    features: ["Goal setting", "Project reviews", "Portfolio direction"],
    active: true,
    sort_order: 3,
  },
  {
    id: "session-portfolio-review",
    kind: "session",
    title: "Portfolio Review",
    slug: "portfolio-review",
    description: "A focused review of your body of work with written notes and next-step recommendations.",
    image_url: IMAGES.smSteps,
    location: "IVAF Studio, Kolkata",
    price_inr: 1500,
    features: ["Portfolio audit", "Written feedback", "Edit suggestions"],
    active: true,
    sort_order: 4,
  },
  {
    id: "session-exhibition-curation",
    kind: "session",
    title: "Exhibition Curation",
    slug: "exhibition-curation",
    description: "Curatorial guidance for selecting, sequencing, and presenting a cohesive exhibition body of work.",
    image_url: IMAGES.cmExhibition,
    location: "IVAF Studio, Kolkata",
    price_inr: 5000,
    features: ["Edit & sequencing", "Wall plan guidance", "Artist statement review"],
    active: true,
    sort_order: 5,
  },
  {
    id: "session-archival-printing",
    kind: "session",
    title: "Archival Printing",
    slug: "archival-printing",
    description: "Museum-quality fine art prints on archival papers with color-managed output for exhibition or collection.",
    image_url: IMAGES.award,
    location: "IVAF Studio, Kolkata",
    price_inr: 2500,
    features: ["Archival papers", "Color management", "Edition prints"],
    active: true,
    sort_order: 6,
  },
  {
    id: "event-faces",
    kind: "event",
    event_category: "exhibition",
    title: "Faces of Resilience - Open Exhibition",
    slug: "faces-of-resilience",
    description: "Join the opening night of Project 2024. Meet the artists, walk the gallery, and celebrate visual storytelling.",
    image_url: IMAGES.cmExhibition,
    location: "Kalighat, Kolkata",
    starts_at: "2026-08-15T18:00:00+05:30",
    price_inr: 0,
    features: ["Gallery walk", "Artist meet", "Print viewing"],
    active: true,
    sort_order: 7,
  },
  {
    id: "camp-ladakh",
    kind: "camp",
    title: "Ladakh Light Camp",
    slug: "ladakh-light-camp",
    description: "A week-long immersive camp focused on high-altitude landscapes, village life, and documentary practice.",
    image_url: IMAGES.abZangla,
    location: "Ladakh",
    starts_at: "2026-10-10T08:00:00+05:30",
    ends_at: "2026-10-17T18:00:00+05:30",
    price_inr: 45000,
    features: ["Guided shoots", "Daily reviews", "Stay & logistics support", "Final edit workshop"],
    active: true,
    sort_order: 8,
  },
  {
    id: "camp-sunderban",
    kind: "camp",
    title: "Sundarbans Nature Camp",
    slug: "sundarbans-nature-camp",
    description: "Explore mangrove ecosystems and wildlife photography with expert guides.",
    image_url: IMAGES.asMountainLight,
    location: "Sundarbans",
    starts_at: "2026-11-20T07:00:00+05:30",
    ends_at: "2026-11-23T18:00:00+05:30",
    price_inr: 18000,
    features: ["Boat expeditions", "Nature mentoring", "Group critiques"],
    active: true,
    sort_order: 9,
  },
];

export const DEMO_VERIFIED_APPLICATIONS: DistinctionApplication[] = [
  {
    id: "app-verified-1",
    distinction_type_id: "dt-mivf",
    full_name: "Sunita Aich",
    email: "sunita@example.com",
    phone: "+91 90000 00001",
    bio: "Documentary photographer exploring resilience across rural Bengal.",
    image_urls: [IMAGES.award, IMAGES.cmExhibition, IMAGES.somnathDeepavali],
    status: "certified",
    payment_status: "paid",
    locked_preview: false,
    certified_at: "2026-03-01T10:00:00Z",
    created_at: "2026-02-10T10:00:00Z",
  },
  {
    id: "app-verified-2",
    distinction_type_id: "dt-aivf",
    full_name: "Abhirup Bose",
    email: "abhirup@example.com",
    phone: "+91 90000 00002",
    bio: "Travel and landscape photographer known for Himalayan series.",
    image_urls: [IMAGES.abLadakh, IMAGES.abLingshed, IMAGES.abRainbowOverLake],
    status: "certified",
    payment_status: "paid",
    locked_preview: false,
    certified_at: "2026-04-12T10:00:00Z",
    created_at: "2026-03-20T10:00:00Z",
  },
  {
    id: "app-verified-3",
    distinction_type_id: "dt-fivf",
    full_name: "Dipak Ray",
    email: "dipak@example.com",
    phone: "+91 90000 00003",
    bio: "Street and documentary practitioner with a focus on tradition and modernity.",
    image_urls: [IMAGES.drMorningSaga, IMAGES.drSerenity, IMAGES.drTraditionModernity],
    status: "certified",
    payment_status: "paid",
    locked_preview: false,
    certified_at: "2026-05-01T10:00:00Z",
    created_at: "2026-04-01T10:00:00Z",
  },
];

export const DEMO_ADMIN: Profile = {
  id: "demo-admin",
  email: "admin@ivaf.in",
  full_name: "IVAF Admin",
  role: "admin",
  created_at: new Date().toISOString(),
};
