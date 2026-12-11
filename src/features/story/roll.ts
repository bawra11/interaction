import { along, EXTRA, glide, pageAt, type Trip } from "./glide";
import { live } from "./live";

/** Where in the first stop the story rests. */
export const FIRST_REST = 0.45;

/** The road, measured on the page: how far down it starts, one stop's length, and where the bus is now. */
export function measure(road: HTMLElement, stops: number) {
  const top = scrollY + road.getBoundingClientRect().top, stop = (road.offsetHeight - innerHeight) / (stops + EXTRA);
  return { top, stop, at: along((scrollY - top) / stop, top / stop, FIRST_REST) };
}

let current: AbortController | undefined;

export const stopRolling = () => current?.abort();

/**
 * Drives the page to a place by itself. Touch the wheel, the screen or a key and you're driving again.
 * `from` is where to set off from, if that isn't where the page is.
 * While it drives, the 3D follows the drive itself and not the scroll bar, which only moves in whole dots.
 */
export function roll(road: HTMLElement, stops: number, to: number, from?: number) {
  follow(road, stops, glide(from ?? measure(road, stops).at, to));
}

/** Drives the page along any trip. */
export function follow(road: HTMLElement, stops: number, trip: Trip) {
  stopRolling();
  const mine = (current = new AbortController()), { signal } = mine;
  for (const e of ["wheel", "pointerdown", "touchmove", "keydown"]) addEventListener(e, () => mine.abort(), { signal, passive: true });

  let start: number | undefined;
  const step = (now: number) => {
    if (signal.aborted) return;
    start ??= now;
    const part = Math.min(1, (now - start) / (trip.seconds * 1000 || 1)), at = trip.at(part);
    live.driven = Math.max(0, at / stops);
    live.stretch = trip.more(part);
    const { top, stop } = measure(road, stops);
    scrollTo({ top: top + pageAt(at, top / stop, FIRST_REST) * stop, behavior: "instant" });
    if (part < 1) requestAnimationFrame(step); else mine.abort();
  };
  requestAnimationFrame(step);
  signal.addEventListener("abort", () => { live.driven = null; });
}
