import { glide } from "./glide";
import { live } from "./live";

let current: AbortController | undefined;

export const stopRolling = () => current?.abort();

/**
 * Drives the page to a place by itself. Touch the wheel, the screen or a key and you're driving again.
 * While it drives, the 3D follows the drive itself and not the scroll bar, which only moves in whole dots.
 */
export function roll(road: HTMLElement, stops: number, to: number, wait = 0) {
  stopRolling();
  const mine = (current = new AbortController()), { signal } = mine;
  for (const e of ["wheel", "pointerdown", "touchmove", "keydown"]) addEventListener(e, () => mine.abort(), { signal, passive: true });

  const timer = setTimeout(() => {
    const top = () => scrollY + road.getBoundingClientRect().top, stopLength = () => (road.offsetHeight - innerHeight) / stops;
    const trip = glide((scrollY - top()) / stopLength(), to);
    let start: number | undefined;
    const step = (now: number) => {
      if (signal.aborted) return;
      start ??= now;
      const part = Math.min(1, (now - start) / (trip.seconds * 1000 || 1)), at = trip.at(part);
      live.driven = Math.max(0, at / stops);
      scrollTo({ top: top() + at * stopLength(), behavior: "instant" });
      if (part < 1) requestAnimationFrame(step); else mine.abort();
    };
    requestAnimationFrame(step);
  }, wait);
  signal.addEventListener("abort", () => { clearTimeout(timer); live.driven = null; });
}
