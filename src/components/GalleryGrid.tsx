"use client";

import { useState } from "react";
import type { GalleryItem } from "@/lib/types";
import { Photo } from "@/components/Photo";
import { GalleryLightbox } from "@/components/GalleryLightbox";

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <>
      <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveIndex(i)}
            className="relative break-inside-avoid w-full rounded-2xl overflow-hidden group text-left bg-zinc-900 mb-4"
          >
            <Photo
              src={item.image_url}
              alt={item.title}
              natural
              className="w-full transition-transform duration-700 group-hover:scale-[1.02]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-90 pointer-events-none" />
            <div className="absolute bottom-0 left-0 p-4 pointer-events-none">
              <h3 className="text-white font-bold text-sm">{item.title}</h3>
              <p className="text-zinc-400 text-xs">{item.author}</p>
            </div>
          </button>
        ))}
      </div>

      {activeIndex !== null && (
        <GalleryLightbox
          title={items[activeIndex]?.title}
          items={items.map((item) => ({
            src: item.image_url,
            alt: item.title,
            caption: item.title,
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
