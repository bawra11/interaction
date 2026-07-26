"use client";

import { useRef, useState, useCallback } from "react";
import { X } from "lucide-react";
import type { DistinctionApplication } from "@/lib/types";
import { DISTINCTION_TYPES } from "@/lib/data/seed";
import { Photo } from "@/components/Photo";

export function DistinguishedCarousel({ applications }: { applications: DistinctionApplication[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const [lightbox, setLightbox] = useState<{ urls: string[]; index: number; name: string } | null>(null);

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
                  if (!drag.current.moved) {
                    setLightbox({ urls: app.image_urls, index: 0, name: app.full_name });
                  }
                }}
              >
                <Photo
                  src={hero}
                  alt={app.full_name}
                  natural
                  draggable={false}
                  className="w-full max-h-[70vh] transition-transform duration-700 group-hover:scale-[1.02] pointer-events-none"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-transparent pointer-events-none" />
                <div className="absolute bottom-0 left-0 p-6 md:p-8 pointer-events-none">
                  <p className="text-xs uppercase tracking-[0.2em] text-zinc-400 mb-2">
                    {dtype?.name ?? "Distinction"}
                  </p>
                  <h3 className="text-2xl md:text-4xl font-bold text-white">{app.full_name}</h3>
                  {app.bio && <p className="text-zinc-400 text-sm mt-2 line-clamp-2 max-w-md">{app.bio}</p>}
                  <p className="text-zinc-500 text-xs mt-3">{app.image_urls.length} photographs · tap to view</p>
                </div>
              </button>
              <div className="flex gap-3 mt-3 overflow-x-auto no-scrollbar items-end">
                {app.image_urls.slice(1).map((url, i) => (
                  <button
                    key={url}
                    type="button"
                    className="relative h-20 rounded-lg overflow-hidden shrink-0 bg-zinc-900 flex items-center justify-center"
                    onClick={() => setLightbox({ urls: app.image_urls, index: i + 1, name: app.full_name })}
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
        <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col">
          <div className="flex items-center justify-between p-4 md:p-6">
            <div>
              <p className="text-xs uppercase tracking-widest text-zinc-500">Fullscreen</p>
              <h3 className="text-lg font-bold">{lightbox.name}</h3>
            </div>
            <button
              onClick={() => setLightbox(null)}
              className="p-3 rounded-full border border-zinc-700 hover:bg-white hover:text-black transition-colors"
              aria-label="Close"
              type="button"
            >
              <X />
            </button>
          </div>
          <div className="flex-1 flex items-center justify-center px-4 pb-8 relative min-h-0">
            <Photo
              src={lightbox.urls[lightbox.index]}
              alt=""
              natural
              className="max-h-full max-w-full"
            />
            {lightbox.urls.length > 1 && (
              <>
                <button
                  type="button"
                  className="absolute left-4 md:left-8 px-4 py-2 apple-glass rounded-full text-sm"
                  onClick={() =>
                    setLightbox((lb) =>
                      lb ? { ...lb, index: (lb.index - 1 + lb.urls.length) % lb.urls.length } : lb
                    )
                  }
                >
                  Prev
                </button>
                <button
                  type="button"
                  className="absolute right-4 md:right-8 px-4 py-2 apple-glass rounded-full text-sm"
                  onClick={() =>
                    setLightbox((lb) =>
                      lb ? { ...lb, index: (lb.index + 1) % lb.urls.length } : lb
                    )
                  }
                >
                  Next
                </button>
              </>
            )}
          </div>
          <div className="flex justify-center gap-2 pb-6">
            {lightbox.urls.map((url, i) => (
              <button
                key={url}
                type="button"
                onClick={() => setLightbox((lb) => (lb ? { ...lb, index: i } : lb))}
                className={`w-2 h-2 rounded-full ${i === lightbox.index ? "bg-white" : "bg-zinc-600"}`}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
