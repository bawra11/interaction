import type { Pose, V } from "./poses.ts";

/** Wraps a pose in flat-sided skin, like a paper model: tubes of rings for the body, the legs and the tail. */
const BODY = { rings: 26, sides: 9 }, LEG = { rings: 8, sides: 6 }, TAIL = { rings: 12, sides: 6 };
const triangles = ({ rings, sides }: { rings: number; sides: number }) => (rings - 1) * sides * 2 + sides * 2;
export const POINTS = (triangles(BODY) + triangles(LEG) * 4 + triangles(TAIL)) * 3;

const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V): V => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const far = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** A point on the smooth line through `p`, and the thickness there. */
function along(p: V[], r: number[], u: number): [V, number] {
  const n = p.length - 1, at = Math.min(u * n, n - 1e-6), i = Math.floor(at), t = at - i;
  const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n, i + 2)];
  const v = [0, 1, 2].map((k) => b[k] + 0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])))) as V;
  const s = t * t * (3 - 2 * t);
  return [v, r[i] + (r[i + 1] - r[i]) * s];
}

type Ring = { at: V; side: V };
/** Writes one tube and says where its rings ended up. `side` is which way its first edge points. */
function tube(out: Float32Array, from: number, points: V[], radii: number[], { rings, sides }: { rings: number; sides: number }, side: V, squash = 1) {
  const made: Ring[] = [], edges: V[][] = [];
  let n = side;
  for (let i = 0; i < rings; i++) {
    const u = i / (rings - 1), [at, r] = along(points, radii, u), [ahead] = along(points, radii, Math.min(1, u + 0.02)), [behind] = along(points, radii, Math.max(0, u - 0.02));
    const t = unit(add(ahead, behind, -1));
    n = unit(add(n, t, -dot(n, t)));
    const b = cross(t, n);
    made.push({ at, side: n });
    edges.push(Array.from({ length: sides }, (_, j) => { const a = (j / sides) * Math.PI * 2; return add(add(at, n, Math.cos(a) * r * squash), b, Math.sin(a) * r); }));
  }
  let o = from;
  const put = (v: V) => { out[o++] = v[0]; out[o++] = v[1]; out[o++] = v[2]; };
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < sides; j++) {
    const k = (j + 1) % sides, [a, b, c, d] = [edges[i][j], edges[i][k], edges[i + 1][k], edges[i + 1][j]];
    put(a); put(b); put(c); put(a); put(c); put(d);
  }
  for (const end of [0, rings - 1]) for (let j = 0; j < sides; j++) {
    const a = edges[end][j], b = edges[end][(j + 1) % sides];
    put(made[end].at); put(end ? a : b); put(end ? b : a);
  }
  return { end: o, made };
}

/** Every corner of every face, ready for the graphics card. */
export function skin(pose: Pose, out: Float32Array = new Float32Array(POINTS * 3)) {
  const sideways: V = [Math.cos(pose.roll), -Math.sin(pose.roll), 0];
  const body = tube(out, 0, pose.spine, [0.2, 0.31, 0.28, 0.19, 0.16], BODY, sideways, 0.82);
  let o = body.end;
  const shoulder = body.made[Math.round(BODY.rings * 0.52)], hip = body.made[Math.round(BODY.rings * 0.1)];
  pose.paws.forEach((paw, i) => {
    const front = i < 2, left = i % 2 ? -1 : 1, joint = front ? shoulder : hip;
    const top = add(joint.at, joint.side, left * (front ? 0.14 : 0.16)), ankle = add(paw, [0, 0.1, 0]);
    // The middle joint bends whichever way leaves the leg its full length: elbows back, knees forward.
    const reach = far(top, ankle), full = front ? 0.74 : 0.8, bend = Math.sqrt(Math.max(0, (full / 2) ** 2 - (reach / 2) ** 2));
    const knee = add(add(add(top, ankle, 1), [0, 0, 0]).map((n) => n / 2) as V, [left * 0.25, front ? 0.1 : 0.35, front ? -0.9 : 0.9], bend);
    const toe = add(paw, [0, 0.06, 0.16]);
    o = tube(out, o, [top, [knee[0], Math.max(0.1, knee[1]), knee[2]], ankle, toe], front ? [0.13, 0.095, 0.07, 0.06] : [0.2, 0.15, 0.075, 0.06], LEG, joint.side).end;
  });
  tube(out, o, [pose.spine[0], ...pose.tail], [0.1, 0.08, 0.07, 0.065, 0.04], TAIL, sideways);
  return out;
}

/** Paints every face once; the cat can then move as it likes. `up` is 1 along the back and -1 under the belly. */
export function coat(pick: (part: "body" | "leg" | "tail", ring: number, up: number) => V) {
  const out = new Float32Array(POINTS * 3);
  let o = 0;
  const part = (name: "body" | "leg" | "tail", { rings, sides }: { rings: number; sides: number }) => {
    const face = (ring: number, up: number, points: number) => { const c = pick(name, ring, up); for (let k = 0; k < points; k++) { out[o++] = c[0]; out[o++] = c[1]; out[o++] = c[2]; } };
    for (let i = 0; i < rings - 1; i++) for (let j = 0; j < sides; j++) face(i, Math.sin(((j + 0.5) / sides) * Math.PI * 2), 6);
    for (const end of [0, rings - 1]) for (let j = 0; j < sides; j++) face(end, 0, 3);
  };
  part("body", BODY);
  for (let i = 0; i < 4; i++) part("leg", LEG);
  part("tail", TAIL);
  return out;
}
