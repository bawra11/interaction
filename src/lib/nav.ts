export type NavLink = {
  href: string;
  label: string;
};

/** Primary glass-nav tabs - order drives slide direction */
export const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/trips", label: "Trips" },
  { href: "/travelers", label: "Travelers" },
  { href: "/journal", label: "Journal" },
];

function isTripsPath(pathname: string) {
  return (
    pathname === "/trips" ||
    pathname.startsWith("/trips/") ||
    pathname === "/programs" ||
    pathname.startsWith("/programs/") ||
    pathname === "/learn" ||
    pathname.startsWith("/learn/") ||
    pathname === "/events" ||
    pathname.startsWith("/events/") ||
    pathname.startsWith("/courses") ||
    pathname.startsWith("/sessions") ||
    pathname.startsWith("/camps")
  );
}

function isJournalPath(pathname: string) {
  return (
    pathname === "/journal" ||
    pathname.startsWith("/journal/") ||
    pathname === "/gallery" ||
    pathname.startsWith("/gallery/") ||
    pathname === "/moments" ||
    pathname.startsWith("/moments/") ||
    pathname === "/behind-the-scenes" ||
    pathname.startsWith("/behind-the-scenes/")
  );
}

function isTravelersPath(pathname: string) {
  return (
    pathname === "/travelers" ||
    pathname.startsWith("/travelers/") ||
    pathname === "/members" ||
    pathname.startsWith("/members/") ||
    pathname === "/members-gallery" ||
    pathname.startsWith("/members-gallery/")
  );
}

export function isNavActive(pathname: string, href: string) {
  const base = href.split("#")[0] || "/";

  if (base === "/") {
    return pathname === "/";
  }

  if (base === "/journal") return isJournalPath(pathname);
  if (base === "/trips") return isTripsPath(pathname);
  if (base === "/travelers") return isTravelersPath(pathname);

  return pathname === base || pathname.startsWith(`${base}/`);
}

/** Index used for slide direction; unknown routes fall back to Home. */
export function getNavIndex(pathname: string): number {
  if (isJournalPath(pathname)) {
    return NAV_LINKS.findIndex((l) => l.href === "/journal");
  }
  if (isTripsPath(pathname)) {
    return NAV_LINKS.findIndex((l) => l.href === "/trips");
  }
  if (isTravelersPath(pathname)) {
    return NAV_LINKS.findIndex((l) => l.href === "/travelers");
  }

  const exact = NAV_LINKS.findIndex((l) => {
    const base = l.href.split("#")[0] || "/";
    if (base === "/") return pathname === "/";
    return pathname === base || pathname.startsWith(`${base}/`);
  });

  return exact >= 0 ? exact : 0;
}
