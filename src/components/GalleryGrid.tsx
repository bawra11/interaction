"use client";

import { useState } from "react";
import { Photo } from "@/components/Photo";
import { GalleryLightbox } from "@/components/GalleryLightbox";

/** Minimal item shape - works with GalleryItem and ad-hoc photo lists */
export type GalleryGridItem = {
  id: string;
  image_url: string;
  title?: string;
  author?: string;
  caption?: string;
};

type GalleryGridProps = {
  items: GalleryGridItem[];
  /** Lightbox header; falls back to active item title */
  lightboxTitle?: string;
  /** Title/author gradient overlay on each pin (default true) */
  showOverlay?: boolean;
};

/** Pinterest-style masonry: 2 → 3 → 4 → 5 columns by breakpoint */
const MASONRY =
  "columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-x-3 md:gap-x-4";

export function GalleryGrid({
  items,
  lightboxTitle,
  showOverlay = true,
}: GalleryGridProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (items.length === 0) return null;

  return (
    <>
      <div className={MASONRY}>
        {items.map((item, i) => {
          const label = item.caption || item.title || "";
          const sub = item.author || "";
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveIndex(i)}
              className="relative mb-3 md:mb-4 break-inside-avoid w-full rounded-2xl overflow-hidden group text-left bg-zinc-950"
            >
              <Photo
                src={item.image_url}
                alt={label || "Photograph"}
                natural
                className="w-full h-auto transition-transform duration-700 group-hover:scale-[1.02]"
              />
              {showOverlay && (label || sub) ? (
                <>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-90 pointer-events-none" />
                  <div className="absolute bottom-0 left-0 p-3 md:p-4 pointer-events-none">
                    {label ? (
                      <h3 className="text-white font-bold text-sm leading-snug">{label}</h3>
                    ) : null}
                    {sub ? <p className="text-zinc-400 text-xs mt-0.5">{sub}</p> : null}
                  </div>
                </>
              ) : null}
            </button>
          );
        })}
      </div>

      {activeIndex !== null && (
        <GalleryLightbox
          title={lightboxTitle ?? items[activeIndex]?.title}
          items={items.map((item) => ({
            src: item.image_url,
            alt: item.caption || item.title || "",
            caption: item.caption || item.title,
            subcaption: item.author,
          }))}
          index={activeIndex}
          onClose={() => setActiveIndex(null)}
          onIndexChange={setActiveIndex}
        />
      )}
    </>
  );
}
