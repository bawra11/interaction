"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { GalleryItem } from "@/lib/types";
import { Photo } from "@/components/Photo";

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [active, setActive] = useState<GalleryItem | null>(null);

  return (
    <>
      <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActive(item)}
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

      {active && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-6"
          onClick={() => setActive(null)}
        >
          <button
            className="absolute top-6 right-6 z-10 p-3 border border-zinc-700 rounded-full"
            aria-label="Close"
            type="button"
            onClick={() => setActive(null)}
          >
            <X />
          </button>
          <div className="max-w-5xl w-full flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
            <Photo
              src={active.image_url}
              alt={active.title}
              natural
              className="max-h-[80vh] w-auto"
            />
            <div className="mt-4 text-center">
              <h3 className="text-xl font-bold">{active.title}</h3>
              <p className="text-zinc-400 text-sm">{active.author}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
