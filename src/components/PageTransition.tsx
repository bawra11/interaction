"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { getNavIndex } from "@/lib/nav";

const DURATION_MS = 700;

type Direction = "forward" | "back";

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAppShell = pathname.startsWith("/admin") || pathname.startsWith("/dashboard");

  const prevIndexRef = useRef(getNavIndex(pathname));
  const liveRef = useRef<HTMLDivElement>(null);
  const snapshotHtml = useRef("");

  const [prevPathname, setPrevPathname] = useState(pathname);
  const [direction, setDirection] = useState<Direction | null>(null);
  const [ghostHtml, setGhostHtml] = useState<string | null>(null);

  // Capture transition intent during render to avoid a one-frame flash.
  if (!isAppShell && pathname !== prevPathname) {
    const nextIndex = getNavIndex(pathname);
    const prev = prevIndexRef.current;
    const nextDir: Direction =
      prev !== null && nextIndex < prev ? "back" : "forward";

    setPrevPathname(pathname);
    setGhostHtml(snapshotHtml.current || null);
    setDirection(nextDir);
    prevIndexRef.current = nextIndex;
  }

  if (isAppShell && pathname !== prevPathname) {
    setPrevPathname(pathname);
    setGhostHtml(null);
    setDirection(null);
    prevIndexRef.current = getNavIndex(pathname);
    snapshotHtml.current = "";
  }

  useLayoutEffect(() => {
    if (!direction) return;
    const html = document.documentElement;
    const prevBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    html.style.scrollBehavior = prevBehavior;
  }, [direction, pathname]);

  useEffect(() => {
    if (isAppShell) return;

    if (!direction) {
      if (liveRef.current) {
        snapshotHtml.current = liveRef.current.innerHTML;
      }
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(() => {
      setGhostHtml(null);
      setDirection(null);
    }, reduced ? 0 : DURATION_MS);

    return () => clearTimeout(id);
  }, [direction, pathname, isAppShell, children]);

  if (isAppShell) {
    return <>{children}</>;
  }

  if (!direction || !ghostHtml) {
    return (
      <div className="page-stack">
        <div className="page-stack-layer" ref={liveRef}>
          {children}
        </div>
      </div>
    );
  }

  if (direction === "forward") {
    return (
      <div className="page-stack page-stack-active" data-direction="forward">
        <div
          className="page-stack-layer page-stack-under"
          aria-hidden
          dangerouslySetInnerHTML={{ __html: ghostHtml }}
        />
        <div
          className="page-stack-layer page-stack-over page-stack-slide-in"
          ref={liveRef}
        >
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className="page-stack page-stack-active" data-direction="back">
      <div className="page-stack-layer page-stack-under" ref={liveRef}>
        {children}
      </div>
      <div
        className="page-stack-layer page-stack-over page-stack-slide-out"
        aria-hidden
        dangerouslySetInnerHTML={{ __html: ghostHtml }}
      />
    </div>
  );
}
