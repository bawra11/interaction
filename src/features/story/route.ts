/**
 * The road of Bus No. 11, as pure maths.
 * Each stop is one straight leg: arrive, dawdle at the stop, run into a wall, turn a quarter.
 * Legs alternate between +x and -z, so seen from the (+x, +z) corner the bus always travels to the right.
 */
export const STOP_COUNT = 11;
export const LEG = 19;
/** Where along a leg the stop's scene stands. */
export const STAGE = 10;

const ARRIVED = 0.24;
const LEAVING = 0.72;
export const BUMP = 0.92;

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
const smooth = (t: number) => t * t * (3 - 2 * t);

function alongLeg(local: number): number {
  if (local < ARRIVED) return (STAGE - 1) * (1 - (1 - local / ARRIVED) ** 2);
  if (local < LEAVING) return STAGE - 1 + (2 * (local - ARRIVED)) / (LEAVING - ARRIVED);
  return STAGE + 1 + (LEG - STAGE - 1) * clamp((local - LEAVING) / (BUMP - LEAVING)) ** 1.8;
}

/** Corner where a leg begins, and the way it points. Heading 0 faces +x; a quarter turn left faces -z. */
export function legAt(stop: number) {
  return { x: Math.ceil(stop / 2) * LEG, z: -Math.floor(stop / 2) * LEG, heading: stop % 2 ? Math.PI / 2 : 0 };
}

export type Pose = { x: number; z: number; heading: number; stop: number; local: number; wheelSpin: number; bumps: number };

export function poseAt(progress: number): Pose {
  const along = clamp(progress) * STOP_COUNT;
  const stop = Math.min(STOP_COUNT - 1, Math.floor(along + 1e-9));
  const local = clamp(along - stop);

  const leg = legAt(stop);
  const turn = clamp((local - BUMP) / (1 - BUMP));
  const distance = alongLeg(local);
  return {
    x: leg.x + Math.cos(leg.heading) * distance,
    z: leg.z - Math.sin(leg.heading) * distance,
    heading: leg.heading + (stop % 2 ? -1 : 1) * smooth(turn) * (Math.PI / 2),
    stop,
    local,
    wheelSpin: turn * Math.PI * 5,
    bumps: stop + (local >= BUMP ? 1 : 0),
  };
}
