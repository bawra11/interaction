"use client";

import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { paint } from "../materials";
import { Bow } from "./Body";
import { HEADS, skull } from "./shape";
import type { Hairdo } from "./wardrobe";

/** All hair is combed for this head, and stretched to fit any other. */
const HEAD = HEADS.egg;
const SIDES = [1, -1] as const, UP = new THREE.Vector3(0, 1, 0);

/** One lump of hair, lying along a direction. */
const lump = (p: THREE.Vector3, along: THREE.Vector3, long: number, fat: number, flat = 0.86) => new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(UP, along.clone().normalize()), new THREE.Vector3(fat, long, fat * flat));
/** Points spread evenly over the part of a ball above `low`. */
function* dotted(count: number, low: number) {
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / count) * (1 - low), a = i * 2.39996, ring = Math.sqrt(Math.max(0, 1 - y * y));
    yield { i, n: new THREE.Vector3(Math.cos(a) * ring, y, Math.sin(a) * ring) };
  }
}
const onHead = (n: THREE.Vector3, lift: number) => new THREE.Vector3(n.x * HEAD.x, n.y * HEAD.y, n.z * HEAD.z).addScaledVector(n, lift);

/** Fat leaves of hair, swept across and forward, with two that always fall over the forehead. */
const curly = () => {
  const out: THREE.Matrix4[] = [], flow = new THREE.Vector3(0.75, -0.35, 0.7);
  for (const { i, n } of dotted(78, -0.36)) {
    if (n.z > 0.05 && n.y < 0.7) continue; // the face
    if (Math.abs(n.x) > 0.5 && n.z > -0.22 && n.y < (n.z > 0 ? 0.2 : 0.04)) continue; // the ears
    const top = Math.max(0, n.y), along = flow.clone().addScaledVector(n, -flow.dot(n)).normalize().addScaledVector(n, 0.35 + top * 0.3);
    out.push(lump(onHead(n, 0.05 + top * 0.08), along, 0.2 + top * 0.09 + ((i * 7) % 5) * 0.012, 0.145 + top * 0.04));
  }
  // Along the hairline, left to right.
  for (const [x, y, z, dx, dy, long, fat] of [
    [-0.66, 0.4, 0.3, -0.5, -1, 0.17, 0.12], [-0.55, 0.62, 0.4, -0.8, -0.6, 0.18, 0.13], [-0.36, 0.76, 0.52, -1, -0.4, 0.21, 0.14], [-0.1, 0.8, 0.6, -0.8, -0.5, 0.2, 0.14],
    [-0.5, 0.78, 0.36, -1, -0.1, 0.22, 0.16], [-0.2, 0.92, 0.46, -0.9, -0.2, 0.24, 0.17], [0.16, 0.92, 0.5, 0.6, -0.5, 0.25, 0.17], [0.46, 0.8, 0.38, 0.8, -0.4, 0.23, 0.16],
    [0.12, 0.72, 0.7, 0.1, -1, 0.2, 0.145], [0.38, 0.68, 0.6, 0.25, -1, 0.25, 0.155], [0.58, 0.62, 0.42, 0.5, -1, 0.21, 0.14], [0.69, 0.4, 0.3, 0.3, -1, 0.18, 0.12],
    [0.71, 0.6, 0.24, 0.4, -1, 0.2, 0.15], [-0.71, 0.6, 0.22, -0.4, -1, 0.2, 0.15], [0.7, 0.72, 0.1, 0.6, -0.6, 0.2, 0.16], [-0.7, 0.72, 0.08, -0.6, -0.6, 0.2, 0.16],
    // and the fringe, hanging over the forehead
    [-0.54, 0.54, 0.56, -0.5, -1, 0.19, 0.14], [-0.36, 0.62, 0.66, -0.45, -1, 0.21, 0.155], [-0.13, 0.64, 0.74, -0.2, -1, 0.22, 0.155], [0.12, 0.61, 0.76, 0.15, -1, 0.25, 0.16], [0.37, 0.6, 0.68, 0.3, -1, 0.24, 0.155], [0.57, 0.52, 0.53, 0.35, -1, 0.2, 0.14],
  ]) out.push(lump(new THREE.Vector3(x, y, z), new THREE.Vector3(dx, dy, 0.32), long, fat));
  return out;
};

/** What sticks out from under a helmet: the back, the temples and one that always gets away. */
const underHat = () => {
  const at = (x: number, y: number, z: number, lean: number, long: number, fat: number) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.15, 0, lean)), new THREE.Vector3(fat, long, fat * 0.8));
  return [...curly().filter((m) => m.elements[13] < 0.3), ...SIDES.flatMap((s) => [at(s * 0.74, 0.2, 0.12, s * 0.2, 0.24, 0.12), at(s * 0.7, 0.24, 0.34, s * 0.05, 0.2, 0.1), at(s * 0.72, 0.18, -0.16, s * 0.35, 0.26, 0.15)]), at(0.2, 0.3, 0.8, -0.5, 0.17, 0.09), at(0.05, 0.33, 0.83, 0.3, 0.13, 0.08)];
};

/** A first attempt at hair: a few wisps on top, all with their own plans. */
const baby = () => {
  const out: THREE.Matrix4[] = [];
  for (const { i, n } of dotted(26, 0.62)) out.push(lump(onHead(n, 0.02), new THREE.Vector3(n.x + Math.sin(i * 5) * 0.8, 0.9, n.z + 0.6 + Math.cos(i * 3) * 0.6), 0.1 + (i % 3) * 0.02, 0.045));
  for (let i = 0; i < 9; i++) { const a = i * 0.62; out.push(lump(new THREE.Vector3(0.06 + Math.sin(a) * 0.1, 1.0 + i * 0.016, 0.2 + Math.cos(a) * 0.1), new THREE.Vector3(Math.cos(a), 0.25, -Math.sin(a)), 0.06, 0.04)); }
  return out;
};

/** Three months of refusing a barber. */
const afro = () => {
  const out: THREE.Matrix4[] = [], middle = new THREE.Vector3(0, 0.42, -0.2);
  for (const { i, n } of dotted(250, -0.72)) {
    const wild = 0.94 + ((i * 29) % 17) / 100, p = new THREE.Vector3(n.x * 1.5, n.y * 1.18, n.z * 1.08).multiplyScalar(wild).add(middle);
    if (p.z > 0.12 && p.y < 0.6 + Math.max(0, p.z - 0.5) * 0.2 && Math.abs(p.x) < 0.84) continue; // the face
    if (p.z > 0.35 && p.y < -0.1) continue;
    out.push(lump(p, n.clone().add(new THREE.Vector3(Math.sin(i * 3) * 0.35, 0.1, Math.cos(i * 5) * 0.35)), 0.27 + ((i * 7) % 5) * 0.025, 0.17 + ((i * 11) % 4) * 0.015));
  }
  return out;
};

/** Short, straight and combed to one side, as if for a passport. */
const straight = () => {
  const out: THREE.Matrix4[] = [];
  for (const { i, n } of dotted(230, -0.4)) {
    if (n.z > 0.05 && n.y < 0.7) continue; // the face
    if (Math.abs(n.x) > 0.45 && n.z > -0.3 && n.y < 0.22) continue; // the ears
    const side = n.x < -0.3 ? -1 : 1, low = n.y < 0.1, flow = low ? new THREE.Vector3(0, -1, 0) : new THREE.Vector3(side * 0.9, -0.25, n.z > 0 ? 0.35 : -0.5);
    out.push(lump(onHead(n, (low ? 0.07 : 0.13) + Math.max(0, n.y) * 0.04), flow.addScaledVector(n, -flow.dot(n)).normalize().addScaledVector(n, 0.1), 0.23 + (i % 3) * 0.02, 0.11, 0.6));
  }
  // The front, brushed up from the parting.
  for (let row = 0; row < 3; row++) for (let i = 0; i < 15; i++) {
    const x = -0.6 + i * 0.086, y = 0.58 + row * 0.14 - x * x * 0.5;
    out.push(lump(new THREE.Vector3(x, y, 0.76 - row * 0.12 - x * x * 0.66), new THREE.Vector3(x < -0.3 ? -0.8 : 0.9, 0.3 - (i % 2) * 0.12, 0.05), 0.2, 0.1, 0.8));
  }
  return out;
};

/** Shaved on one side, and everything there is swept over to the other. */
const swept = () => {
  const out: THREE.Matrix4[] = [];
  for (const { i, n } of dotted(240, -0.2)) {
    if (n.z > 0.05 && n.y < 0.7) continue; // the face
    if (n.x < -0.42 || (n.x < 0.3 && n.y < 0.3) || (n.y < 0.16 && n.z > -0.3)) continue; // the shaved side, the back, the ear
    const low = n.x > 0.6 && n.y < 0.5, flow = low ? new THREE.Vector3(0.15, -1, 0.1) : new THREE.Vector3(1, -0.1, n.z > 0 ? 0.3 : -0.2);
    out.push(lump(onHead(n, 0.12 + Math.max(0, n.y) * 0.08), flow.addScaledVector(n, -flow.dot(n)).normalize().addScaledVector(n, 0.12), 0.26 + (i % 3) * 0.02, 0.11, 0.65));
  }
  // The front falls across the forehead, further and further down.
  for (let row = 0; row < 3; row++) for (let i = 0; i < 14; i++) {
    const x = -0.42 + i * 0.085, y = 0.78 + row * 0.12 - Math.max(0, x) ** 2 * 0.75;
    out.push(lump(new THREE.Vector3(x, y, 0.7 - row * 0.13 - x * x * 0.55), new THREE.Vector3(1, 0.2 - Math.max(0, x) * 1.3, 0.1), 0.24, 0.11, 0.8));
  }
  return out;
};

/** A plait: lumps that cross over, thinner and thinner, coming forward over the shoulder. */
const plait = () => Array.from({ length: 9 }, (_, i) => {
  const t = i / 8;
  return lump(new THREE.Vector3(0.74 + Math.sin(t * 2.2) * 0.18 + (i % 2 ? 0.03 : -0.03), -0.22 - t * 1.5, -0.2 + t * 0.62), new THREE.Vector3(i % 2 ? 0.6 : -0.6, -1, 0.2), 0.16, 0.16 - t * 0.055, 0.95);
});

/** Hair cut straight across the forehead. */
const fringe = () => Array.from({ length: 15 }, (_, i) => {
  const x = -0.63 + i * 0.09;
  return lump(new THREE.Vector3(x, 0.55 - x * x * 0.1, 0.78 - x * x * 0.72), new THREE.Vector3(x * 0.15, -1, 0.1), 0.23, 0.085, 0.7);
});

/** A short fringe, brushed over to one side by hand. */
const wisps = () => Array.from({ length: 12 }, (_, i) => {
  const x = -0.5 + i * 0.09;
  return lump(new THREE.Vector3(x, 0.62 - Math.max(0, x) * 0.16, 0.76 - x * x * 0.72), new THREE.Vector3(0.75, -0.8 + (i % 3) * 0.2, 0.15), 0.19, 0.085, 0.75);
});

/** The edge of a pudding basin, all the way round. */
const basin = () => Array.from({ length: 44 }, (_, i) => {
  const a = (i / 44) * Math.PI * 2, x = Math.sin(a), z = Math.cos(a), low = 0.44 - Math.max(0, -z) * 0.3 - Math.abs(x) * 0.1;
  return lump(new THREE.Vector3(x * 0.88, low, z * 0.92), new THREE.Vector3(x * 0.1, -1, z * 0.1), 0.2 + (i % 3) * 0.015, 0.1, 0.85);
});

const bake = (list: THREE.Matrix4[], fine: boolean) => mergeGeometries(list.map((m) => new THREE.SphereGeometry(1, fine ? 12 : 9, fine ? 9 : 7).applyMatrix4(m)))!;
const COMBS = { wisps, curly, underHat, baby, afro, straight, swept, plait, fringe, basin };
const combed: Partial<Record<keyof typeof COMBS, THREE.BufferGeometry>> = {};
const comb = (name: keyof typeof COMBS) => (combed[name] ??= bake(COMBS[name](), name !== "afro"));

const Cap = ({ material, big }: { material: THREE.Material; big: number }) => <mesh material={material} rotation-x={-0.36} scale={[HEAD.x * big, HEAD.y * (big - 0.02), HEAD.z * (big + 0.02)]} castShadow><sphereGeometry args={[1, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.45]} /></mesh>;
const Sideburns = ({ material }: { material: THREE.Material }) => SIDES.map((s) => <mesh key={s} material={material} position={[s * 0.755, 0.1, 0.15]} rotation-z={s * 0.02} scale={[0.05, 0.3, 0.1]}><sphereGeometry args={[1, 10, 8]} /></mesh>);

/** Hair combed close, as a skin over the skull that sinks into it at the hairline. `line` is how high that is. */
function close(line: (x: number, z: number) => number, thick: (x: number, y: number, z: number) => number) {
  const g = skull(0).deleteAttribute("color"), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], t = Math.min(1, Math.max(0, (y - line(x, z) + 0.1) / 0.2)), k = 0.92 + (thick(x, y, z) - 0.92) * t * t * (3 - 2 * t);
    p.setXYZ(i, x * k, y * k, z * k);
  }
  g.computeVertexNormals();
  return g;
}
const SHELLS = {
  /** From a parting in the middle: high on the forehead, over the top of the ears, down to the neck. */
  flat: () => close((x, z) => (z > 0 ? 0.62 - x * x * 0.75 : 0.62 - x * x * 0.75 + z * 1.5), (x, _, z) => 1.11 - 0.07 * Math.exp(-((x / 0.045) ** 2)) * (z > -0.3 ? 1 : 0)),
  /** A pudding basin, and whoever was holding the scissors. */
  bowl: () => close((_, z) => (z > 0 ? 0.36 : 0.36 + z * 0.45), (_, y) => 1.2 - Math.max(0, y - 0.4) * 0.09),
  /** Nothing on the right, or at the back. */
  top: () => close((x, z) => 0.55 - x * 0.35 + Math.max(0, -z) * 0.15, () => 1.1),
};
const shells: Partial<Record<keyof typeof SHELLS, THREE.BufferGeometry>> = {};
const Shell = ({ kind, material }: { kind: keyof typeof SHELLS; material: THREE.Material }) => <mesh geometry={(shells[kind] ??= SHELLS[kind]())} material={material} castShadow />;
/** A lump of hair on its own: where, and how big. */
const Lump = ({ material, at, size, lean = 0 }: { material: THREE.Material; at: [number, number, number]; size: [number, number, number]; lean?: number }) => <mesh material={material} position={at} rotation-z={lean} scale={size} castShadow><sphereGeometry args={[1, 22, 16]} /></mesh>;
const RIBBON = "#e0284f";
const Band = ({ at, r, turn = [Math.PI / 2, 0, 0] }: { at: [number, number, number]; r: number; turn?: [number, number, number] }) => <mesh material={paint(RIBBON)} position={at} rotation={turn}><torusGeometry args={[r, 0.05, 8, 20]} /></mesh>;
const Plaits = ({ material }: { material: THREE.Material }) => SIDES.map((s) => (
  <group key={s} scale-x={s}>
    <mesh geometry={comb("plait")} material={material} castShadow />
    <Band at={[0.89, -1.66, 0.38]} r={0.08} /><Bow at={[0.9, -1.64, 0.48]} size={1.2} material={paint(RIBBON)} />
    <Lump material={material} at={[0.9, -1.84, 0.42]} size={[0.1, 0.15, 0.1]} />
  </group>
));

/** Every other way to wear it. */
function Style({ style, material: m }: { style: Hairdo; material: THREE.Material }) {
  if (style === "fountain") return (
    <>
      <Shell kind="flat" material={m} /><mesh geometry={comb("baby")} material={m} />
      <Band at={[0, 1.1, 0.02]} r={0.1} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = i * 0.9, out = i ? 0.2 : 0; return <Lump key={i} material={m} at={[Math.cos(a) * out, i ? 1.28 : 1.34, Math.sin(a) * out]} size={[0.075, 0.2, 0.075]} lean={-Math.cos(a) * out * 3.4} />; })}
    </>
  );
  if (style === "pigtails") return (
    <>
      <Shell kind="flat" material={m} /><mesh geometry={comb("fringe")} material={m} />
      {SIDES.map((s) => (
        <group key={s} scale-x={s}>
          <Bow at={[0.95, 0.46, 0.05]} size={1.7} material={paint(RIBBON)} />
          <Lump material={m} at={[1.12, 0.3, -0.06]} size={[0.24, 0.24, 0.24]} /><Lump material={m} at={[1.26, 0.02, -0.04]} size={[0.22, 0.3, 0.22]} lean={0.25} /><Lump material={m} at={[1.31, -0.28, 0]} size={[0.13, 0.22, 0.13]} />
        </group>
      ))}
    </>
  );
  if (style === "plaits") return <><Shell kind="flat" material={m} /><Plaits material={m} /></>;
  if (style === "ponytail") return (
    <>
      <Shell kind="flat" material={m} /><Band at={[0.2, 1.06, -0.42]} r={0.17} turn={[1.1, 0.3, 0]} />
      <Lump material={m} at={[0.34, 1.2, -0.56]} size={[0.28, 0.27, 0.28]} /><Lump material={m} at={[0.8, 0.96, -0.66]} size={[0.36, 0.27, 0.25]} lean={-0.7} /><Lump material={m} at={[1.08, 0.46, -0.66]} size={[0.24, 0.46, 0.23]} lean={0.12} /><Lump material={m} at={[1.08, 0, -0.6]} size={[0.13, 0.36, 0.14]} lean={-0.1} />
    </>
  );
  if (style === "bob") return (
    <>
      <Shell kind="flat" material={m} /><mesh geometry={comb("fringe")} material={m} castShadow />
      <Lump material={m} at={[0, -0.12, -0.36]} size={[0.92, 0.74, 0.58]} />
      {SIDES.map((s) => <Lump key={s} material={m} at={[s * 0.82, -0.12, 0.04]} size={[0.2, 0.66, 0.4]} lean={s * 0.06} />)}
    </>
  );
  if (style === "buns") return <><Shell kind="flat" material={m} />{SIDES.map((s) => <group key={s} scale-x={s}><Lump material={m} at={[0.62, 1.1, -0.1]} size={[0.34, 0.34, 0.34]} /><Band at={[0.5, 0.92, -0.08]} r={0.22} turn={[Math.PI / 2 + 0.1, 0.6, 0]} /></group>)}</>;
  if (style === "bowl") return (
    <>
      <Shell kind="bowl" material={m} /><mesh geometry={comb("basin")} material={m} castShadow />
      <Lump material={m} at={[0, 0.1, -0.42]} size={[0.8, 0.5, 0.5]} />
    </>
  );
  return <><Shell kind="top" material={m} /><mesh geometry={comb("swept")} material={m} castShadow /></>;
}

export function Hair({ style, material, hat }: { style: Hairdo; material: THREE.Material; hat?: boolean }) {
  if (style === "shaved") return null;
  if (hat) return <><mesh geometry={comb("underHat")} material={material} castShadow />{style === "plaits" && <Plaits material={material} />}{style === "bun" && <Lump material={material} at={[0.5, -0.5, -0.7]} size={[0.34, 0.34, 0.34]} />}</>;
  if (style === "baby") return <mesh geometry={comb("baby")} material={material} />;
  if (style === "afro") return (
    <>
      <mesh material={material} position={[0, 0.5, -0.36]} scale={[1.36, 1.02, 0.96]} castShadow><sphereGeometry args={[1, 32, 20]} /></mesh>
      <Cap material={material} big={1.15} />
      <mesh geometry={comb("afro")} material={material} castShadow />
    </>
  );
  if (style === "boycut") return <><Cap material={material} big={1.14} /><mesh geometry={comb("straight")} material={material} castShadow /><mesh geometry={comb("wisps")} material={material} castShadow /></>;
  if (style === "curly") return <><Cap material={material} big={1.15} /><mesh geometry={comb("curly")} material={material} castShadow /><Sideburns material={material} /></>;
  if (style === "straight") return <><Cap material={material} big={1.14} /><mesh geometry={comb("straight")} material={material} castShadow /><Sideburns material={material} /></>;
  if (style !== "bun" && style !== "long") return <Style style={style} material={material} />;
  return (
    <>
      <Shell kind="flat" material={material} />
      {style === "bun" && <mesh material={material} position={[0, 1.2, -0.3]} castShadow><sphereGeometry args={[0.38, 20, 16]} /></mesh>}
      {style === "long" && (
        <>
          <mesh material={material} position={[0, -0.4, -0.42]} scale={[0.9, 1.3, 0.55]} castShadow><sphereGeometry args={[1, 24, 18]} /></mesh>
          {SIDES.map((s) => <mesh key={s} material={material} position={[s * 0.76, -0.35, 0.02]} rotation-z={s * 0.06} castShadow><capsuleGeometry args={[0.18, 1.1, 6, 12]} /></mesh>)}
        </>
      )}
    </>
  );
}
