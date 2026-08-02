"use client";

import { useEffect } from "react";

const HASH_ALIASES: Record<string, string> = {
  courses: "peaks",
  sessions: "sky",
  tours: "highs",
  exhibitions: "emerald",
  other: "sky",
};

/** Remap legacy IVAF program hashes onto Goonj Gufa trip section ids. */
export function TripHashAliases() {
  useEffect(() => {
    const raw = window.location.hash.replace(/^#/, "");
    const next = HASH_ALIASES[raw];
    if (!next) return;
    const url = `${window.location.pathname}#${next}`;
    window.history.replaceState(null, "", url);
    document.getElementById(next)?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return null;
}
