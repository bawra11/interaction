export type V = [number, number, number];
/** A cat as joints: forward is +z, up is +y, one unit is about one cat. */
export type Pose = {
  /** Rump, loin, ribs, neck, head. */
  spine: V[];
  /** Front left, front right, back left, back right. Left is +x. */
  paws: V[];
  tail: V[];
  /** Nods, turns and tilts of the head. */
  look: V;
  /** How far the body has rolled on to its side, and which way the whole cat faces. */
  roll: number;
  yaw: number;
};
const pose = (spine: V[], paws: V[], tail: V[], more: Partial<Pose> = {}): Pose => ({ spine, paws, tail, look: [0, 0, 0], roll: 0, yaw: 0, ...more });
const sitting: V[] = [[0, 0.28, -0.34], [0, 0.52, -0.24], [0, 0.84, 0.02], [0, 1.1, 0.12], [0, 1.34, 0.18]];
const haunches: V[] = [[0.27, 0, 0.1], [-0.27, 0, 0.1]];

export const POSES = {
  sit: pose(sitting, [[0.12, 0, 0.26], [-0.12, 0, 0.26], ...haunches], [[0, 0.14, -0.5], [0.3, 0.08, -0.68], [0.6, 0.08, -0.5], [0.72, 0.12, -0.2]], { look: [0.1, 0, 0] }),
  lookUp: pose([[0, 0.28, -0.34], [0, 0.52, -0.26], [0, 0.84, -0.02], [0, 1.12, 0.06], [0, 1.36, 0.06]], [[0.12, 0, 0.24], [-0.12, 0, 0.24], ...haunches], [[0, 0.14, -0.5], [-0.3, 0.08, -0.62], [-0.58, 0.08, -0.4], [-0.6, 0.1, -0.1]], { look: [-0.55, 0.3, 0.1], yaw: 0.3 }),
  lounge: pose([[0, 0.24, -0.42], [0, 0.46, -0.4], [0, 0.86, -0.24], [0, 1.14, -0.1], [0, 1.36, 0]], [[0.1, 0, 0.16], [-0.12, 0, 0.1], [0.5, 0.03, 0.62], [-0.46, 0.03, 0.66]], [[0.1, 0.12, -0.62], [0.45, 0.08, -0.75], [0.8, 0.08, -0.6], [0.85, 0.12, -0.35]], { look: [-0.15, -0.3, 0], yaw: 0.5 }),
  swat: pose([[0, 0.82, -0.62], [0, 0.84, -0.24], [0, 0.68, 0.2], [0, 0.7, 0.46], [0, 0.82, 0.72]], [[0.16, 0, 0.3], [-0.04, 0.38, 0.84], [0.17, 0, -0.6], [-0.17, 0, -0.68]], [[0, 0.82, -0.84], [0, 0.56, -1.08], [0.06, 0.32, -1.2], [0.1, 0.3, -1.42]], { look: [0.5, 0, 0], yaw: 1 }),
  groom: pose([[0, 0.28, -0.34], [0, 0.54, -0.28], [0, 0.86, -0.04], [0, 1.06, 0.14], [0, 1.2, 0.3]], [[0.14, 0, 0.24], [-0.06, 0.98, 0.56], ...haunches], [[0, 0.14, -0.5], [0.3, 0.08, -0.62], [0.55, 0.08, -0.4], [0.5, 0.1, -0.1]], { look: [0.6, -0.15, 0.2], yaw: 0.6 }),
  flop: pose([[-0.05, 0.3, -0.5], [0, 0.34, -0.12], [0, 0.34, 0.3], [0.02, 0.28, 0.56], [0.06, 0.3, 0.82]], [[0.72, 0.1, 0.2], [0.68, 0.02, 0.44], [0.66, 0.1, -0.6], [0.6, 0.02, -0.34]], [[-0.02, 0.14, -0.8], [0.2, 0.08, -1.02], [0.5, 0.08, -0.98], [0.62, 0.1, -0.76]], { look: [0, 0.6, -1.1], roll: 1.4, yaw: -1.1 }),
  stretch: pose([[0, 0.86, -0.6], [0, 0.8, -0.26], [0, 0.44, 0.18], [0, 0.4, 0.44], [0, 0.56, 0.68]], [[0.17, 0, 1], [-0.17, 0, 0.94], [0.17, 0, -0.6], [-0.17, 0, -0.68]], [[0, 1.06, -0.74], [0, 1.36, -0.74], [0.05, 1.52, -0.52], [0.06, 1.42, -0.32]], { look: [-0.1, 0, 0], yaw: 1.1 }),
  arch: pose([[0, 0.8, -0.34], [0, 1.12, -0.1], [0, 0.92, 0.22], [0, 0.78, 0.4], [0, 0.78, 0.6]], [[0.13, 0, 0.3], [-0.13, 0, 0.26], [0.14, 0, -0.34], [-0.14, 0, -0.3]], [[0, 0.98, -0.5], [0, 1.34, -0.62], [0, 1.66, -0.5], [0.04, 1.84, -0.28]], { look: [0.15, 0.5, 0], yaw: 0.9 }),
  stalk: pose([[0, 0.58, -0.6], [0, 0.54, -0.25], [0, 0.42, 0.2], [0, 0.4, 0.46], [0, 0.44, 0.74]], [[0.15, 0, 0.9], [-0.16, 0, 0.3], [0.2, 0, -0.42], [-0.2, 0, -0.66]], [[0, 0.5, -0.84], [0, 0.26, -1.08], [0.16, 0.18, -1.3], [0.36, 0.24, -1.42]], { look: [0.05, 0, 0], yaw: 0.8 }),
  curl: pose([[0.3, 0.28, 0.2], [0.42, 0.3, -0.18], [0, 0.3, -0.42], [-0.34, 0.27, -0.16], [-0.3, 0.3, 0.2]], [[-0.1, 0.02, 0.22], [0.02, 0.02, 0.1], [0.12, 0.02, 0.4], [0.2, 0.02, 0.3]], [[0.36, 0.12, 0.46], [0.16, 0.1, 0.64], [-0.16, 0.1, 0.62], [-0.44, 0.12, 0.46]], { look: [0.35, 0.5, 0.35], yaw: -0.2 }),
  loaf: pose([[0, 0.34, -0.4], [0, 0.38, -0.14], [0, 0.38, 0.14], [0, 0.52, 0.3], [0, 0.76, 0.4]], [[0.12, 0.02, 0.3], [-0.12, 0.02, 0.3], [0.24, 0.02, -0.05], [-0.24, 0.02, -0.05]], [[0.1, 0.12, -0.6], [0.42, 0.08, -0.5], [0.5, 0.08, -0.1], [0.4, 0.1, 0.24]], { look: [0.05, 0, 0.08], yaw: 0.2 }),
} satisfies Record<string, Pose>;
export type PoseName = keyof typeof POSES;

/** Posto's day, and Sorse's. */
export const MOODS: Record<"posto" | "sorse", PoseName[]> = {
  posto: ["loaf", "curl", "lookUp", "flop", "groom", "swat", "lounge", "stretch"],
  sorse: ["sit", "stalk", "arch", "groom", "stretch", "lookUp"],
};
/** The ones that fit on top of something. */
export const PERCHED: PoseName[] = ["sit", "loaf", "curl", "arch", "lookUp", "groom"];

export const HOLD = 2.6, CHANGE = 0.8;
/** Which pose a cat is in: after `seconds`, going from one to the next, `part` of the way. */
export function moment(order: PoseName[], seconds: number) {
  const length = HOLD + CHANGE, n = Math.floor(seconds / length), t = Math.max(0, (seconds - n * length - HOLD) / CHANGE);
  return { from: order[n % order.length], to: order[(n + 1) % order.length], part: t };
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixV = (a: V, b: V, t: number): V => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
/** Part of the way from one pose to another. Paws lift on the way, because cats don't slide. */
export function blend(a: Pose, b: Pose, part: number): Pose {
  if (part <= 0) return a;
  if (part >= 1) return b;
  const t = part * part * (3 - 2 * part), step = Math.sin(part * Math.PI) * 0.1;
  return {
    spine: a.spine.map((p, i) => mixV(p, b.spine[i], t)),
    paws: a.paws.map((p, i) => { const v = mixV(p, b.paws[i], t); v[1] += step * (i % 2 ? 1 : 0.5); return v; }),
    tail: a.tail.map((p, i) => mixV(p, b.tail[i], t)),
    look: mixV(a.look, b.look, t), roll: mix(a.roll, b.roll, t), yaw: mix(a.yaw, b.yaw, t),
  };
}
