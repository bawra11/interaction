/** Page & section copy tokens — keep UI free of hardcoded marketing text. */
export const PAGE_COPY = {
  meta: {
    title: "IVAF - Indian Visual Arts Foundation",
    description:
      "Preserving and promoting the rich visual heritage of India through distinctions, courses, exhibitions, and curated galleries.",
  },

  home: {
    hero: {
      eyebrow: "Curated Visions from",
      titleLines: ["INDIAN VISUAL ARTS", "FOUNDATION"] as const,
    },
    aboutCta: "View Members",
    distinctionCta: "View Services",
    learnCta: "View Learn",
    faqContactPrompt: "Can't find what you're looking for?",
    faqContactCta: "Contact us directly.",
  },

  about: {
    eyebrow: "About Us",
    title: "We Are IVAF",
    body: "The Indian Visual Arts Foundation is dedicated to preserving and promoting the rich visual heritage of India. Through a blend of distinction services, educational courses, and curated exhibitions, we provide a platform for artists to explore Thematic, Nature, Architecture, and Conceptual photography.",
    featureTitle: "FACES OF RESILIENCE",
    featureSubtitle: "PROJECT 2024",
    featureAlt: "Culture",
  },

  distinction: {
    eyebrow: "What We Do",
    title: "Distinction Service",
    body: "We offer specialized photography distinction pathways with clear criteria, meaningful rewards, and a guided application process culminating in international payment and verification.",
    highlights: [
      "Portfolio Reviews",
      "Exhibition Curation",
      "Archival Printing",
      "Mentorship Programs",
    ] as const,
    photographedByLabel: "Photographed by",
    photographedByName: "Sunita Aich",
    awardAlt: "Distinction",
    pathwaysEyebrow: "Distinction Pathways",
    pathwaysTitle: "Choose your distinction",
    pathwaysBody:
      "Explore eligibility, submit your portfolio for review, and complete international card payment via Stripe.",
    viewDistinctionsCta: "View Distinctions",
    distinguishedMembersCta: "Distinguished Members",
    criteriaHeading: "Criteria",
    rewardsHeading: "Rewards",
    applyPrefix: "Apply for",
  },

  learn: {
    eyebrow: "Learn With Us",
    title: "Our Courses",
    homeBody:
      "Build your craft through structured courses, then join events and photography tours that connect you with the community.",
    pageBody:
      "Build your craft through structured courses, then join exhibitions, critiques, and community gatherings.",
    navCourses: "Courses",
    navEvents: "Events",
    navTours: "Photography Tours",
    courses: {
      eyebrow: "Courses",
      title: "Photography Courses",
      body: "From fundamentals to documentary craft — paid enrollments use Razorpay; free courses skip payment.",
    },
    events: {
      eyebrow: "Events",
      title: "Upcoming Events",
      body: "Exhibition openings, critiques, and community gatherings. Free events skip payment; paid events use Razorpay.",
    },
    tours: {
      eyebrow: "Tours",
      title: "Photography Tours",
      body: "Multi-day field tours with mentoring, reviews, and Razorpay payment for enrollment.",
    },
  },

  gallery: {
    eyebrow: "Portfolio",
    title: "Explore Our Photography Work",
    body: "Photographs from distinguished, internal, and visiting members — filter by type above the grid.",
    behindTheScenesLink: "Behind the Scenes",
    membersLink: "Members",
  },

  members: {
    eyebrow: "Community",
    title: "Our Members",
    description:
      "Distinguished, internal, and visiting members. Filter by type, then tap a profile for details and photographs.",
  },

  distinguished: {
    eyebrow: "Distinguished Members",
    title: "Verified distinction recipients",
    description:
      "After successful verification, recipients and their photographs are featured here. Tap a card to open their profile.",
    empty: "No certified distinctions yet.",
  },

  behindTheScenes: {
    eyebrow: "Process",
    title: "Behind the Scenes",
    description: "Workshops, critiques, exhibition setups, and field days — the making of IVAF.",
  },

  faq: {
    eyebrow: "FAQ",
    title: "Frequently Asked Questions",
  },

  footer: {
    tagline: "Capturing the essence of life through the lens.\nJoin us in our journey of visual storytelling.",
    contactHeading: "Contact Us",
    exploreHeading: "Explore",
    exploreLinks: [
      { href: "/about", label: "About IVAF" },
      { href: "/gallery", label: "Our Portfolio" },
      { href: "/distinctions", label: "Distinction Services" },
      { href: "/learn#courses", label: "Photography Courses" },
      { href: "/learn#events", label: "Latest Events" },
      { href: "/learn#tours", label: "Photography Tours" },
      { href: "/members", label: "Members" },
      { href: "/distinguished", label: "Distinguished Members" },
      { href: "/behind-the-scenes", label: "Behind the Scenes" },
    ] as const,
    rightsSuffix: "Indian Visual Arts Foundation. All rights reserved.",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    logoAlt: "IVAF Logo",
  },

  camps: {
    eyebrow: "Immersive Camps",
    title: "Photography camps",
    description: "Multi-day field camps with mentoring, reviews, and Razorpay payment for enrollment.",
  },

  registrationSuccess: {
    eyebrow: "Confirmed",
    title: "Registration successful",
    description: "You are registered. A confirmation email will be sent when mail delivery is configured.",
    recorded: "Registration recorded.",
    backHome: "Back home",
  },

  distinctionSuccess: {
    eyebrow: "Submission locked",
    title: "Payment received — preview locked",
    description:
      "Your distinction application is paid and locked for review. You can view a read-only preview below until an admin verifies your portfolio.",
    notFound: "Application not found.",
    lockedBadge: "Locked preview",
    backToDistinctions: "Back to distinctions",
  },
} as const;
