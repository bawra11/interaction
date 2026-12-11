import { CRASH, CRASH_STOP } from "./crash.ts";

/** How a button drives the story on, as pure maths. Places are counted in stops: 3.5 is half way through the fourth. */

/** Slow down where the bus turns and the world changes, or it goes by as a blink. */
const CORNER = 0.99, WIDTH = 0.12, SLOWER = 2.4;
/** And slowest of all through the loading page, or nobody sees it happen. */
const RAM = CRASH_STOP + CRASH + 0.06, RAM_WIDTH = 0.16, RAM_SLOWER = 3.5;
const weight = (at: number) => 1 + SLOWER * Math.exp(-(((at - CORNER - Math.round(at - CORNER)) / WIDTH) ** 2)) + RAM_SLOWER * Math.exp(-(((at - RAM) / RAM_WIDTH) ** 2));

/** Part of the trip spent pulling away, and stopping. */
const RAMP = 0.34;
const ramp = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t ** 3 - t ** 4 / 2; }; // the area under a smoothstep
/** 0 to 1: pull away gently, cruise, stop gently. */
const ease = (t: number) => (RAMP * ramp(t / RAMP) + Math.max(0, Math.min(t, 1 - RAMP) - RAMP) + (t > 1 - RAMP ? RAMP * (0.5 - ramp((1 - t) / RAMP)) : 0)) / (1 - RAMP);

const STEPS = 400;

/** The trip from one place to another: how long it takes, and where you are at any part (0 to 1) of it. */
export function glide(from: number, to: number) {
  const spent = [0];
  for (let i = 0; i < STEPS; i++) spent.push(spent[i] + weight(from + ((to - from) * (i + 0.5)) / STEPS));
  const total = spent[STEPS];
  return {
    seconds: 2.05 * Math.abs(to - from) * (total / STEPS),
    at(part: number) {
      if (part >= 1) return to;
      const want = ease(Math.max(0, part)) * total;
      let lo = 0, hi = STEPS;
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (spent[mid] <= want) lo = mid; else hi = mid; }
      return from + ((to - from) * (lo + (want - spent[lo]) / (spent[hi] - spent[lo]))) / STEPS;
    },
  };
}

/** Milliseconds it takes to read a joke. */
export const reading = (text: string) => (text ? Math.min(4500, 900 + text.length * 42) : 0);
