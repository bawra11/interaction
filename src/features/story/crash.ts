/** The bus ramming the loading page, as pure maths on the scroll: it plays as smoothly backwards as forwards. */

export const CRASH_STOP = 8;
/** Where in that stop the bus meets the page. */
export const CRASH = 0.58;

const part = (n: number, from: number, to: number) => Math.min(1, Math.max(0, (n - from) / (to - from)));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** How far the bus has turned off the road (1 is a quarter turn) and how far it has driven off it. */
export function swerveAt(stop: number, local: number) {
  if (stop !== CRASH_STOP) return { turn: 0, out: 0 };
  return {
    turn: smooth(part(local, 0.41, 0.5)) * (1 - smooth(part(local, 0.64, 0.79))),
    out: 3 * part(local, 0.48, CRASH) ** 1.8 * (1 - smooth(part(local, 0.6, 0.76))),
  };
}

type Spot = { x: number; y: number; z: number };
const GROUND = 0.06, PULL = 8;

/** Where a piece is some time after the crash, and how flat (0 to 1) it has settled on the floor. */
export function fall(from: Spot, push: Spot, time: number) {
  const lands = (push.y + Math.sqrt(push.y ** 2 + 4 * PULL * (from.y - GROUND))) / (2 * PULL), t = Math.min(time, lands);
  return { at: { x: from.x + push.x * t, y: from.y + push.y * t - PULL * t * t, z: from.z + push.z * t }, time: t, flat: part(time, lands, lands + 0.15) };
}
