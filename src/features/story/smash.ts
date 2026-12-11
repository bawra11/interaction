/**
 * The first stop, as pure maths on the scroll: the ride rolls ahead, the child brings a mallet down on it, it lies about
 * in pieces, and it puts itself back together. Times are in seconds; places are in the first stop, 0 to 1.
 */
const part = (n: number, from: number, to: number) => Math.min(1, Math.max(0, (n - from) / (to - from)));
const smooth = (t: number) => t * t * (3 - 2 * t);
const over = (n: number, from: number, to: number) => smooth(part(n, from, to));
const arc = (n: number, from: number, to: number) => { const t = part(n, from, to); return 4 * t * (1 - t); };

/** From the hit: how long the pieces lie there, and when the ride is whole again. */
const OUT = 0.5, LIE = 1, WHOLE = 1.85;
export const HIT = 1.05, LEAVE = 1.95, LASTS = HIT + LEAVE;
/** Seconds after the hit at which the pieces start going home. */
export const HOME = LIE;

/** The stretch of scroll that plays it, and how far the ride gets before it is hit. */
export const FROM = 0.47, TO = 0.8;
const AHEAD = 0.1;

/** How many seconds into the smash this place is, if it is in it at all. */
export const smashAt = (at: number) => (at < FROM || at > TO ? null : ((at - FROM) / (TO - FROM)) * LASTS);

/** Where the ride really is: it stops for the smash, and catches up afterwards. */
export function held(at: number) {
  if (at <= FROM || at >= 1) return at;
  if (at > TO) return FROM + AHEAD + ((at - TO) / (1 - TO)) * (1 - FROM - AHEAD);
  return FROM + AHEAD * part(smashAt(at)!, 0, HIT);
}
/** How firmly the camera stays with the ride: 1 keeps the very same distance, 0 is back on its own way. */
export const holdAt = (at: number) => (at < FROM ? 0 : 1 - over(at, TO, 0.97));

/** How far apart the ride is, 0 to 1, so many seconds after the hit. */
export const piecesAt = (s: number) => (s <= 0 || s >= WHOLE ? 0 : s < LIE ? 1 - (1 - part(s, 0, OUT)) ** 3 : 1 - over(s, LIE, WHOLE));
/** How tall it is: flattened by the hit, and a little bounce once it is whole. */
export const heightAt = (s: number) => 1 - 0.4 * arc(s, 0, 0.26) + 0.07 * arc(s, WHOLE - 0.05, LEAVE);

/** Arms resting, with the mallet's head on the floor in front; up over the head; and as far down as they go. */
const REST = 1.33, UP = 2.85, DOWN = 1.35;

/**
 * What the child does. `stand` 0 sits and 1 stands; `near` 0 is where they sit and 1 is at the ride; `hop` is off the floor;
 * `arms` is the swing, 0 hanging down and half a turn straight up.
 */
export function childAt(t: number) {
  const s = t - HIT, up = part(t, 0.1, 0.35);
  const swing = part(s, -0.2, 0.03), raised = over(t, 0.2, HIT - 0.25);
  const arms = s < -0.2 ? REST + (UP - REST) * raised : swing < 1 ? UP - (UP - DOWN) * swing ** 2 : DOWN + (REST - DOWN) * over(s, 1, 1.6);
  return {
    stand: s < 0 ? smooth(up) : 1 - over(s, LEAVE - 0.35, LEAVE),
    near: s < 0 ? over(t, 0.2, HIT - 0.26) : 1 - over(s, 1.05, LEAVE - 0.3),
    hop: 0.35 * arc(t, 0.2, (HIT - 0.06) / 2) + 0.35 * arc(t, (HIT - 0.06) / 2, HIT - 0.26) + 0.6 * arc(s, -0.26, 0) + 0.4 * arc(s, 1.05, LEAVE - 0.3),
    lean: (s < -0.2 ? -0.2 * raised : swing < 1 ? -0.2 + 0.6 * swing ** 2 : 0.4 * (1 - over(s, 0.5, 1))) + 0,
    arms,
  };
}
