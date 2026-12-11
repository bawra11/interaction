/** The bus going through the loading page, as pure maths on the scroll: it plays as smoothly backwards as forwards. */

export const CRASH_STOP = 8;
/** Where in that stop the nose of the bus meets the page. */
export const CRASH = 0.438;
/** Where the page stands, off the left of the road, and how far it turns to meet the bus. */
export const PAGE = { x: 1, z: -3.8, turn: -0.5 };

const part = (n: number, from: number, to: number) => Math.min(1, Math.max(0, (n - from) / (to - from)));

const REACH = 2.9, MIDDLE = 0.7, HALF = 5.25;
/** Off the road, through the page and back: how far out the bus is, and how far it has turned to the left. */
export function swerve(x: number) {
  const a = ((x - MIDDLE) / HALF) * Math.PI;
  if (Math.abs(a) >= Math.PI) return { out: 0, turned: 0 };
  return { out: (REACH / 2) * (1 + Math.cos(a)), turned: Math.atan((-REACH / 2) * Math.sin(a) * (Math.PI / HALF)) };
}

type Spot = { x: number; y: number; z: number };
const GROUND = 0.06, PULL = 8;

/** Where a piece is some time after the crash, and how flat (0 to 1) it has settled on the floor. */
export function fall(from: Spot, push: Spot, time: number) {
  const lands = (push.y + Math.sqrt(push.y ** 2 + 4 * PULL * (from.y - GROUND))) / (2 * PULL), t = Math.min(time, lands);
  return { at: { x: from.x + push.x * t, y: from.y + push.y * t - PULL * t * t, z: from.z + push.z * t }, time: t, flat: part(time, lands, lands + 0.15) };
}
