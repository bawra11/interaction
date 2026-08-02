/** Page & section copy tokens - keep UI free of hardcoded marketing text. */
export const PAGE_COPY = {
  meta: {
    title: "Goonj Gufa — Stories That Stay.",
    description:
      "Outdoor adventures and travel stories with Goonj Gufa. Browse trips, meet travelers, and explore the journal.",
  },

  home: {
    hero: {
      eyebrow: "Stories That Stay.",
      titleLines: ["GOONJ", "GUFA"] as const,
    },
    aboutCta: "View Travelers",
    tripsCta: "Explore Trips",
    learnCta: "View Trips",
    faqContactPrompt: "Can't find what you're looking for?",
    faqContactCta: "Contact us directly.",
  },

  about: {
    eyebrow: "About Us",
    title: "We Are Goonj Gufa",
    body: "Goonj Gufa is an outdoor adventure collective for travelers who chase peaks, skies, highs, emerald trails, and coastal roads — and bring home stories that stay.",
    featureTitle: "STORIES THAT STAY",
    featureSubtitle: "ON THE ROAD",
    featureAlt: "Adventure",
  },

  trips: {
    eyebrow: "Trips",
    title: "Where will you go next?",
    pageBody:
      "Five storylines of adventure — peaks, sky, highs, emerald trails, and coastal roads. Paid enrollments use offline payment slips; free trips skip proof.",
    navPeaks: "Peaks",
    navSky: "Sky",
    navHighs: "Highs",
    navEmerald: "Emerald",
    navCoastal: "Coastal",
    peaks: {
      script: "peek into",
      keyword: "PEAKS",
      body: "Mountain journeys, ridge walks, and high-country storytelling.",
      theme: "peaks" as const,
    },
    sky: {
      script: "kingdom of",
      keyword: "SKY",
      body: "Wide-open horizons, stargazing, and airy day trips above the clouds.",
      theme: "sky" as const,
    },
    highs: {
      script: "highest",
      keyword: "HIGHS",
      body: "Adrenaline lines — ski days, summit pushes, and big vertical days.",
      theme: "highs" as const,
    },
    emerald: {
      script: "excitement",
      keyword: "EMERALD",
      keywordFirst: true,
      body: "Forest trails, green valleys, and deep-wood camping stories.",
      theme: "emerald" as const,
    },
    coastal: {
      script: "curiosity",
      keyword: "COASTAL",
      keywordFirst: true,
      body: "Shorelines, salt air, and slow roads along the water.",
      theme: "coastal" as const,
    },
  },

  /** @deprecated Use PAGE_COPY.trips — kept for transitional imports */
  programs: {
    eyebrow: "Trips",
    title: "Where will you go next?",
    pageBody:
      "Five storylines of adventure — peaks, sky, highs, emerald trails, and coastal roads.",
    navCourses: "Peaks",
    navSessions: "Sky",
    navTours: "Highs",
    navExhibitions: "Emerald",
    tours: {
      eyebrow: "Highs",
      title: "highest HIGHS",
      body: "Adrenaline lines — ski days, summit pushes, and big vertical days.",
    },
  },

  /** @deprecated Use PAGE_COPY.trips */
  learn: {
    eyebrow: "Trips",
    title: "Adventure trips",
    homeBody: "Browse peaks, sky, highs, emerald, and coastal trips — then register when you're ready.",
    pageBody: "Structured and bookable adventure trips across five storylines.",
    navCourses: "Peaks",
    navSessions: "Sky",
    courses: {
      eyebrow: "Peaks",
      title: "peek into PEAKS",
      body: "Mountain journeys, ridge walks, and high-country storytelling.",
    },
    sessions: {
      eyebrow: "Sky",
      title: "kingdom of SKY",
      body: "Wide-open horizons, stargazing, and airy day trips above the clouds.",
    },
  },

  events: {
    eyebrow: "Trips",
    title: "Gatherings",
    pageBody: "Emerald and coastal trip gatherings.",
    navTours: "Highs",
    navExhibitions: "Emerald",
    navOther: "Sky",
    tours: {
      eyebrow: "Highs",
      title: "highest HIGHS",
      body: "Adrenaline lines — ski days, summit pushes, and big vertical days.",
    },
    exhibitions: {
      eyebrow: "Emerald",
      title: "EMERALD excitement",
      body: "Forest trails, green valleys, and deep-wood camping stories.",
    },
    other: {
      eyebrow: "Sky",
      title: "kingdom of SKY",
      body: "Wide-open horizons and gatherings under big skies.",
    },
  },

  journal: {
    eyebrow: "Journal",
    title: "Stories from the road",
    body: "Photographs and moments from Goonj Gufa travelers.",
  },

  /** @deprecated Use PAGE_COPY.journal */
  gallery: {
    eyebrow: "Journal",
    title: "Stories from the road",
    body: "Photographs and moments from Goonj Gufa travelers.",
  },

  travelers: {
    eyebrow: "Travelers",
    title: "Our Travelers",
    description: "Meet the people behind the stories. Tap a profile for details and photographs.",
  },

  /** @deprecated Use PAGE_COPY.travelers */
  members: {
    eyebrow: "Travelers",
    title: "Our Travelers",
    description: "Meet the people behind the stories. Tap a profile for details and photographs.",
  },

  moments: {
    eyebrow: "Moments",
    title: "Moments Behind the Stories",
    description: "Camp kitchens, trail mornings, and the making of every trip.",
  },

  /** @deprecated Use PAGE_COPY.moments */
  behindTheScenes: {
    eyebrow: "Moments",
    title: "Moments Behind the Stories",
    description: "Camp kitchens, trail mornings, and the making of every trip.",
  },

  faq: {
    eyebrow: "FAQ",
    title: "Frequently Asked Questions",
  },

  footer: {
    tagline: "Stories That Stay.\nJoin us on the road.",
    contactHeading: "Contact Us",
    exploreHeading: "Explore",
    exploreLinks: [
      { href: "/#about", label: "About Goonj Gufa" },
      { href: "/journal", label: "Journal" },
      { href: "/trips#peaks", label: "Peaks" },
      { href: "/trips#sky", label: "Sky" },
      { href: "/trips#highs", label: "Highs" },
      { href: "/trips#emerald", label: "Emerald" },
      { href: "/trips#coastal", label: "Coastal" },
      { href: "/travelers", label: "Travelers" },
      { href: "/moments", label: "Moments Behind the Stories" },
    ] as const,
    rightsSuffix: "Goonj Gufa. All rights reserved.",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    logoAlt: "Goonj Gufa",
  },

  camps: {
    eyebrow: "Highs",
    title: "highest HIGHS",
    description: "Adrenaline lines — ski days, summit pushes, and big vertical days.",
  },

  registrationSuccess: {
    eyebrow: "Confirmed",
    title: "Registration successful",
    description:
      "Your registration is recorded. New travelers should check their email to verify their account, set a password, and track registration status under Profile.",
    recorded: "Registration recorded.",
    backHome: "Back home",
  },
} as const;
