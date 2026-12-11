import { CRASH_STOP, swerve } from "./crash.ts";

/**
 * The road of Bus No. 11, as pure maths.
 * Each stop is one straight street: past the stop, then round a corner into the next.
 * Streets alternate between +x and -z, so seen from the (+x, +z) corner the bus always travels to the right.
 */
export const STOP_COUNT = 11;
export const LEG = 19;
/** Where along a street the stop's scene stands. */
export const STAGE = 10;

/** How long half a corner is. A stop runs from half way round one corner to half way round the next. */
const HALF = 3.5;
/** Half a corner, in steps: the steering wheel goes over gently and comes back gently. How far on, how far to the side and how far turned. */
const BEND = [{ on: 0, side: 0, turned: 0 }], STEPS = 200;
const steer = (a: number) => { const t = a / (2 * HALF); return (Math.PI / 2) * t * t * (3 - 2 * t); };
for (let i = 0; i < STEPS; i++) {
  const step = HALF / STEPS, turned = steer((i + 0.5) * step), { on, side } = BEND[i];
  BEND.push({ on: on + Math.cos(turned) * step, side: side + Math.sin(turned) * step, turned: steer((i + 1) * step) });
}
function bend(a: number) {
  const n = Math.min(1, a / HALF) * STEPS, i = Math.min(STEPS - 1, Math.floor(n)), p = BEND[i], q = BEND[i + 1], t = n - i;
  return { on: p.on + (q.on - p.on) * t, side: p.side + (q.side - p.side) * t, turned: steer(Math.min(a, HALF)) };
}
/** How far before the crossing the road begins to bend. */
const TURN = BEND[STEPS].on + BEND[STEPS].side;
const STRAIGHT = LEG - 2 * TURN;
/** How long the road through one stop really is. */
export const STREET = STRAIGHT + 2 * HALF;
/** How much slower the bus goes past a stop than between stops: 0 is steady, 1 stands still. */
const BUS_EASE = 0.5;
const VIEW_EASE = 0.3;

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
/** 0 to 1, slowest in the middle, with no sudden changes of speed. */
const dawdle = (t: number, ease: number) => t + (ease * Math.sin(2 * Math.PI * t)) / (2 * Math.PI);

/** How fast the ride goes at a place on the road, next to its average. */
export const dawdling = (at: number) => 1 + BUS_EASE * Math.cos(2 * Math.PI * at);

/** Corner where a street begins, and the way it points. Heading 0 faces +x; a quarter turn left faces -z. */
export function legAt(stop: number) {
  return { x: Math.ceil(stop / 2) * LEG, z: -Math.floor(stop / 2) * LEG, heading: stop % 2 ? Math.PI / 2 : 0 };
}

export type Pose = { x: number; z: number; heading: number; stop: number; local: number };

/** `ram` is 0 to go round the loading page and 1 to go straight through it. */
export function poseAt(progress: number, ram = 0): Pose {
  const along = clamp(progress) * STOP_COUNT;
  const stop = Math.min(STOP_COUNT - 1, Math.floor(along + 1e-9));
  const local = clamp(along - stop);

  // How far up the street (u), how far to the left of it (v), and how far turned to the left.
  const gone = STREET * dawdle(local, BUS_EASE) - HALF, left = stop % 2 ? 1 : -1;
  let u = TURN + gone, v = 0, turned = 0;
  if (gone < 0 && stop > 0) {
    const b = bend(-gone);
    u = TURN - b.on; v = left * b.side; turned = -left * b.turned;
  } else if (gone > STRAIGHT && stop < STOP_COUNT - 1) {
    const b = bend(gone - STRAIGHT);
    u = LEG - TURN + b.on; v = -left * b.side; turned = -left * b.turned;
  }
  if (stop === CRASH_STOP && ram < 1) {
    const { out, turned: t } = swerve(TURN + gone - STAGE);
    u -= Math.sin(turned) * out * (1 - ram); v += Math.cos(turned) * out * (1 - ram); turned += t * (1 - ram);
  }

  const { x, z, heading } = legAt(stop), c = Math.cos(heading), s = Math.sin(heading);
  return { x: x + c * u - s * v, z: z - s * u - c * v, heading: heading + turned, stop, local };
}

/** The camera glides through these: each corner of the road, and each stop in between. */
function viewpoint(n: number, shift: number) {
  const i = clamp(n, 0, STOP_COUNT * 2), stop = Math.floor(i / 2), leg = legAt(stop), along = { x: Math.cos(leg.heading), z: -Math.sin(leg.heading) };
  if (i === STOP_COUNT * 2) return { x: leg.x - 2, y: 1.8, z: leg.z - 1 }; // the end of the road: back far enough to see the last stop too
  if (i % 2 === 0) return { x: leg.x, y: 1.4, z: leg.z };
  // Beside the road rather than on it, because that is where the stop stands.
  return { x: leg.x + along.x * (STAGE + shift) + along.z * 2.2, y: 2.2, z: leg.z + along.z * (STAGE + shift) - along.x * 2.2 };
}

/** Where the camera looks: one smooth curve from the first stop to the last. */
export function aimAt(progress: number, shift = 0) {
  const along = clamp(progress) * STOP_COUNT, stop = Math.min(STOP_COUNT - 1, Math.floor(along + 1e-9));
  const at = (stop + dawdle(clamp(along - stop), VIEW_EASE)) * 2, i = Math.min(STOP_COUNT * 2 - 1, Math.floor(at)), t = at - i;
  const [a, b, c, d] = [-1, 0, 1, 2].map((k) => viewpoint(i + k, shift));
  const bend = (k: "x" | "y" | "z") => b[k] + 0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])));
  return { x: bend("x"), y: bend("y"), z: bend("z") };
}
