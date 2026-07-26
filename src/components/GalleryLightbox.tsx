"use client";

import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Photo } from "@/components/Photo";

export type GalleryLightboxItem = {
  src: string;
  alt?: string;
  caption?: string;
  subcaption?: string;
};

type GalleryLightboxProps = {
  items: GalleryLightboxItem[];
  index: number;
  title?: string;
  onClose: () => void;
  onIndexChange: (index: number) => void;
};

export function GalleryLightbox({
  items,
  index,
  title,
  onClose,
  onIndexChange,
}: GalleryLightboxProps) {
  const stripRef = useRef<HTMLDivElement>(null);
  const active = items[index];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onIndexChange((index - 1 + items.length) % items.length);
      if (e.key === "ArrowRight") onIndexChange((index + 1) % items.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, items.length, onClose, onIndexChange]);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const thumb = strip.querySelector<HTMLElement>(`[data-thumb="${index}"]`);
    thumb?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [index]);

  if (!active) return null;

  const go = (next: number) => onIndexChange((next + items.length) % items.length);

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col" role="dialog" aria-modal="true">
      <div className="flex items-center justify-between p-4 md:p-6 shrink-0">
        <div className="min-w-0 pr-4">
          <p className="text-xs uppercase tracking-widest text-zinc-500">Gallery</p>
          <h3 className="text-lg font-bold truncate">{title ?? active.caption ?? "Fullscreen"}</h3>
        </div>
        <button
          onClick={onClose}
          className="p-3 rounded-full border border-zinc-700 hover:bg-white hover:text-black transition-colors shrink-0"
          aria-label="Close"
          type="button"
        >
          <X />
        </button>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 md:px-16 relative min-h-0">
        <Photo
          src={active.src}
          alt={active.alt ?? active.caption ?? ""}
          natural
          className="max-h-full max-w-full"
        />
        {items.length > 1 && (
          <>
            <button
              type="button"
              className="absolute left-3 md:left-6 p-3 apple-glass rounded-full"
              onClick={() => go(index - 1)}
              aria-label="Previous image"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              className="absolute right-3 md:right-6 p-3 apple-glass rounded-full"
              onClick={() => go(index + 1)}
              aria-label="Next image"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {(active.caption || active.subcaption) && (
        <div className="text-center px-4 pb-3 shrink-0">
          {active.caption && <p className="font-medium text-sm">{active.caption}</p>}
          {active.subcaption && <p className="text-zinc-500 text-xs mt-1">{active.subcaption}</p>}
        </div>
      )}

      {items.length > 1 && (
        <div className="shrink-0 border-t border-zinc-800/80 bg-black/60">
          <div
            ref={stripRef}
            className="flex gap-3 overflow-x-auto no-scrollbar px-4 md:px-8 py-4 items-end snap-x"
          >
            {items.map((item, i) => (
              <button
                key={`${item.src}-${i}`}
                type="button"
                data-thumb={i}
                onClick={() => onIndexChange(i)}
                aria-label={`View image ${i + 1}`}
                aria-current={i === index}
                className={`relative h-16 md:h-20 rounded-lg overflow-hidden shrink-0 snap-center bg-zinc-900 flex items-center justify-center transition-all ${
                  i === index
                    ? "ring-2 ring-white scale-105"
                    : "opacity-55 hover:opacity-100"
                }`}
              >
                <Photo src={item.src} alt="" natural draggable={false} className="h-16 md:h-20 w-auto" />
              </button>
            ))}
          </div>
          <p className="text-center text-zinc-600 text-xs pb-3">
            {index + 1} / {items.length}
          </p>
        </div>
      )}
    </div>
  );
}
