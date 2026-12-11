/** A spring from 0 to 1. `bounce` runs from 0, a door closer, to 1, a trampoline. */
export function curve(t: number, bounce: number) {
  const damp = 7.5 - bounce * 2.6, swing = bounce * 21;
  return 1 - Math.exp(-damp * t) * (swing ? Math.cos(swing * t) + (damp / Math.max(swing, damp)) * Math.sin(swing * t) * 0.35 : 1 + damp * t * (1 - t));
}

/** The same spring, as CSS. */
export function easing(bounce: number) {
  const steps = 32;
  return `linear(${Array.from({ length: steps + 1 }, (_, i) => (i === steps ? 1 : Math.round(curve(i / steps, bounce) * 1000) / 1000)).join(", ")})`;
}
