"use client";

import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { HEADS } from "./shape";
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

const bake = (list: THREE.Matrix4[], fine: boolean) => mergeGeometries(list.map((m) => new THREE.SphereGeometry(1, fine ? 12 : 9, fine ? 9 : 7).applyMatrix4(m)))!;
const COMBS = { curly, underHat, baby, afro, straight };
const combed: Partial<Record<keyof typeof COMBS, THREE.BufferGeometry>> = {};
const comb = (name: keyof typeof COMBS) => (combed[name] ??= bake(COMBS[name](), name !== "afro"));

const Cap = ({ material, big }: { material: THREE.Material; big: number }) => <mesh material={material} rotation-x={-0.36} scale={[HEAD.x * big, HEAD.y * (big - 0.02), HEAD.z * (big + 0.02)]} castShadow><sphereGeometry args={[1, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.45]} /></mesh>;
const Sideburns = ({ material }: { material: THREE.Material }) => SIDES.map((s) => <mesh key={s} material={material} position={[s * 0.755, 0.1, 0.15]} rotation-z={s * 0.02} scale={[0.05, 0.3, 0.1]}><sphereGeometry args={[1, 10, 8]} /></mesh>);

export function Hair({ style, material, hat }: { style: Hairdo; material: THREE.Material; hat?: boolean }) {
  if (style === "none" || style === "shaved") return null;
  if (hat) return <mesh geometry={comb("underHat")} material={material} castShadow />;
  if (style === "baby") return <mesh geometry={comb("baby")} material={material} />;
  if (style === "afro") return (
    <>
      <mesh material={material} position={[0, 0.5, -0.36]} scale={[1.36, 1.02, 0.96]} castShadow><sphereGeometry args={[1, 32, 20]} /></mesh>
      <Cap material={material} big={1.15} />
      <mesh geometry={comb("afro")} material={material} castShadow />
    </>
  );
  if (style === "curly") return <><Cap material={material} big={1.15} /><mesh geometry={comb("curly")} material={material} castShadow /><Sideburns material={material} /></>;
  if (style === "straight") return <><Cap material={material} big={1.14} /><mesh geometry={comb("straight")} material={material} castShadow /><Sideburns material={material} /></>;
  return (
    <>
      <mesh material={material} rotation-x={-0.42} scale={[HEAD.x * 1.14, HEAD.y * 1.1, HEAD.z * 1.14]} castShadow><sphereGeometry args={[1, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.46]} /></mesh>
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
