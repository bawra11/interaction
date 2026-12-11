"use client";

import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { aim, change, isEditing, LEVEL, remix, useEditing, useRemix, type View } from "@/features/remix";
import { live } from "../live";
import { POPUPS } from "./popups";
import { DOTS, openSpot, opened, places, SPOTS, useSpot } from "./spots";
import css from "./EditLayer.module.css";

/** The stops where the camera can be turned: the night shoot by anybody, the garage while editing. */
const turns = (stop: number) => stop === 4 || (stop === 10 && isEditing());
const visible = (local: number, last: boolean) => local > 0.14 && (last || (local < 0.86 && live.stretch < 0.12));
const turning = () => { const { stop, local } = live.pose; return turns(stop) && visible(local, stop === 10) ? stop : null; };
const turn = (stop: number, how: Parameters<typeof aim>[1]) => change((r) => ({ ...r, views: { ...r.views, [stop]: aim(r.views[stop] ?? LEVEL, how) } }));

/** A camera that turns. And while editing, a yellow dot on everything that can be changed, and the pop-up it opens. */
export function EditLayer({ page }: { page: React.RefObject<HTMLElement | null> }) {
  const { on } = useEditing(), open = useSpot();
  const dots = useRef<(HTMLButtonElement | null)[]>([]), lens = useRef<HTMLDivElement>(null);
  const close = useCallback(() => openSpot(null), []);
  useTurning(page);

  useEffect(() => {
    let frame = 0;
    const loop = () => {
      frame = requestAnimationFrame(loop);
      const { stop, local } = live.pose, now = opened(), seen = page.current!.getBoundingClientRect().bottom > innerHeight * 0.6;
      if (isEditing()) DOTS.forEach(([spot, part], i) => {
        const el = dots.current[i];
        if (!el) return;
        const p = places.get(spot + part), show = seen && p && SPOTS[spot] === stop && visible(local, stop === 10) && p.x > 0 && p.x < innerWidth && p.y > 0 && p.y < innerHeight;
        el.hidden = !show;
        if (show) el.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
      });
      const turnable = seen && turning() !== null;
      lens.current!.hidden = !turnable;
      page.current!.toggleAttribute("data-turning", turnable);
      if (now && SPOTS[now.spot] !== stop) openSpot(null);
    };
    loop();
    return () => { cancelAnimationFrame(frame); openSpot(null); document.body.style.cursor = ""; };
  }, [on, page]);

  const zoom = (by: number) => { const stop = turning(); if (stop !== null) turn(stop, { zoom: by }); };
  const level = () => { const stop = turning(); if (stop !== null) change((r) => ({ ...r, views: Object.fromEntries(Object.entries(r.views).filter(([k]) => k !== String(stop))) })); };
  const Popped = open && POPUPS[open.spot];
  return createPortal(
    <div data-editor>
      {on && DOTS.map(([spot, part, label], i) => <button key={spot + part} ref={(el) => { dots.current[i] = el; }} hidden className={css.dot} aria-label={label} title={label} onClick={() => openSpot({ spot, part })} />)}
      <div ref={lens} hidden className={css.lens} role="group" aria-label="Camera">
        <p>Drag to turn. Pinch to zoom.</p>
        <Keys />
        <button onClick={() => zoom(1.15)} aria-label="Zoom in">+</button><button onClick={() => zoom(1 / 1.15)} aria-label="Zoom out">−</button><button onClick={level}>Reset</button>
      </div>
      {open && Popped && <Popped key={open.spot + open.part} part={open.part} onClose={close} />}
    </div>,
    document.body,
  );
}

/** The same turning, for whoever has no pointer to drag. */
function Keys() {
  useRemix((r) => r.views);
  const go = (right: number, down: number) => () => { const stop = turning(); if (stop !== null) turn(stop, { right, down }); };
  return <>{([["Turn left", "←", -40, 0], ["Turn right", "→", 40, 0], ["Look from higher", "↑", 0, 40], ["Look from lower", "↓", 0, -40]] as const).map(([label, sign, r, d]) => <button key={label} aria-label={label} onClick={go(r, d)}>{sign}</button>)}</>;
}

/** Drag, pinch, or pinch a trackpad. */
function useTurning(page: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = page.current;
    if (!el) return;
    const fingers = new Map<number, { x: number; y: number }>();
    const middle = () => { const all = [...fingers.values()], x = all.reduce((n, f) => n + f.x, 0) / all.length, y = all.reduce((n, f) => n + f.y, 0) / all.length; return { x, y, wide: all.length > 1 ? Math.hypot(all[0].x - all[1].x, all[0].y - all[1].y) : 0 }; };
    const down = (e: PointerEvent) => { if (turning() !== null && !(e.target as HTMLElement).closest("button, a, [data-word]")) fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); };
    const move = (e: PointerEvent) => {
      const stop = turning();
      if (!fingers.has(e.pointerId) || stop === null) return;
      const was = middle();
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const now = middle();
      turn(stop, { right: now.x - was.x, down: now.y - was.y, zoom: was.wide && now.wide ? now.wide / was.wide : 1 });
    };
    const up = (e: PointerEvent) => fingers.delete(e.pointerId);
    const wheel = (e: WheelEvent) => { const stop = turning(); if (!e.ctrlKey || stop === null) return; e.preventDefault(); turn(stop, { zoom: Math.exp(-e.deltaY * 0.01) }); };
    // Safari has its own idea of a pinch.
    let began: View = LEVEL;
    const pinch = (e: Event) => {
      const stop = turning();
      if (stop === null) return;
      e.preventDefault();
      const now = remix().views[stop] ?? LEVEL;
      if (e.type === "gesturestart") began = now;
      else turn(stop, { zoom: (began.zoom * (e as unknown as { scale: number }).scale) / now.zoom });
    };
    const drag = matchMedia("(pointer: fine)").matches ? ["gesturestart", "gesturechange"] : [];
    el.addEventListener("pointerdown", down); addEventListener("pointermove", move); addEventListener("pointerup", up); addEventListener("pointercancel", up); el.addEventListener("wheel", wheel, { passive: false });
    drag.forEach((t) => el.addEventListener(t, pinch));
    return () => { el.removeEventListener("pointerdown", down); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); el.removeEventListener("wheel", wheel); drag.forEach((t) => el.removeEventListener(t, pinch)); };
  }, [page]);
}
