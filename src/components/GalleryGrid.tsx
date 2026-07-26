"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { GalleryItem } from "@/lib/types";

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [active, setActive] = useState<GalleryItem | null>(null);

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActive(item)}
            className="relative aspect-[4/5] rounded-2xl overflow-hidden group text-left"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.image_url}
              alt={item.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-80" />
            <div className="absolute bottom-0 left-0 p-4">
              <h3 className="text-white font-bold text-sm">{item.title}</h3>
              <p className="text-zinc-400 text-xs">{item.author}</p>
            </div>
          </button>
        ))}
      </div>

      {active && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-6" onClick={() => setActive(null)}>
          <button className="absolute top-6 right-6 p-3 border border-zinc-700 rounded-full" aria-label="Close">
            <X />
          </button>
          <div className="max-w-5xl w-full" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={active.image_url} alt={active.title} className="w-full max-h-[80vh] object-contain" />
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
