import type {
  DistinctionApplication,
  DistinctionType,
  GalleryItem,
  Program,
  Profile,
} from "../types";

export const SITE = {
  name: "Indian Visual Arts Foundation",
  shortName: "IVAF",
  email: "team@ivaf.in",
  phone: "+91 98300 23603",
  address: "17, Sardar Shankar Rd, Lake Market, Kalighat, Kolkata, West Bengal 700026",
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

export const FAQS = [
  {
    question: "WHAT TYPE OF PHOTOGRAPHY DO YOU SPECIALIZE IN?",
    answer:
      "We specialize in a broad range of photography styles including documentary, street, portrait, and fine art conceptual photography, focusing on capturing the essence of Indian culture.",
  },
  {
    question: "WHAT IS YOUR EDITING PROCESS LIKE?",
    answer:
      "Our editing process involves color correction, exposure balancing, and signature grading to ensure a timeless, cinematic look while maintaining the authenticity of the moment.",
  },
  {
    question: "HOW CAN I BOOK A SESSION WITH YOU?",
    answer:
      "You can book a session by visiting our Contact section or emailing us directly. We require a 50% deposit to secure your date.",
  },
  {
    question: "ARE DIGITAL FILES INCLUDED IN YOUR PACKAGES?",
    answer:
      "Yes, high-resolution digital files are included in all our premium packages, delivered via a secure private online gallery.",
  },
  {
    question: "DO YOU OFFER PRINTS OF YOUR PHOTOGRAPHS?",
    answer:
      "Absolutely. We offer museum-quality fine art prints on various archival papers. Please inquire via email for our print catalog.",
  },
];

export const ABOUT_ACCORDION = [
  {
    title: "Travel",
    body: "Explore breathtaking destinations through our lens. From remote Himalayan villages to vibrant cityscapes, our travel photography captures the essence of places and the stories they hold.",
  },
  {
    title: "Conceptual",
    body: "Pushing boundaries of visual storytelling through abstract and thought-provoking imagery. Our conceptual work challenges perception and invites viewers to interpret deeper meanings.",
  },
  {
    title: "Street",
    body: "Candid moments of everyday life captured in urban environments. Our street photography documents the raw, unscripted beauty of human interactions and city rhythms.",
  },
  {
    title: "High Fashion",
    body: "Elevating style through artistic vision. Our high fashion photography blends couture aesthetics with creative direction to produce stunning editorial and commercial imagery.",
  },
];

export const HERO_IMAGES = [
  "/images/DH_P1120205-1.jpg",
  "/images/AB_Rainbow over Lake.jpg",
  "/images/Somnath_Deepavali.jpg",
  "/images/AS_DSC5451.jpg",
  "/images/DSC_1670 choto soumyo.jpg",
  "/images/CM_DSC_4336.jpg",
  "/images/RDxDSC_7892.jpg",
];

export const PORTFOLIO_ITEMS: GalleryItem[] = [
  { id: "p1", section: "portfolio", title: "Ladakh Dreams", author: "Abhirup Bose", image_url: "/images/AB_LD_15.jpg", type: "wide", published: true, sort_order: 1 },
  { id: "p2", section: "portfolio", title: "The Cowboy", author: "Debabrata Hore", image_url: "/images/DH_Cowboy.jpg", type: "portrait", published: true, sort_order: 2 },
  { id: "p3", section: "portfolio", title: "Reflection", author: "Tapas Das", image_url: "/images/TD_Reflection.jpg", type: "square", published: true, sort_order: 3 },
  { id: "p4", section: "portfolio", title: "Mountain Light", author: "Avijeet Sheel", image_url: "/images/AS_DSC5687.jpg", type: "wide", published: true, sort_order: 4 },
  { id: "p5", section: "portfolio", title: "Morning Saga", author: "Dipak Ray", image_url: "/images/DR_Morning Saga.jpg", type: "portrait", published: true, sort_order: 5 },
  { id: "p6", section: "portfolio", title: "Silent Moments", author: "Swarup Bera", image_url: "/images/SB_DSC_1118.jpg", type: "square", published: true, sort_order: 6 },
  { id: "p7", section: "portfolio", title: "Golden Hour", author: "Soumyoprabho Mukherjee", image_url: "/images/SM_IMG_0940.jpg", type: "wide", published: true, sort_order: 7 },
  { id: "p8", section: "portfolio", title: "Deepavali", author: "Somnath De", image_url: "/images/Somnath_Deepavali.jpg", type: "portrait", published: true, sort_order: 8 },
  { id: "p9", section: "portfolio", title: "Urban Tales", author: "Biswarup Ghosh", image_url: "/images/BG_DSC_0939.jpg", type: "square", published: true, sort_order: 9 },
  { id: "p10", section: "portfolio", title: "Ethereal Light", author: "Ritankar Das", image_url: "/images/RD_xDSC_3998.jpg", type: "wide", published: true, sort_order: 10 },
  { id: "p11", section: "portfolio", title: "Cultural Heritage", author: "Chandan Mukherjee", image_url: "/images/CM_DSC_4336.jpg", type: "portrait", published: true, sort_order: 11 },
  { id: "p12", section: "portfolio", title: "Street Life", author: "Debasree Das", image_url: "/images/DD_xDSC05599.jpg", type: "square", published: true, sort_order: 12 },
  { id: "p13", section: "portfolio", title: "Timeless", author: "Sumit Basu", image_url: "/images/Sumit_003.jpg", type: "wide", published: true, sort_order: 13 },
  { id: "p14", section: "portfolio", title: "Lingshed Village", author: "Abhirup Bose", image_url: "/images/AB_Lingshed_1.jpg", type: "portrait", published: true, sort_order: 14 },
  { id: "p15", section: "portfolio", title: "Working in the Field", author: "Tapas Das", image_url: "/images/TD_Working in the field.jpg", type: "square", published: true, sort_order: 15 },
  { id: "p16", section: "portfolio", title: "Serenity", author: "Dipak Ray", image_url: "/images/DR_Serenity.jpg", type: "wide", published: true, sort_order: 16 },
];

export const MEMBERS_GALLERY: GalleryItem[] = PORTFOLIO_ITEMS.slice(0, 8).map((item, i) => ({
  ...item,
  id: `m${i + 1}`,
  section: "members" as const,
}));

export const BTS_GALLERY: GalleryItem[] = [
  { id: "b1", section: "behind_the_scenes", title: "Field Workshop", author: "IVAF Team", image_url: "/images/TD_Working in the field.jpg", type: "wide", published: true, sort_order: 1 },
  { id: "b2", section: "behind_the_scenes", title: "Critique Session", author: "IVAF Team", image_url: "/images/SM_IMG_0912.jpg", type: "square", published: true, sort_order: 2 },
  { id: "b3", section: "behind_the_scenes", title: "Exhibition Setup", author: "IVAF Team", image_url: "/images/CM_DSC_2543-Edit.jpg", type: "wide", published: true, sort_order: 3 },
  { id: "b4", section: "behind_the_scenes", title: "Mentor Walk", author: "IVAF Team", image_url: "/images/DR_Tradition and modernity.jpg", type: "portrait", published: true, sort_order: 4 },
  { id: "b5", section: "behind_the_scenes", title: "Print Review", author: "IVAF Team", image_url: "/images/award.png", type: "wide", published: true, sort_order: 5 },
  { id: "b6", section: "behind_the_scenes", title: "Camp Morning", author: "IVAF Team", image_url: "/images/AB_LD_15.jpg", type: "wide", published: true, sort_order: 6 },
];

export const DISTINCTION_TYPES: DistinctionType[] = [
  {
    id: "dt-afiap",
    name: "AFIAP Distinction",
    slug: "afiap",
    description: "Artist FIAP recognition for photographers with a strong international exhibition record.",
    fee_usd: 85,
    criteria: [
      "Minimum 40 accepted works in international salons",
      "Acceptances across at least 15 different salons",
      "Works must span a minimum of 2 years",
      "Portfolio demonstrating artistic consistency",
    ],
    rewards: [
      "Official AFIAP certificate",
      "Listing on IVAF Distinguished Members gallery",
      "Priority access to IVAF exhibitions",
      "Certified member badge on profile",
    ],
    active: true,
  },
  {
    id: "dt-efiap",
    name: "EFIAP Distinction",
    slug: "efiap",
    description: "Excellence FIAP for photographers with an advanced, sustained salon record.",
    fee_usd: 120,
    criteria: [
      "Minimum 250 acceptances with 50 different works",
      "Acceptances in at least 30 salons across 20 countries",
      "Demonstrated excellence over multiple years",
      "Curated portfolio of 20 representative images",
    ],
    rewards: [
      "Official EFIAP certificate",
      "Featured carousel placement on IVAF site",
      "Invitation to mentor workshops",
      "Certified member badge and press kit",
    ],
    active: true,
  },
  {
    id: "dt-ivaf-artist",
    name: "IVAF Artist Distinction",
    slug: "ivaf-artist",
    description: "IVAF's own recognition for outstanding visual storytelling rooted in Indian heritage.",
    fee_usd: 45,
    criteria: [
      "Portfolio of 10–15 cohesive images",
      "Artist statement (300–500 words)",
      "Evidence of local or national exhibition/publication",
      "Alignment with IVAF thematic pillars",
    ],
    rewards: [
      "IVAF Artist certificate",
      "Publication in Distinguished Members carousel",
      "Members gallery access",
      "Discount on future IVAF courses and camps",
    ],
    active: true,
  },
];

export const PROGRAMS: Program[] = [
  {
    id: "course-basic",
    kind: "course",
    title: "Basic Photography",
    slug: "basic-photography",
    description: "Master the fundamentals of composition, exposure, and lighting. Perfect for those starting their journey with a DSLR or Mirrorless camera.",
    image_url: "/images/SM_IMG_0912.jpg",
    level: "Beginner",
    location: "Kolkata",
    price_inr: 4500,
    features: ["Camera Settings", "Composition Rules", "Natural Lighting", "Post-Processing"],
    active: true,
  },
  {
    id: "course-street",
    kind: "course",
    title: "Street & Documentary",
    slug: "street-documentary",
    description: "Learn to capture the soul of the streets. This course focuses on storytelling, candid moments, and an ethical approach to public photography.",
    image_url: "/images/DR_Tradition and modernity.jpg",
    level: "Advanced",
    location: "Kolkata",
    price_inr: 7500,
    features: ["Visual Storytelling", "Candid Approach", "Editing Workflow", "Project Building"],
    active: true,
  },
  {
    id: "event-faces",
    kind: "event",
    title: "Faces of Resilience — Open Exhibition",
    slug: "faces-of-resilience",
    description: "Join the opening night of Project 2024. Meet the artists, walk the gallery, and celebrate visual storytelling.",
    image_url: "/images/CM_DSC_2543-Edit.jpg",
    location: "Kalighat, Kolkata",
    starts_at: "2026-08-15T18:00:00+05:30",
    price_inr: 0,
    features: ["Gallery walk", "Artist meet", "Print viewing"],
    active: true,
  },
  {
    id: "event-critique",
    kind: "event",
    title: "Monthly Portfolio Critique",
    slug: "monthly-critique",
    description: "Bring 8–12 images for a guided critique session with IVAF mentors.",
    image_url: "/images/award.png",
    location: "IVAF Studio, Kolkata",
    starts_at: "2026-09-05T16:00:00+05:30",
    price_inr: 999,
    features: ["Live critique", "Written feedback", "Networking"],
    active: true,
  },
  {
    id: "camp-ladakh",
    kind: "camp",
    title: "Ladakh Light Camp",
    slug: "ladakh-light-camp",
    description: "A week-long immersive camp focused on high-altitude landscapes, village life, and documentary practice.",
    image_url: "/images/AB_LD_15.jpg",
    location: "Ladakh",
    starts_at: "2026-10-10T08:00:00+05:30",
    ends_at: "2026-10-17T18:00:00+05:30",
    price_inr: 45000,
    features: ["Guided shoots", "Daily reviews", "Stay & logistics support", "Final edit workshop"],
    active: true,
  },
  {
    id: "camp-sunderban",
    kind: "camp",
    title: "Sundarbans Nature Camp",
    slug: "sundarbans-nature-camp",
    description: "Explore mangrove ecosystems and wildlife photography with expert guides.",
    image_url: "/images/AS_DSC5687.jpg",
    location: "Sundarbans",
    starts_at: "2026-11-20T07:00:00+05:30",
    ends_at: "2026-11-23T18:00:00+05:30",
    price_inr: 18000,
    features: ["Boat expeditions", "Nature mentoring", "Group critiques"],
    active: true,
  },
];

export const DEMO_VERIFIED_APPLICATIONS: DistinctionApplication[] = [
  {
    id: "app-verified-1",
    distinction_type_id: "dt-ivaf-artist",
    full_name: "Sunita Aich",
    email: "sunita@example.com",
    phone: "+91 90000 00001",
    bio: "Documentary photographer exploring resilience across rural Bengal.",
    image_urls: ["/images/award.png", "/images/CM_DSC_2543-Edit.jpg", "/images/Somnath_Deepavali.jpg"],
    status: "verified",
    payment_status: "paid",
    locked_preview: false,
    verified_at: "2026-03-01T10:00:00Z",
    created_at: "2026-02-10T10:00:00Z",
  },
  {
    id: "app-verified-2",
    distinction_type_id: "dt-afiap",
    full_name: "Abhirup Bose",
    email: "abhirup@example.com",
    phone: "+91 90000 00002",
    bio: "Travel and landscape photographer known for Himalayan series.",
    image_urls: ["/images/AB_LD_15.jpg", "/images/AB_Lingshed_1.jpg", "/images/AB_Rainbow over Lake.jpg"],
    status: "verified",
    payment_status: "paid",
    locked_preview: false,
    verified_at: "2026-04-12T10:00:00Z",
    created_at: "2026-03-20T10:00:00Z",
  },
  {
    id: "app-verified-3",
    distinction_type_id: "dt-efiap",
    full_name: "Dipak Ray",
    email: "dipak@example.com",
    phone: "+91 90000 00003",
    bio: "Street and documentary practitioner with a focus on tradition and modernity.",
    image_urls: ["/images/DR_Morning Saga.jpg", "/images/DR_Serenity.jpg", "/images/DR_Tradition and modernity.jpg"],
    status: "verified",
    payment_status: "paid",
    locked_preview: false,
    verified_at: "2026-05-01T10:00:00Z",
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
