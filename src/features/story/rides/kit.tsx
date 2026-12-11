import { useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export type V3 = [number, number, number];

const std = (color: string, roughness: number, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
export const coat = (color: string, roughness = 0.28) => std(color, roughness, 0.3);
export const RUBBER = std("#17171b", 0.85), DARK = std("#1d1e25", 0.6), GREY = std("#565a66", 0.5, 0.2), CHROME = std("#d9dde6", 0.2, 0.35), STEEL = std("#a4a9b5", 0.4, 0.3), LEATHER = std("#8a3a22", 0.7), CREAM = std("#f3efe4", 0.5), GOLD = std("#c9973a", 0.35, 0.35);
export const GLASS = new THREE.MeshStandardMaterial({ color: "#9fc2e8", roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.5 });
export const DARK_GLASS = std("#274472", 0.2);
const bright = (color: string) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
export const LAMP = bright("#fff6d8"), TAIL = bright("#ff2238"), AMBER = bright("#ff9d1e");

/** A smooth body, like a soap carving: cross-sections along its length, each [x, half width, bottom, top]. `square` is how boxy they are. */
export function loft(sections: number[][], square = 3, sides = 36, rings = 56) {
  const along = new THREE.CatmullRomCurve3(sections.map(([x, w, b]) => new THREE.Vector3(x, w, b)), false, "centripetal"), tops = new THREE.CatmullRomCurve3(sections.map(([x, , , t]) => new THREE.Vector3(x, t, 0)), false, "centripetal");
  const p: number[] = [], index: number[] = [], bend = (n: number) => Math.sign(n) * Math.abs(n) ** (2 / square);
  for (let i = 0; i <= rings; i++) {
    const { x, y: w, z: bottom } = along.getPoint(i / rings), top = tops.getPoint(i / rings).y;
    for (let j = 0; j < sides; j++) {
      const a = (j / sides) * Math.PI * 2;
      p.push(x, (top + bottom) / 2 + bend(Math.sin(a)) * ((top - bottom) / 2), bend(Math.cos(a)) * w);
    }
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) {
    const k = (j + 1) % sides, a = i * sides + j, b = a + sides, c = (i + 1) * sides + k, d = i * sides + k;
    index.push(a, b, d, b, c, d);
  }
  for (const end of [0, rings]) {
    const centre = p.length / 3, ring = Array.from({ length: sides }, (_, j) => end * sides + j), y = ring.reduce((sum, r) => sum + p[r * 3 + 1], 0) / sides;
    p.push(p[ring[0] * 3], y, 0);
    ring.forEach((r, j) => { const next = ring[(j + 1) % sides]; index.push(centre, ...(end ? [next, r] : [r, next])); });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

type Piece = { at?: V3; turn?: V3; m: THREE.Material | THREE.Material[] };

export function Box({ size: [x, y, z], r = 0.05, at, turn, m }: Piece & { size: V3; r?: number }) {
  const geo = useMemo(() => (r ? new RoundedBoxGeometry(x, y, z, 2, Math.min(r, x / 2.01, y / 2.01, z / 2.01)) : new THREE.BoxGeometry(x, y, z)), [x, y, z, r]);
  return <mesh geometry={geo} material={m} position={at} rotation={turn} />;
}
export const Ball = ({ r, squash, at, turn, m }: Piece & { r: number; squash?: V3 }) => <mesh material={m} position={at} rotation={turn} scale={squash}><sphereGeometry args={[r, 22, 16]} /></mesh>;
/** A rod from one point to another. */
export function Rod({ a, b, r = 0.04, m }: { a: V3; b: V3; r?: number; m: THREE.Material }) {
  const { at, turn, length } = useMemo(() => {
    const from = new THREE.Vector3(...a), way = new THREE.Vector3(...b).sub(from), length = way.length();
    return { at: from.addScaledVector(way, 0.5), turn: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.clone().normalize()), length };
  }, [...a, ...b]);
  return <mesh material={m} position={at} quaternion={turn}><cylinderGeometry args={[r, r, length, 12]} /></mesh>;
}
/** A bent pipe through some points. */
export function Pipe({ through, r = 0.05, m }: { through: V3[]; r?: number; m: THREE.Material }) {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(through.map((p) => new THREE.Vector3(...p))), 36, r, 10), [through, r]);
  return <mesh geometry={geo} material={m} />;
}
/** A disc facing sideways. */
export const Disc = ({ r, w, at, m, facing = "z" }: Piece & { r: number; w: number; facing?: "x" | "z" }) => <mesh material={m} position={at} rotation={facing === "z" ? [Math.PI / 2, 0, 0] : [0, 0, Math.PI / 2]}><cylinderGeometry args={[r, r, w, 28]} /></mesh>;
export const Hoop = ({ r, tube, at, m, turn, arc = Math.PI * 2 }: Piece & { r: number; tube: number; arc?: number }) => <mesh material={m} position={at} rotation={turn}><torusGeometry args={[r, tube, 10, 30, arc]} /></mesh>;

/** Rolls, because it is called "wheel". `spokes` counts the arms of the rim; `knobs` is for mud; `open` is for wheels you can see through; `wall` is how much of it is tyre. */
export function Wheel({ x, z = 0, r, w = 0.32, rim = CHROME, spokes = 5, thick = 0.09, knobs, open, wall: part = 0.34 }: { x: number; z?: number; r: number; w?: number; rim?: THREE.Material; spokes?: number; thick?: number; knobs?: boolean; open?: boolean; wall?: number }) {
  const tyre = useMemo(() => {
    const wall = r * part, parts: THREE.BufferGeometry[] = [new THREE.TorusGeometry(r - wall / 2, wall / 2, 12, 36).scale(1, 1, w / wall).toNonIndexed()];
    if (knobs) for (let i = 0; i < 44; i++) parts.push(new THREE.BoxGeometry(0.07, r * (open ? 0.1 : 0.05), w * 0.3).translate(0, r, (i % 2 ? 1 : -1) * w * 0.17).rotateZ((i / 44) * Math.PI * 2).toNonIndexed());
    return mergeGeometries(parts);
  }, [r, w, knobs, open, part]);
  const arms = useMemo(() => mergeGeometries(Array.from({ length: spokes }, (_, i) => new THREE.BoxGeometry(r * (1.06 - part), r * thick, open ? 0.02 : w * 0.9).translate(r * (0.53 - part / 2), 0, 0).rotateZ((i / spokes) * Math.PI * 2))), [r, w, spokes, thick, open, part]);
  return (
    <group name="wheel" position={[x, r, z]}>
      <mesh geometry={tyre} material={RUBBER} />
      {!open && <Disc r={r * (1.02 - part)} w={w * 0.5} m={DARK} />}
      <mesh geometry={arms} material={rim} />
      <Hoop r={r * (1.03 - part)} tube={r * part * 0.16} m={rim} at={[0, 0, w * 0.46]} /><Hoop r={r * (1.03 - part)} tube={r * part * 0.16} m={rim} at={[0, 0, -w * 0.46]} />
      <Disc r={r * 0.15} w={w * 1.02} m={rim} />
    </group>
  );
}
