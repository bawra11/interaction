import * as THREE from "three";

/** The head, as maths: a slightly squared egg with a sharp chin, or a ball for a child. Everything on the face is draped over it. */
export type Head = { x: number; y: number; z: number; chin: number };
export const HEADS = { egg: { x: 0.8, y: 1.06, z: 0.86, chin: 0.36 }, round: { x: 0.9, y: 0.94, z: 0.88, chin: 0.05 } };
const P = 2.3;
const between = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How much of its full width the head has at this height: less and less from the cheekbones down to the chin. */
const narrow = (y: number, head: Head) => 1 - head.chin * between(0, -1.05, y);
/** How far forward the face is at this spot. */
export const surface = (x: number, y: number, head: Head = HEADS.egg) => head.z * Math.max(0, 1 - Math.abs(x / (head.x * narrow(y, head))) ** P - Math.abs(y / head.y) ** P) ** (1 / P);

/** 0 to 1: how much stubble grows here. All along the jaw, but not round the mouth. */
export function stubble(x: number, y: number, z: number) {
  const jaw = between(-0.3, -0.42, y + Math.abs(x) * 0.35 - 0.2) * between(-0.35, -0.1, z);
  const mouth = between(1.15, 0.85, (x / 0.36) ** 2 + ((y + 0.55) / 0.22) ** 2);
  return jaw * (1 - mouth);
}

/** 0 to 1: where there would be hair, if there were. */
export const scalp = (y: number, z: number) => { const line = z > 0 ? 0.42 + z * 0.2 : 0.42 + z * 0.9; return between(line - 0.08, line + 0.08, y); };

/** The bare head, with a shadow on its jaw and one on its scalp, each as dark as it is told. */
export function skull(jaw: number, top = 0, head: Head = HEADS.egg) {
  const g = new THREE.SphereGeometry(1, 128, 96), p = g.attributes.position, colour = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], k = (Math.abs(x) ** P + Math.abs(y) ** P + Math.abs(z) ** P) ** (-1 / P);
    p.setXYZ(i, x * k * head.x * narrow(y * k * head.y, head), y * k * head.y, z * k * head.z);
    const hairs = 0.75 + 0.5 * Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1), s = hairs * Math.max(stubble(p.getX(i), p.getY(i), p.getZ(i)) * jaw, scalp(p.getY(i), p.getZ(i)) * top);
    colour.set([1 - s, 1 - s * 0.95, 1 - s * 0.85], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(colour, 3));
  g.computeVertexNormals();
  return g;
}

/** A strip laid over the face along a curve: brows, lips, lashes, moustache. `width` is half the width at 0 to 1 along it. */
export function ribbon(path: [number, number][], width: (t: number) => number, lift = 0.012, puff = 0, head: Head = HEADS.egg) {
  const long = 22, across = 5;
  const curve = new THREE.CatmullRomCurve3(path.map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const at: number[] = [], faces: number[] = [];
  for (let i = 0; i <= long; i++) {
    const t = i / long, c = curve.getPoint(t), d = curve.getTangent(t), w = width(t);
    for (let k = 0; k <= across; k++) {
      const s = (k / across) * 2 - 1, x = c.x - d.y * s * w, y = c.y + d.x * s * w;
      at.push(x, y, surface(x, y, head) + lift + puff * (1 - s * s) * Math.min(1, w * 30));
      if (i && k) { const a = i * (across + 1) + k; faces.push(a - across - 2, a - 1, a, a - across - 2, a, a - across - 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setIndex(faces);
  g.computeVertexNormals();
  return g;
}
