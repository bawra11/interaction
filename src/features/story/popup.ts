import { STOP_COUNT } from "./route.ts";

const part = (n: number, from: number, to: number) => Math.min(1, Math.max(0, (n - from) / (to - from)));
const smooth = (t: number) => t * t * (3 - 2 * t);
const spring = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;

/** How far a stop's scene has folded up out of the page, 0 to 1 and a little bounce: after the ride has turned into its street, and until just before it turns out. */
export function upAt(stop: number, local: number) {
  const up = stop === 0 ? 1 : spring(part(local, 0.1, 0.24)), gone = stop === 0 ? 0.83 : 0.78; // the first one waits for the smash to be over
  return stop === STOP_COUNT - 1 ? up : up * (1 - smooth(part(local, gone, gone + 0.1)));
}
