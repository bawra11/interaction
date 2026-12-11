/** Going round the loading page, or through it, as pure maths on the scroll: it plays as smoothly backwards as forwards. */

export const CRASH_STOP = 8;
/** Where in that stop the nose of the bus meets the page. */
export const CRASH = 0.438;
/** Where the page stands: slantwise across the road, mostly to its left, and facing the visitor. */
export const PAGE = { x: 3, z: -3.1, turn: 1, wide: 11 };
/** How far back the button takes the ride for a run at it: before it has begun to go round. */
export const RUN_UP = 0.24;

const part = (n: number, from: number, to: number) => Math.min(1, Math.max(0, (n - from) / (to - from)));

const REACH = 2.9, HALF = 5.6;
/** Off the road to the right, round the end of the page and back: how far out to the left the ride is, and how far turned that way. */
export function swerve(x: number) {
  const a = (x / HALF) * (Math.PI / 2), c = Math.cos(a);
  if (Math.abs(x) >= HALF) return { out: 0, turned: 0 };
  return { out: -REACH * c ** 3, turned: Math.atan(REACH * 3 * c ** 2 * Math.sin(a) * (Math.PI / 2 / HALF)) };
}

type Spot = { x: number; y: number; z: number };
const GROUND = 0.06, PULL = 8;

/** Where a piece is some time after the crash, and how flat (0 to 1) it has settled on the floor. */
export function fall(from: Spot, push: Spot, time: number) {
  const lands = (push.y + Math.sqrt(push.y ** 2 + 4 * PULL * (from.y - GROUND))) / (2 * PULL), t = Math.min(time, lands);
  return { at: { x: from.x + push.x * t, y: from.y + push.y * t - PULL * t * t, z: from.z + push.z * t }, time: t, flat: part(time, lands, lands + 0.15) };
}
