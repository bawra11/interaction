import * as THREE from "three";

/** The head, as maths: a slightly squared egg with a sharp chin. Everything on the face is draped over it. */
export const HEAD = { x: 0.8, y: 1.06, z: 0.86 };
const P = 2.3;
const between = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How much of its full width the head has at this height: less and less from the cheekbones down to the chin. */
const narrow = (y: number) => 1 - 0.36 * between(0, -1.05, y);
/** How far forward the face is at this spot. */
export const surface = (x: number, y: number) => HEAD.z * Math.max(0, 1 - Math.abs(x / (HEAD.x * narrow(y))) ** P - Math.abs(y / HEAD.y) ** P) ** (1 / P);

/** 0 to 1: how much stubble grows here. All along the jaw, but not round the mouth. */
export function stubble(x: number, y: number, z: number) {
  const jaw = between(-0.3, -0.42, y + Math.abs(x) * 0.35 - 0.2) * between(-0.35, -0.1, z);
  const mouth = between(1.15, 0.85, (x / 0.36) ** 2 + ((y + 0.55) / 0.22) ** 2);
  return jaw * (1 - mouth);
}

export function skull(shaved: boolean) {
  const g = new THREE.SphereGeometry(1, 64, 48), p = g.attributes.position, colour = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], k = (Math.abs(x) ** P + Math.abs(y) ** P + Math.abs(z) ** P) ** (-1 / P);
    p.setXYZ(i, x * k * HEAD.x * narrow(y * k * HEAD.y), y * k * HEAD.y, z * k * HEAD.z);
    const s = shaved ? 0 : stubble(p.getX(i), p.getY(i), p.getZ(i)) * 0.24;
    colour.set([1 - s, 1 - s * 0.95, 1 - s * 0.85], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(colour, 3));
  g.computeVertexNormals();
  return g;
}

/** A strip laid over the face along a curve: brows, lips, lashes, moustache. `width` is half the width at 0 to 1 along it. */
export function ribbon(path: [number, number][], width: (t: number) => number, lift = 0.012, puff = 0, long = 22, across = 5) {
  const curve = new THREE.CatmullRomCurve3(path.map(([x, y]) => new THREE.Vector3(x, y, 0)));
  const at: number[] = [], faces: number[] = [];
  for (let i = 0; i <= long; i++) {
    const t = i / long, c = curve.getPoint(t), d = curve.getTangent(t), w = width(t);
    for (let k = 0; k <= across; k++) {
      const s = (k / across) * 2 - 1, x = c.x - d.y * s * w, y = c.y + d.x * s * w;
      at.push(x, y, surface(x, y) + lift + puff * (1 - s * s) * Math.min(1, w * 30));
      if (i && k) { const a = i * (across + 1) + k; faces.push(a - across - 2, a - 1, a, a - across - 2, a, a - across - 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3));
  g.setIndex(faces);
  g.computeVertexNormals();
  return g;
}
