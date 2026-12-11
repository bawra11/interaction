/**
 * The bridge at stop 6, worked out properly: a Warren truss on two piers.
 * Lengths in metres, forces in kilonewtons. A positive force stretches the member, a negative one squeezes it.
 */
export const PANELS = 7, SPAN = 14, HEIGHT = 2.4;
const PANEL = SPAN / PANELS;

export type Joint = { x: number; y: number };
export type Member = { a: Joint; b: Joint; force: number };

const bottom: Joint[] = Array.from({ length: PANELS + 1 }, (_, i) => ({ x: i * PANEL, y: 0 }));
const top: Joint[] = Array.from({ length: PANELS }, (_, i) => ({ x: (i + 0.5) * PANEL, y: HEIGHT }));
export const JOINTS = [...bottom, ...top];

/** Bending moment at x, from everything to its left. */
export function momentAt(loads: number[], x: number) {
  const left = leftPier(loads);
  return loads.reduce((m, load, i) => m - load * Math.max(0, x - i * PANEL), left * x);
}
const leftPier = (loads: number[]) => loads.reduce((sum, load, i) => sum + load * (1 - i / PANELS), 0);

/** Cuts through the bridge, one panel at a time. */
export function truss(loads: number[]): { members: Member[]; left: number; right: number } {
  const left = leftPier(loads), total = loads.reduce((a, b) => a + b, 0);
  const members: Member[] = [], slope = HEIGHT / Math.hypot(PANEL / 2, HEIGHT);
  let shear = left;
  for (let k = 0; k < PANELS; k++) {
    shear -= loads[k];
    members.push({ a: bottom[k], b: bottom[k + 1], force: momentAt(loads, top[k].x) / HEIGHT });
    members.push({ a: bottom[k], b: top[k], force: -shear / slope }, { a: top[k], b: bottom[k + 1], force: shear / slope });
    if (k < PANELS - 1) members.push({ a: top[k], b: top[k + 1], force: -momentAt(loads, bottom[k + 1].x) / HEIGHT });
  }
  return { members, left, right: total - left };
}

/** Stiffness of one member: E x A, for steel far thicker than it needed to be. */
const EA = 1.1e7;
/** How far the middle of the bridge drops, in millimetres. */
export function sag(loads: number[]) {
  const pretend = truss(loads.map((_, i) => (i === 3 || i === 4 ? 0.5 : 0))).members;
  return truss(loads).members.reduce((sum, { a, b, force }, i) => sum + (force * pretend[i].force * Math.hypot(b.x - a.x, b.y - a.y)) / EA, 0) * 1000;
}

/** Vehicles at these distances along the bridge, as loads on its joints. */
export function shareOut(places: number[], each: number) {
  const loads: number[] = new Array(PANELS + 1).fill(0);
  for (const x of places) {
    const at = Math.min(SPAN, Math.max(0, x)) / PANEL, i = Math.min(PANELS - 1, Math.floor(at));
    loads[i] += each * (1 - (at - i));
    loads[i + 1] += each * (at - i);
  }
  return loads;
}

/** The hardest-working member. */
export const worst = (loads: number[]) => Math.max(...truss(loads).members.map((m) => Math.abs(m.force)));
/** The steel was chosen so that the fullest bridge is still eleven times stronger than it has to be. */
export const safety = (loads: number[], fullest: number) => { const now = worst(loads); return now ? (11 * fullest) / now : Infinity; };

/** How far a beam on two piers dips at x, under loads on the joints: the textbook curve, for a stiffness of 1. */
export const droop = (loads: number[], x: number) => loads.reduce((sum, load, i) => {
  const a = i * PANEL, [near, b] = x <= a ? [x, SPAN - a] : [SPAN - x, a];
  return sum + (load * b * near * (SPAN * SPAN - b * b - near * near)) / (6 * SPAN);
}, 0);
