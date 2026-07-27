export type NavLink = {
  href: string;
  label: string;
};

/** Primary glass-nav tabs — order drives slide direction */
export const NAV_LINKS: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/distinctions", label: "Services" },
  { href: "/gallery", label: "Gallery" },
  { href: "/learn", label: "Learn" },
  { href: "/members", label: "Members" },
  { href: "/about", label: "About Us" },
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

function isLearnPath(pathname: string) {
  return (
    pathname === "/learn" ||
    pathname.startsWith("/learn/") ||
    pathname.startsWith("/courses") ||
    pathname.startsWith("/events") ||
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
  if (base === "/learn") return isLearnPath(pathname);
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
  if (isLearnPath(pathname)) {
    return NAV_LINKS.findIndex((l) => l.href === "/learn");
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
