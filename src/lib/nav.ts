export type NavLink = {
  href: string;
  label: string;
};

/** Primary glass-nav tabs - order drives slide direction */
export const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/distinctions", label: "Distinction" },
  { href: "/programs", label: "Programs" },
  { href: "/members", label: "Members" },
  { href: "/gallery", label: "Gallery" },
];

function isServicesPath(pathname: string) {
  return (
    pathname === "/distinctions" ||
    pathname.startsWith("/distinctions/") ||
    pathname === "/distinguished" ||
    pathname.startsWith("/distinguished/")
  );
}

function isGalleryPath(pathname: string) {
  return (
    pathname === "/gallery" ||
    pathname.startsWith("/gallery/") ||
    pathname === "/behind-the-scenes" ||
    pathname.startsWith("/behind-the-scenes/")
  );
}

function isProgramsPath(pathname: string) {
  return (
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

function isMembersPath(pathname: string) {
  return (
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

  if (base === "/distinctions") return isServicesPath(pathname);
  if (base === "/gallery") return isGalleryPath(pathname);
  if (base === "/programs") return isProgramsPath(pathname);
  if (base === "/members") return isMembersPath(pathname);

  return pathname === base || pathname.startsWith(`${base}/`);
}

/** Index used for slide direction; unknown routes fall back to Home. */
export function getNavIndex(pathname: string): number {
  if (isServicesPath(pathname)) {
    return NAV_LINKS.findIndex((l) => l.href === "/distinctions");
  }
  if (isGalleryPath(pathname)) {
    return NAV_LINKS.findIndex((l) => l.href === "/gallery");
  }
  if (isProgramsPath(pathname)) {
    return NAV_LINKS.findIndex((l) => l.href === "/programs");
  }
  if (isMembersPath(pathname)) {
    return NAV_LINKS.findIndex((l) => l.href === "/members");
  }

  const exact = NAV_LINKS.findIndex((l) => {
    const base = l.href.split("#")[0] || "/";
    if (base === "/") return pathname === "/";
    return pathname === base || pathname.startsWith(`${base}/`);
  });

  return exact >= 0 ? exact : 0;
}
