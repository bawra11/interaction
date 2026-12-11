import { glide } from "./glide.ts";

/**
 * Stop 1's button, as pure maths: the bus rolls ahead, the child brings a mallet down on it, it lies about in pieces,
 * it puts itself back together, and only then drives on. Times are in seconds; places are counted in stops.
 */
export type Plan = { from: number; to: number; hit: number };

/** From the hit: how long the pieces lie there, and when the bus is whole again and leaves. */
const OUT = 0.5, LIE = 1, WHOLE = 1.85;
export const LEAVE = 1.95;
/** How long the camera takes to go back to its own business afterwards. */
const LET_GO = 1.4;

const part = (n: number, from: number, to: number) => Math.min(1, Math.max(0, (n - from) / (to - from)));
const smooth = (t: number) => t * t * (3 - 2 * t);
const over = (n: number, from: number, to: number) => smooth(part(n, from, to));
const arc = (n: number, from: number, to: number) => { const t = part(n, from, to); return 4 * t * (1 - t); };

/** Where the bus is when the mallet lands, and how long it takes to get there. */
export function plan(from: number): Plan {
  const to = from > 0.7 ? from : Math.min(0.72, Math.max(0.62, from + 0.16));
  return { from, to, hit: 1.05 + Math.max(0, to - from - 0.2) * 2 };
}

/** The whole drive: ahead to the hit, a stop while it is in pieces, and on to the next rest. `read` is how long the joke needs, from the hit. */
export function smashTrip({ from, to, hit }: Plan, next: number, read = 0) {
  const away = glide(to, next, Math.max(0, read - LEAVE)), gone = hit + LEAVE, seconds = gone + away.seconds;
  return {
    seconds,
    at(share: number) {
      const t = share * seconds;
      if (t < hit) { const p = t / hit; return from + (to - from) * p * p * (2 - p); }
      return t < gone ? to : away.at((t - gone) / away.seconds);
    },
  };
}

/** How far apart the bus is, 0 to 1, so many seconds after the hit. */
export const piecesAt = (s: number) => (s <= 0 || s >= WHOLE ? 0 : s < LIE ? 1 - (1 - part(s, 0, OUT)) ** 3 : 1 - over(s, LIE, WHOLE));
/** How tall the bus is: flattened by the hit, and a little bounce once it is whole. */
export const heightAt = (s: number) => 1 - 0.4 * arc(s, 0, 0.26) + 0.07 * arc(s, WHOLE - 0.05, WHOLE + 0.2) - 0.04 * arc(s, WHOLE + 0.2, WHOLE + 0.4);

/** Arms resting, with the mallet's head on the floor in front; up over the head; and as far down as they go. */
const REST = 1.33, UP = 2.85, DOWN = 1.35;

/**
 * What the child does. `stand` 0 sits and 1 stands; `near` 0 is where they sit and 1 is at the bus; `hop` is off the floor;
 * `arms` is the swing, 0 hanging down and half a turn straight up.
 */
export function childAt(t: number, hit: number) {
  const s = t - hit, up = part(t, 0.1, 0.35);
  const swing = part(s, -0.2, 0.03), raised = over(t, 0.2, hit - 0.25);
  const arms = s < -0.2 ? REST + (UP - REST) * raised : swing < 1 ? UP - (UP - DOWN) * swing ** 2 : DOWN + (REST - DOWN) * over(s, 1, 1.6);
  return {
    stand: s < 0 ? smooth(up) : 1 - over(s, LEAVE - 0.35, LEAVE),
    near: s < 0 ? over(t, 0.2, hit - 0.26) : 1 - over(s, 1.05, LEAVE - 0.3),
    hop: 0.35 * arc(t, 0.2, (hit - 0.06) / 2) + 0.35 * arc(t, (hit - 0.06) / 2, hit - 0.26) + 0.6 * arc(s, -0.26, 0) + 0.4 * arc(s, 1.05, LEAVE - 0.3),
    lean: (s < -0.2 ? -0.2 * raised : swing < 1 ? -0.2 + 0.6 * swing ** 2 : 0.4 * (1 - over(s, 0.5, 1))) + 0,
    arms,
  };
}

/** How firmly the camera stays with the bus: 1 keeps the very same distance, 0 is back on its own way. */
export const holdAt = (t: number, hit: number) => 1 - over(t, hit + LEAVE, hit + LEAVE + LET_GO);
export const OVER = LEAVE + LET_GO;
/** Seconds after the hit at which the pieces start going home. */
export const HOME = LIE;
