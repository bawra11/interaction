"use client";

import type { ReactNode } from "react";
import { PAGE_COPY } from "@/lib/content";

type TripTheme = "peaks" | "sky" | "highs" | "emerald" | "coastal";

type TripSectionKey = keyof typeof PAGE_COPY.trips;

const SECTION_KEYS: Record<TripTheme, Extract<TripSectionKey, TripTheme>> = {
  peaks: "peaks",
  sky: "sky",
  highs: "highs",
  emerald: "emerald",
  coastal: "coastal",
};

export function TripSectionHeading({ theme }: { theme: TripTheme }) {
  const section = PAGE_COPY.trips[SECTION_KEYS[theme]];
  const keywordFirst = "keywordFirst" in section && section.keywordFirst;

  return (
    <div className={`trip-section-head trip-section-head--${theme} mb-10`}>
      <div className="trip-section-title">
        {keywordFirst ? (
          <>
            <span className="trip-keyword">{section.keyword}</span>
            <span className="trip-script">{section.script}</span>
          </>
        ) : (
          <>
            <span className="trip-script">{section.script}</span>
            <span className="trip-keyword">{section.keyword}</span>
          </>
        )}
      </div>
      <p className="trip-section-body mt-4 max-w-2xl">{section.body}</p>
    </div>
  );
}

export function TripSectionShell({
  id,
  theme,
  children,
}: {
  id: string;
  theme: TripTheme;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`trip-band trip-band--${theme} pb-20 md:pb-24`}>
      <div className="container mx-auto px-6 relative z-10">
        <TripSectionHeading theme={theme} />
      </div>
      <div className="container mx-auto px-6 relative z-10">{children}</div>
    </section>
  );
}
