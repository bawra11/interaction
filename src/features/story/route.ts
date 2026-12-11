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

/** How wide the corners are. A stop runs from half way round one corner to half way round the next. */
const TURN = 3;
const STRAIGHT = LEG - 2 * TURN, HALF = (TURN * Math.PI) / 4;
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
    const a = -gone / TURN;
    u = TURN - TURN * Math.sin(a); v = left * TURN * (1 - Math.cos(a)); turned = -left * a;
  } else if (gone > STRAIGHT && stop < STOP_COUNT - 1) {
    const a = (gone - STRAIGHT) / TURN;
    u = LEG - TURN + TURN * Math.sin(a); v = -left * TURN * (1 - Math.cos(a)); turned = -left * a;
  } else if (stop === CRASH_STOP && ram < 1) {
    const { out, turned: t } = swerve(u - STAGE);
    v = out * (1 - ram); turned = t * (1 - ram);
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
