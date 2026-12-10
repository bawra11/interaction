let current: AbortController | undefined;

export const stopRolling = () => current?.abort();

/** Rolls the page to a place by itself. Touch the wheel, the screen or a key and you're driving again. */
export function roll(place: () => number, { wait = 0, seconds = 2.2 } = {}) {
  stopRolling();
  const mine = (current = new AbortController()), { signal } = mine;
  for (const e of ["wheel", "pointerdown", "touchmove", "keydown"]) addEventListener(e, () => mine.abort(), { signal, passive: true });

  const timer = setTimeout(() => {
    const from = scrollY, to = place(), start = performance.now();
    const step = (now: number) => {
      if (signal.aborted) return;
      const t = Math.min(1, Math.max(0, (now - start) / (seconds * 1000))), eased = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      scrollTo({ top: from + (to - from) * eased, behavior: "instant" });
      if (t < 1) requestAnimationFrame(step); else mine.abort();
    };
    requestAnimationFrame(step);
  }, wait);
  signal.addEventListener("abort", () => clearTimeout(timer));
}
