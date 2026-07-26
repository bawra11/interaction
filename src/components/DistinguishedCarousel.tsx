"use client";

import { useRef, useState, useCallback } from "react";
import type { DistinctionApplication } from "@/lib/types";
import { DISTINCTION_TYPES } from "@/lib/data/seed";
import { Photo } from "@/components/Photo";
import { GalleryLightbox } from "@/components/GalleryLightbox";

export function DistinguishedCarousel({ applications }: { applications: DistinctionApplication[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const [lightbox, setLightbox] = useState<{ urls: string[]; index: number; name: string } | null>(
    null
  );

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    const el = trackRef.current;
    if (!el) return;
    drag.current = { active: true, startX: e.clientX, scrollLeft: el.scrollLeft, moved: false };
    el.setPointerCapture(e.pointerId);
    el.style.cursor = "grabbing";
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!drag.current.active || !trackRef.current) return;
    const dx = e.clientX - drag.current.startX;
    if (Math.abs(dx) > 4) drag.current.moved = true;
    trackRef.current.scrollLeft = drag.current.scrollLeft - dx;
  }, []);

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    drag.current.active = false;
    if (trackRef.current) {
      trackRef.current.style.cursor = "grab";
      try {
        trackRef.current.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    }
  }, []);

  const openGallery = (app: DistinctionApplication, index: number) => {
    if (!app.image_urls?.length) return;
    setLightbox({ urls: app.image_urls, index, name: app.full_name });
  };

  return (
    <>
      <div
        ref={trackRef}
        className="flex gap-6 overflow-x-auto no-scrollbar cursor-grab select-none px-6 pb-4 snap-x items-start"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {applications.map((app) => {
          const dtype = DISTINCTION_TYPES.find((d) => d.id === app.distinction_type_id);
          const hero = app.image_urls[0];
          return (
            <article
              key={app.id}
              className="snap-start shrink-0 w-[85vw] sm:w-[70vw] md:w-[520px] lg:w-[640px]"
            >
              <button
                type="button"
                className="relative w-full min-h-[280px] md:min-h-[360px] rounded-2xl overflow-hidden group text-left bg-zinc-900 flex items-center justify-center"
                onClick={() => {
                  if (!drag.current.moved) openGallery(app, 0);
                }}
              >
                {hero ? (
                  <Photo
                    src={hero}
                    alt={app.full_name}
                    natural
                    draggable={false}
                    className="w-full max-h-[70vh] transition-transform duration-700 group-hover:scale-[1.02] pointer-events-none"
                  />
                ) : (
                  <span className="text-zinc-600 text-sm">No photograph</span>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent pointer-events-none" />
                <div className="absolute bottom-0 left-0 p-6 md:p-8 pointer-events-none">
                  <p className="text-xs uppercase tracking-[0.2em] text-zinc-400 mb-2">
                    {dtype?.name ?? "Distinction"}
                  </p>
                  <h3 className="text-2xl md:text-4xl font-bold text-white">{app.full_name}</h3>
                  {app.bio && (
                    <p className="text-zinc-400 text-sm mt-2 line-clamp-2 max-w-md">{app.bio}</p>
                  )}
                  <p className="text-zinc-500 text-xs mt-3">
                    {app.image_urls.length} photographs · tap to view gallery
                  </p>
                </div>
              </button>
              <div className="flex gap-3 mt-3 overflow-x-auto no-scrollbar items-end">
                {app.image_urls.slice(1).map((url, i) => (
                  <button
                    key={url}
                    type="button"
                    className="relative h-20 rounded-lg overflow-hidden shrink-0 bg-zinc-900 flex items-center justify-center"
                    onClick={() => openGallery(app, i + 1)}
                  >
                    <Photo src={url} alt="" natural draggable={false} className="h-20 w-auto" />
                  </button>
                ))}
              </div>
            </article>
          );
        })}
      </div>

      {lightbox && (
        <GalleryLightbox
          title={lightbox.name}
          items={lightbox.urls.map((src) => ({ src, alt: lightbox.name }))}
          index={lightbox.index}
          onClose={() => setLightbox(null)}
          onIndexChange={(i) => setLightbox((lb) => (lb ? { ...lb, index: i } : lb))}
        />
      )}
    </>
  );
}
