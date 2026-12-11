import { CRASH, CRASH_STOP } from "./crash.ts";
import { dawdling } from "./route.ts";
import { FROM, LASTS, TO } from "./smash.ts";

/** How a button drives the story on, as pure maths. Places are counted in stops: 3.5 is half way through the fourth. */

/** Seconds per stop at full speed, and the seconds it takes to get there and to stop again. */
const PACE = 1.35, UP = 0.8, DOWN = 1.3;

const ramp = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t ** 3 - t ** 4 / 2; }; // the area under a smoothstep

/** Slow down where the ride turns and the world changes, or it goes by as a blink. */
const CORNER = 0.99, WIDTH = 0.12, SLOWER = 2.4;
/** And through the loading page, or nobody sees it happen. */
const RAM = CRASH_STOP + CRASH + 0.12, RAM_WIDTH = 0.2, RAM_SLOWER = 2;
const corner = (at: number) => (at < 0.5 ? 0 : Math.exp(-(((at - CORNER - Math.round(at - CORNER)) / WIDTH) ** 2))); // the road starts straight
/** The smash takes the time it takes, and after it there is ground to make up: no rushing. */
const SMASH = LASTS / ((TO - FROM) * PACE), CATCH_UP = 2;
const weight = (at: number, forwards: boolean) => (forwards && at > FROM && at < TO ? SMASH : (at > TO && at < 1 ? CATCH_UP : 1) + SLOWER * corner(at) + RAM_SLOWER * Math.exp(-(((at - RAM) / RAM_WIDTH) ** 2)));
/** The extra road: as fast as it goes past a scene anyway, and off again at the speed the road there has. `still`: it sets off from standing. */
const straight = (part: number, place: number, still: boolean) => {
  const round = 1.9 + (still ? 14 * Math.max(0, 1 - part / 0.05) ** 2 : 0);
  return round + (weight(place, true) / dawdling(place) - round) * ramp((part - 0.7) / 0.3) * 2;
};

/** Where in a stop its words begin to go. */
export const FADE = 0.84;

/** How much extra page the smash gets, in stops, so that it takes a screen of scrolling and not a flick. */
export const EXTRA = 0.67;
const STRETCH = 1 + EXTRA / (TO - FROM);
/** From a place of the ride to a place on the page with room for the smash, and back. */
const roomy = (at: number) => at + Math.min(1, Math.max(0, (at - FROM) / (TO - FROM))) * EXTRA;
const snug = (page: number) => (page < FROM ? page : page < TO + EXTRA ? FROM + (page - FROM) / STRETCH : page - EXTRA);


/**
 * Where the ride is, for a place on the page. The opening is `top` stops of page before the road, so it and the first stretch
 * of road, up to the first rest, share one drive. Without this the ride would wait for a whole screen to go by.
 */
export const along = (page: number, top: number, rest: number) => (page >= rest ? snug(page) : Math.max(0, ((page + top) / (rest + top)) * rest));
/** And the other way round: where the page should be, for a place of the ride. */
export const pageAt = (at: number, top: number, rest: number) => (at >= rest ? roomy(at) : (at / rest) * (rest + top) - top);

/** A drive: how long it takes, and at any part (0 to 1) of it, where you are and how much of the extra road is behind you. */
export type Trip = { seconds: number; at: (part: number) => number; more: (part: number) => number };

const STEPS = 800;

/** The drive from one place to another, if you like with extra road on the way: where that begins, how long it is in stops, and how much of it is behind you already. */
export function glide(from: number, to: number, round?: { at: number; long: number; done?: number }): Trip {
  const way = Math.sign(to - from), done = round?.done ?? 0, long = (round?.long ?? 0) * (1 - done), before = round ? Math.max(0, round.at - from) : 0, whole = Math.abs(to - from) + long;
  const on = (d: number) => (d > before && d < before + long ? { place: round!.at, more: done + ((1 - done) * (d - before)) / long } : { place: from + way * (d > before ? d - long : d), more: d <= before ? done : 1 });
  const spent = [0];
  for (let i = 0; i < STEPS; i++) { const d = (whole * (i + 0.5)) / STEPS, { place, more } = on(d); spent.push(spent[i] + (d > before && d < before + long ? straight(more, round!.at, round!.at === TO) : weight(place, way > 0))); }
  const total = spent[STEPS], far = PACE * whole * (total / STEPS); // the whole trip, in seconds at full speed
  // A trip too short for all that pulls away and stops sooner.
  const squeeze = Math.min(1, far / ((UP + DOWN) / 2)), up = UP * squeeze, down = DOWN * squeeze, seconds = far > 1e-6 ? far + (up + down) / 2 : 0;
  const gone = (t: number) => (t <= up ? up * ramp(t / up) : t <= seconds - down ? t - up / 2 : far - down * ramp((seconds - t) / down));
  const where = (part: number) => {
    const want = (gone(Math.max(0, part) * seconds) / far) * total;
    let lo = 0, hi = STEPS;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (spent[mid] <= want) lo = mid; else hi = mid; }
    return on((whole * (lo + (want - spent[lo]) / (spent[hi] - spent[lo]))) / STEPS);
  };
  const over = (part: number) => part >= 1 || !seconds;
  return { seconds, at: (part) => (over(part) ? to : where(part).place), more: (part) => { const { place, more } = where(Math.min(part, 1)); return round && Math.floor(place) === Math.floor(round.at) ? more : 0; } };
}

/** One drive and then another. */
export function chain(a: Trip, b: Trip): Trip {
  const seconds = a.seconds + b.seconds, in2 = (part: number) => (part * seconds - a.seconds) / b.seconds;
  const pick = (part: number): [Trip, number] => (part * seconds < a.seconds ? [a, (part * seconds) / a.seconds] : [b, in2(part)]);
  return { seconds, at: (part) => { const [t, p] = pick(part); return t.at(p); }, more: (part) => { const [t, p] = pick(part); return t.more(p); } };
}
