"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Photo } from "@/components/Photo";
import { IMAGES } from "@/lib/content";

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

const SLIDE_MS = 3000;

export function GalleryLightbox({
  items,
  index,
  title,
  onClose,
  onIndexChange,
}: GalleryLightboxProps) {
  const stripRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const active = items[index];

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onIndexChange((index - 1 + items.length) % items.length);
      if (e.key === "ArrowRight") onIndexChange((index + 1) % items.length);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [index, items.length, onClose, onIndexChange]);

  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const thumb = strip.querySelector<HTMLElement>(`[data-thumb="${index}"]`);
    thumb?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [index]);

  // Auto-advance every 3s (paused when reduced-motion is preferred)
  useEffect(() => {
    if (items.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => {
      onIndexChange((index + 1) % items.length);
    }, SLIDE_MS);
    return () => window.clearTimeout(id);
  }, [index, items.length, onIndexChange]);

  if (!mounted || !active) return null;

  const go = (next: number) => onIndexChange((next + items.length) % items.length);

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex h-dvh max-h-dvh flex-col overflow-hidden bg-black/80 backdrop-blur-xl pointer-events-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative z-10 flex shrink-0 items-center justify-between p-4 md:p-6 pointer-events-auto">
        <div className="min-w-0 pr-4">
          <p className="text-xs uppercase tracking-widest text-zinc-500">Gallery</p>
          <h3 className="text-lg font-bold truncate">{title ?? active.caption ?? "Fullscreen"}</h3>
        </div>
        <button
          onClick={onClose}
          className="relative z-10 shrink-0 rounded-full border border-zinc-700 p-3 pointer-events-auto transition-colors hover:bg-white hover:text-black"
          aria-label="Close"
          type="button"
        >
          <X />
        </button>
      </div>

      {/* Centered group: photo medial + caption at right of frame + thumbs */}
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden px-4 md:px-20">
        <div className="flex max-h-full min-h-0 w-full max-w-6xl flex-col items-center gap-3">
          <div className="relative flex min-h-0 w-full flex-1 items-center justify-center overflow-visible">
            <div className="relative flex max-h-full max-w-full flex-col items-center">
              <div className="relative max-h-full max-w-full overflow-hidden rounded-2xl">
                <Photo
                  src={active.src}
                  alt={active.alt ?? active.caption ?? ""}
                  natural
                  className="h-auto max-h-full w-auto max-w-full"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={IMAGES.logo}
                  alt=""
                  aria-hidden
                  draggable={false}
                  className="pointer-events-none absolute bottom-2 left-2 h-6 w-auto select-none opacity-70 drop-shadow md:bottom-3 md:left-3 md:h-8"
                />
              </div>

              {(active.caption || active.subcaption) && (
                <>
                  {/* Mobile: under photo */}
                  <div className="mt-3 shrink-0 px-2 text-center md:hidden">
                    {active.caption && (
                      <p className="text-sm font-medium">{active.caption}</p>
                    )}
                    {active.subcaption && (
                      <p className="mt-1 text-xs text-zinc-500">{active.subcaption}</p>
                    )}
                  </div>
                  {/* Desktop: right of photo frame, bottom-aligned - does not shift center */}
                  <div className="pointer-events-none absolute bottom-0 left-full ml-6 hidden w-44 text-left lg:w-52 md:block">
                    {active.caption && (
                      <p className="text-sm font-medium md:text-base">{active.caption}</p>
                    )}
                    {active.subcaption && (
                      <p className="mt-1 text-xs text-zinc-500">{active.subcaption}</p>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {items.length > 1 && (
            <div className="w-full shrink-0">
              <div
                ref={stripRef}
                className="no-scrollbar flex snap-x items-end justify-center gap-4 overflow-x-auto px-2 py-3"
              >
                {items.map((item, i) => (
                  <button
                    key={`${item.src}-${i}`}
                    type="button"
                    data-thumb={i}
                    onClick={() => onIndexChange(i)}
                    aria-label={`View image ${i + 1}`}
                    aria-current={i === index}
                    className={`relative flex h-24 shrink-0 snap-center items-center justify-center overflow-hidden rounded-lg bg-zinc-900 transition-all md:h-32 ${
                      i === index
                        ? "scale-105 ring-2 ring-white"
                        : "opacity-55 hover:opacity-100"
                    }`}
                  >
                    <Photo
                      src={item.src}
                      alt=""
                      natural
                      draggable={false}
                      className="h-24 w-auto md:h-32"
                    />
                  </button>
                ))}
              </div>
              <p className="pb-1 text-center text-xs text-zinc-600">
                {index + 1} / {items.length}
              </p>
            </div>
          )}
        </div>
      </div>

      {items.length > 1 && (
        <>
          <button
            type="button"
            className="absolute left-3 top-1/2 z-20 -translate-y-1/2 p-3 apple-glass rounded-full md:left-4 lg:left-6"
            onClick={() => go(index - 1)}
            aria-label="Previous image"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            className="absolute right-3 top-1/2 z-20 -translate-y-1/2 p-3 apple-glass rounded-full md:right-4 lg:right-6"
            onClick={() => go(index + 1)}
            aria-label="Next image"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </>
      )}
    </div>,
    document.body
  );
}
