import type { Pose, V } from "./poses.ts";

/** The skeleton under the fur: bones that turn at their joints and never change length. */
const SPINE = [0.33, 0.43, 0.26, 0.26], TAIL = [0.27, 0.28, 0.28, 0.28];
/** Upper and lower leg. */
const LEGS = { front: [0.38, 0.4], back: [0.44, 0.44] } as const;

const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: V): V => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const ease = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };
const clear = 0.04;

/** Bones end to end, each pointing the way it points but as long as it is, and none of them under the floor. */
function chain(start: V, ways: V[], lengths: number[], floor: number): V[] {
  const out = [start];
  ways.forEach((way, i) => {
    const from = out[i], d = unit(way), low = (floor - from[1]) / lengths[i];
    if (d[1] < low && low < 1) { const flat = Math.hypot(d[0], d[2]) || 1, k = Math.sqrt(Math.max(0, 1 - low * low)) / flat; d[0] *= k; d[1] = low; d[2] *= k; }
    out.push(add(from, d, lengths[i]));
  });
  return out;
}
const ways = (points: V[]) => points.slice(1).map((p, i) => unit(add(p, points[i], -1)));

/** A pose as it was sketched, made possible for an animal with bones. */
export const posed = (p: Pose): Pose => ({ ...p, spine: chain(p.spine[0], ways(p.spine), SPINE, 0.2), tail: chain(p.spine[0], ways([p.spine[0], ...p.tail]), TAIL, clear).slice(1) });

/** When each paw takes its step, so that two are always on the ground: front left, back right, front right, back left. */
const STEPS = [0, 0.4, 0.6, 0.2], STEP = 0.4;

/** Part of the way from one pose to another: the hips move, the spine turns joint by joint behind them, the tail comes last, and the paws take turns. */
export function between(a: Pose, b: Pose, part: number): Pose {
  const t = ease(part), root = mix(a.spine[0], b.spine[0], t);
  const turn = (from: V[], to: V[], late: number) => { const [x, y] = [ways(from), ways(to)]; return x.map((w, i) => mix(w, y[i], ease(part * (1 + late * x.length) - late * i))); };
  const spine = chain(root, turn(a.spine, b.spine, 0.05), SPINE, 0.2);
  return {
    spine,
    tail: chain(root, turn([a.spine[0], ...a.tail], [b.spine[0], ...b.tail], 0.12), TAIL, clear).slice(1),
    paws: a.paws.map((p, i) => {
      const s = Math.min(1, Math.max(0, (part - STEPS[i]) / STEP)), v = mix(p, b.paws[i], ease(s));
      v[1] += Math.sin(s * Math.PI) * Math.min(0.16, Math.hypot(...add(p, b.paws[i], -1)) * 0.4);
      return v;
    }),
    look: mix(a.look, b.look, t), roll: a.roll + (b.roll - a.roll) * t, yaw: a.yaw + (b.yaw - a.yaw) * t,
  };
}

/** A leg from the body to the paw: shoulder or hip, elbow or knee, wrist, toes. Elbows point back and knees forward. */
export function leg(top: V, paw: V, front: boolean, left: number): V[] {
  const [upper, lower] = LEGS[front ? "front" : "back"], want = add(paw, [0, 0.1, 0]), way = unit(add(want, top, -1));
  const d = Math.min(upper + lower - 0.005, Math.max(0.12, Math.hypot(...add(want, top, -1)))), ankle = add(top, way, d);
  const cos = (upper * upper + d * d - lower * lower) / (2 * upper * d), sin = Math.sqrt(Math.max(0, 1 - cos * cos));
  let knee = top;
  // A joint that would end up in the floor swings further out, or up.
  for (let up = 0; up < 8; up++) {
    const pole: V = [left * (0.3 + up * 0.1), 0.1 + up * 0.35, front ? -0.9 : 0.9];
    knee = add(add(top, way, upper * cos), unit(add(pole, way, -dot(pole, way))), upper * sin);
    if (knee[1] > 0.08) break;
  }
  return [top, knee, ankle, add(ankle, [0, -0.04, 0.15])];
}
