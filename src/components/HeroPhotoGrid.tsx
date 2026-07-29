"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Photo } from "@/components/Photo";
import { GalleryLightbox } from "@/components/GalleryLightbox";
const DRAG_THRESHOLD_PX = 6;
/** Match previous CSS duration (~90s per half-loop). */
const LOOP_DURATION_S = 90;

type PhotoCredit = { title: string; author: string };

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

export function HeroPhotoGrid({
  images,
  credits = {},
}: {
  images: string[];
  credits?: Record<string, PhotoCredit>;
}) {
  function creditFor(src: string) {
    return credits[src];
  }
  const scrollerRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const hoveringRef = useRef(false);
  const draggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const pendingDragRef = useRef(false);
  const dragStartXRef = useRef(0);
  const scrollStartRef = useRef(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  const lightboxItems = useMemo(
    () =>
      images.map((src) => {
        const credit = credits[src];
        return {
          src,
          alt: credit?.title ?? "Photograph",
          caption: credit?.title,
          subcaption: credit?.author,
        };
      }),
    [images, credits],
  );

  // Duplicate once for seamless half-width loop
  const loop = useMemo(() => {
    if (images.length === 0) return [];
    return [...images, ...images];
  }, [images]);

  const openSrc = (src: string) => {
    if (dragMovedRef.current) return;
    const i = images.indexOf(src);
    setLightboxIndex(i >= 0 ? i : 0);
  };

  /** Keep scroll within the first copy; returns delta applied (for drag bookkeeping). */
  const wrapScroll = (el: HTMLDivElement) => {
    const half = el.scrollWidth / 2;
    if (half <= 0) return 0;
    if (el.scrollLeft >= half) {
      el.scrollLeft -= half;
      return -half;
    }
    if (el.scrollLeft < 0) {
      el.scrollLeft += half;
      return half;
    }
    return 0;
  };

  const syncPause = () => {
    pausedRef.current = hoveringRef.current || draggingRef.current;
  };

  // Seed / preserve scroll across image-driven width changes
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || images.length === 0) return;

    let lastHalf = 0;
    const sync = () => {
      const half = el.scrollWidth / 2;
      if (half <= 0) return;
      if (lastHalf === 0) {
        el.scrollLeft = half;
      } else if (half !== lastHalf) {
        const ratio = el.scrollLeft / lastHalf;
        el.scrollLeft = ratio * half;
      }
      lastHalf = half;
    };

    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [images.length, loop.length]);

  // JS marquee: advances scrollLeft when not paused / dragging
  useEffect(() => {
    if (reducedMotion || images.length === 0) return;
    const el = scrollerRef.current;
    if (!el) return;

    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.064);
      last = now;

      if (!pausedRef.current && !draggingRef.current) {
        const half = el.scrollWidth / 2;
        if (half > 0) {
          const speed = half / LOOP_DURATION_S;
          // Rightward motion (same as portfolioScrollReverse)
          let next = el.scrollLeft - speed * dt;
          if (next <= 0) next += half;
          el.scrollLeft = next;
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion, images.length]);

  // Map vertical wheel to horizontal when over the strip
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      e.preventDefault();
      el.scrollLeft += e.deltaY;
      wrapScroll(el);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const onPointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    hoveringRef.current = true;
    syncPause();
  };

  const onPointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    hoveringRef.current = false;
    pendingDragRef.current = false;
    draggingRef.current = false;
    syncPause();
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const el = scrollerRef.current;
    if (!el) return;

    // Touch: native overflow scroll; pause while interacting
    if (e.pointerType === "touch") {
      pausedRef.current = true;
      return;
    }

    // Defer capture until movement exceeds threshold so clicks still reach buttons
    pendingDragRef.current = true;
    draggingRef.current = false;
    dragMovedRef.current = false;
    dragStartXRef.current = e.clientX;
    scrollStartRef.current = el.scrollLeft;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pendingDragRef.current && !draggingRef.current) return;
    const el = scrollerRef.current;
    if (!el) return;

    const dx = e.clientX - dragStartXRef.current;
    if (!draggingRef.current && Math.abs(dx) > DRAG_THRESHOLD_PX) {
      draggingRef.current = true;
      dragMovedRef.current = true;
      syncPause();
      el.setPointerCapture(e.pointerId);
    }

    if (draggingRef.current) {
      el.scrollLeft = scrollStartRef.current - dx;
      scrollStartRef.current += wrapScroll(el);
    }
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") {
      // Resume unless mouse is still hovering (hybrid devices)
      pausedRef.current = hoveringRef.current;
      return;
    }

    const wasDragging = draggingRef.current;
    pendingDragRef.current = false;
    draggingRef.current = false;
    syncPause();

    if (wasDragging) {
      // Defer clear so the trailing click (if any) still sees dragMoved
      requestAnimationFrame(() => {
        dragMovedRef.current = false;
      });
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* already released */
      }
    }
  };

  const onClickCapture = (e: React.MouseEvent) => {
    if (!dragMovedRef.current) return;
    e.preventDefault();
    e.stopPropagation();
    dragMovedRef.current = false;
  };

  if (images.length === 0) return null;

  return (
    <>
      <div
        ref={scrollerRef}
        className="hero-photo-marquee no-scrollbar w-full cursor-grab touch-pan-x select-none overflow-x-auto overflow-y-hidden active:cursor-grabbing"
        style={{ overscrollBehaviorX: "contain", WebkitOverflowScrolling: "touch" }}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onScroll={(e) => wrapScroll(e.currentTarget)}
        onClickCapture={onClickCapture}
      >
        <div className="flex w-max items-stretch gap-3 md:gap-4">
          {loop.map((src, i) => {
            const credit = creditFor(src);
            return (
              <button
                key={`${src}-${i}`}
                type="button"
                onClick={() => openSrc(src)}
                className="group relative h-40 shrink-0 cursor-pointer overflow-hidden rounded-2xl bg-zinc-950 text-left sm:h-48 md:h-56"
                aria-label={credit ? `Open ${credit.title} by ${credit.author}` : "Open photograph"}
              >
                <Photo
                  src={src}
                  alt={credit?.title ?? "Photograph"}
                  natural
                  priority={i < 8}
                  className="pointer-events-none h-full w-auto max-w-none transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </button>
            );
          })}
        </div>
      </div>

      {lightboxIndex !== null && (
        <GalleryLightbox
          title="IVAF Gallery"
          items={lightboxItems}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onIndexChange={setLightboxIndex}
        />
      )}
    </>
  );
}
