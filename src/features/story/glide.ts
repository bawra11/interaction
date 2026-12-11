import { CRASH, CRASH_STOP } from "./crash.ts";

/** How a button drives the story on, as pure maths. Places are counted in stops: 3.5 is half way through the fourth. */

/** Slow down where the bus turns and the world changes, or it goes by as a blink. */
const CORNER = 0.99, WIDTH = 0.12, SLOWER = 2.4;
/** And slowest of all through the loading page, or nobody sees it happen. */
const RAM = CRASH_STOP + CRASH + 0.06, RAM_WIDTH = 0.16, RAM_SLOWER = 3.5;
const corner = (at: number) => (at < 0.5 ? 0 : Math.exp(-(((at - CORNER - Math.round(at - CORNER)) / WIDTH) ** 2))); // the road starts straight
/** Once it has gone through, the bus takes its time, so that what it says about it can be read. */
const LINGER = 6.5;
/** Where in a stop its words begin to go. */
export const FADE = 0.84;
const step = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const linger = (at: number) => step((at - CRASH_STOP - 0.46) / 0.06) * (1 - step((at - CRASH_STOP - FADE + 0.05) / 0.07));
const weight = (at: number) => 1 + LINGER * linger(at) + SLOWER * corner(at) + RAM_SLOWER * Math.exp(-(((at - RAM) / RAM_WIDTH) ** 2));

/** Seconds per stop at full speed, and the seconds it takes to get there and to stop again. */
const PACE = 1.35, UP = 0.8, DOWN = 1.3;
/** While a button's trick plays and its joke is read, the bus rolls at this part of full speed or less, so it never has to set off from standing. */
const CRAWL = 0.16, NUDGE = 0.4;
const ramp = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t ** 3 - t ** 4 / 2; }; // the area under a smoothstep

/**
 * Where the bus is, for a place on the page. The opening is `top` stops of page before the road, so it and the first stretch
 * of road, up to the first rest, share one drive. Without this the bus would wait for a whole screen to go by.
 */
export const along = (page: number, top: number, rest: number) => (page >= rest ? page : Math.max(0, ((page + top) / (rest + top)) * rest));
/** And the other way round: where the page should be, for a place of the bus. */
export const pageAt = (at: number, top: number, rest: number) => (at >= rest ? at : (at / rest) * (rest + top) - top);

const STEPS = 400;

/**
 * The trip from one place to another: how long it takes, and where you are at any part (0 to 1) of it.
 * `trick` is how many seconds to roll along slowly before really leaving.
 */
export function glide(from: number, to: number, trick = 0) {
  const spent = [0];
  for (let i = 0; i < STEPS; i++) spent.push(spent[i] + weight(from + ((to - from) * (i + 0.5)) / STEPS));
  const total = spent[STEPS];
  const far = PACE * Math.abs(to - from) * (total / STEPS); // the whole trip, in seconds at full speed
  // However slowly it has to go, the words are still there at the end of it.
  const crawl = trick > NUDGE ? Math.min(CRAWL, (Math.max(0, FADE - (from - Math.floor(from))) * PACE) / (trick - NUDGE / 2)) : 0, slow = crawl ? trick : 0, rolled = crawl * (slow - NUDGE / 2);
  // A trip too short for all that pulls away and stops sooner.
  const squeeze = Math.min(1, Math.max(0, far - rolled) / (UP * (1 + crawl) / 2 + DOWN / 2)), up = UP * squeeze, down = DOWN * squeeze;
  const cruise = Math.max(0, far - rolled - (up * (1 + crawl)) / 2 - down / 2), seconds = far > 1e-6 ? slow + up + cruise + down : 0;
  const gone = (t: number) => {
    if (t <= slow) return crawl * (NUDGE * ramp(t / NUDGE) + Math.max(0, t - NUDGE));
    t -= slow;
    if (t <= up) return rolled + crawl * t + (1 - crawl) * up * ramp(t / up);
    if (t <= up + cruise) return rolled + (up * (1 + crawl)) / 2 + t - up;
    return far - down * ramp((seconds - slow - t) / down);
  };
  return {
    seconds,
    at(part: number) {
      if (part >= 1 || !seconds) return to;
      const want = (gone(Math.max(0, part) * seconds) / far) * total;
      let lo = 0, hi = STEPS;
      while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (spent[mid] <= want) lo = mid; else hi = mid; }
      return from + ((to - from) * (lo + (want - spent[lo]) / (spent[hi] - spent[lo]))) / STEPS;
    },
  };
}

/** How long to roll slowly for a trick and its joke. If the words have already gone there is nothing to wait for. */
export const trickTime = (trick: number, joke: string, local: number) => (local > FADE - 0.02 ? 0 : Math.max(trick, reading(joke) / 1000));

/** Milliseconds it takes to notice a joke, read it, and regret it. */
export const reading = (text: string) => (text ? Math.min(8000, 1500 + text.length * 62) : 0);
