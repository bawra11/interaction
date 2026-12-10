"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useRemix } from "@/features/remix";
import { paint } from "./materials";

/** Limb angles in radians: [forward, outward]. */
export type HeroPose = { armL?: [number, number]; armR?: [number, number]; legs?: number; lean?: number; nod?: number };

export const POSES = {
  stand: {},
  sit: { legs: 1.5, armL: [0.5, 0.25], armR: [0.5, 0.25], nod: 0.15 },
  raise: { armL: [1.9, 0.5], armR: [0.2, 0.2], nod: -0.12 },
  point: { armR: [1.45, 0.35] },
  hold: { armL: [1.35, -0.25], armR: [1.35, -0.25] },
  shrug: { armL: [0.7, 0.9], armR: [0.7, 0.9], nod: 0.1 },
  ride: { legs: 1.15, armL: [1.15, 0.12], armR: [1.15, 0.12], lean: 0.18 },
  drive: { legs: 1.5, armL: [1.2, -0.05], armR: [1.2, -0.05], nod: 0.05 },
  moto: { legs: 1.1, armL: [1.2, 0.3], armR: [1.2, 0.3], lean: 0.28, nod: -0.2 },
  hips: { armL: [-0.15, 0.75], armR: [-0.15, 0.75] },
} satisfies Record<string, HeroPose>;

/** The toy who lives the story. Visitors choose who it is; `age` runs from 0 (toddler) to 1 (now). Tap it and it waves. */
export function Hero({ at, turn = 0, age, pose = "stand", scale = 1, hat }: { at: [number, number, number]; turn?: number; age: number; pose?: keyof typeof POSES; scale?: number; hat?: boolean }) {
  const { hero } = useRemix();
  const root = useRef<THREE.Group>(null!);
  const head = useRef<THREE.Group>(null!);
  const armR = useRef<THREE.Group>(null!);
  const hop = useRef({ asked: false, at: -9 });
  const p: HeroPose = POSES[pose];

  const m = useMemo(() => ({
    skin: new THREE.MeshStandardMaterial({ color: hero.skin, roughness: 0.7 }),
    hair: new THREE.MeshStandardMaterial({ color: hero.hairColour, roughness: 0.85 }),
    shirt: new THREE.MeshStandardMaterial({ color: hero.shirt, roughness: 0.75 }),
  }), [hero.skin, hero.hairColour, hero.shirt]);
  const trousers = paint("#2b3350"), shoe = paint("#f4f4f4"), black = paint("#15161c", 0.3);

  // A toddler is mostly head. Legs and body do the growing.
  const leg = 0.5 + 0.75 * age, body = 0.75 + 0.4 * age, r = 0.66 - 0.08 * age;
  const hipY = p.legs && p.legs > 1 ? 0.24 : leg + 0.14;
  const shoulderY = hipY + body + 0.06;
  const headY = shoulderY + r * 0.92;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (hop.current.asked) hop.current = { asked: false, at: t };
    const since = t - hop.current.at;
    const jumping = since < 1.4;
    root.current.position.y = at[1] + (since < 0.5 ? Math.sin((since / 0.5) * Math.PI) * 0.7 : 0);
    head.current.rotation.set((p.nod ?? 0) + Math.sin(t * 1.3) * 0.03, Math.sin(t * 0.7) * 0.16, 0);
    const [fwd, out] = p.armR ?? [0.1, 0.14];
    armR.current.rotation.set(jumping ? -2.7 : -fwd, 0, jumping ? 0.35 + Math.sin(since * 16) * 0.35 : out);
  });
  const tap = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); hop.current.asked = true; };

  const [lFwd, lOut] = p.armL ?? [0.1, 0.14];
  return (
    <group ref={root} position={at} rotation-y={turn} scale={scale} onClick={tap}>
      {[1, -1].map((s) => (
        <group key={s} position={[0.2 * s, hipY, 0]} rotation-x={-(p.legs ?? 0)} rotation-z={p.legs ? s * 0.16 : 0}>
          <mesh material={trousers} position-y={-leg / 2} castShadow><capsuleGeometry args={[0.17, leg - 0.12, 6, 14]} /></mesh>
          <mesh material={shoe} position={[0, -leg, 0.1]} scale={[1, 0.65, 1.5]} castShadow><sphereGeometry args={[0.19, 18, 14]} /></mesh>
        </group>
      ))}
      <group rotation-x={p.lean ?? 0}>
        <mesh material={m.shirt} position-y={hipY + body / 2} castShadow><cylinderGeometry args={[0.31, 0.43, body + 0.16, 22]} /></mesh>
        <mesh material={m.shirt} position-y={shoulderY - 0.02} scale-y={0.6} castShadow><sphereGeometry args={[0.31, 20, 12]} /></mesh>
        <Arm refGroup={armR} side={-1} y={shoulderY - 0.1} length={0.62 + 0.32 * age} shirt={m.shirt} skin={m.skin} />
        <group position={[0.36, shoulderY - 0.1, 0]} rotation={[-lFwd, 0, lOut]}><ArmParts length={0.62 + 0.32 * age} shirt={m.shirt} skin={m.skin} /></group>

        <group ref={head} position-y={headY}>
          <mesh material={m.skin} castShadow><sphereGeometry args={[r, 32, 24]} /></mesh>
          {[1, -1].map((s) => (
            <group key={s}>
              <mesh material={m.skin} position={[s * r, -0.02, 0]}><sphereGeometry args={[0.13, 14, 10]} /></mesh>
              <mesh material={black} position={[s * 0.22, 0.03, r * 0.93]} scale={[1, 1.25, 0.6]}><sphereGeometry args={[0.07, 12, 12]} /></mesh>
              {hero.glasses && <mesh material={black} position={[s * 0.23, 0.03, r * 0.99]}><torusGeometry args={[0.19, 0.032, 8, 26]} /></mesh>}
              {hero.hair !== "none" && !hat && <mesh material={m.hair} position={[s * 0.22, 0.24, r * 0.93]} rotation-z={-s * 0.12}><boxGeometry args={[0.2, 0.045, 0.05]} /></mesh>}
            </group>
          ))}
          {hero.glasses && <mesh material={black} position={[0, 0.06, r]}><boxGeometry args={[0.1, 0.04, 0.04]} /></mesh>}
          <mesh material={m.skin} position={[0, -0.08, r]}><sphereGeometry args={[0.08, 12, 10]} /></mesh>
          <mesh material={black} position={[0, -0.16, r * 0.93]} rotation={[0.2, 0, Math.PI]}><torusGeometry args={[0.13, 0.026, 6, 14, Math.PI]} /></mesh>
          {hero.beard && age > 0.45 && (
            <>
              <mesh material={m.hair} castShadow><sphereGeometry args={[r * 1.05, 32, 12, 0, Math.PI * 2, Math.PI * 0.67, Math.PI * 0.33]} /></mesh>
              <mesh material={m.hair} position={[0, -0.16, r * 0.97]} rotation-z={Math.PI / 2}><capsuleGeometry args={[0.05, 0.28, 4, 8]} /></mesh>
            </>
          )}
          {hat ? (
            <>
              <mesh material={paint("#f9c80e")} position-y={r * 0.36} castShadow><sphereGeometry args={[r * 1.08, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
              <mesh material={paint("#f9c80e")} position={[0, r * 0.38, 0.07]}><cylinderGeometry args={[r * 1.2, r * 1.2, 0.07, 28]} /></mesh>
            </>
          ) : <Hair style={hero.hair} r={r} material={m.hair} />}
        </group>
      </group>
    </group>
  );
}

function ArmParts({ length, shirt, skin }: { length: number; shirt: THREE.Material; skin: THREE.Material }) {
  return (
    <>
      <mesh material={shirt} position-y={-length * 0.26} castShadow><capsuleGeometry args={[0.135, length * 0.4, 6, 12]} /></mesh>
      <mesh material={skin} position-y={-length * 0.62} castShadow><capsuleGeometry args={[0.1, length * 0.5, 6, 12]} /></mesh>
      <mesh material={skin} position-y={-length} castShadow><sphereGeometry args={[0.15, 16, 12]} /></mesh>
    </>
  );
}

function Arm({ refGroup, side, y, ...parts }: { refGroup: React.RefObject<THREE.Group>; side: number; y: number; length: number; shirt: THREE.Material; skin: THREE.Material }) {
  return <group ref={refGroup} position={[0.36 * side, y, 0]} scale-x={side}><ArmParts {...parts} /></group>;
}

function Hair({ style, r, material }: { style: string; r: number; material: THREE.Material }) {
  const curls = useMemo(() => {
    const out: [number, number, number, number][] = [];
    for (let i = 0; i < 46; i++) {
      const y = 1 - (i / 46) * 1.15, a = i * 2.39996, ring = Math.sqrt(Math.max(0, 1 - y * y));
      const x = Math.cos(a) * ring, z = Math.sin(a) * ring;
      if (z > 0.42 && y < 0.62) continue; // keep the face clear
      out.push([x * r, y * r, z * r, 0.19 + ((i * 7) % 5) * 0.012]);
    }
    return out;
  }, [r]);
  if (style === "none") return null;
  if (style === "curly") return curls.map(([x, y, z, size], i) => <mesh key={i} material={material} position={[x, y, z]} castShadow><sphereGeometry args={[size, 12, 10]} /></mesh>);
  return (
    <>
      <mesh material={material} rotation-x={-0.42} castShadow><sphereGeometry args={[r * 1.09, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.46]} /></mesh>
      {style === "bun" && <mesh material={material} position={[0, r * 1.12, -r * 0.32]} castShadow><sphereGeometry args={[r * 0.42, 20, 16]} /></mesh>}
      {style === "long" && (
        <>
          <mesh material={material} position={[0, -r * 0.45, -r * 0.5]} scale={[1.12, 1.25, 0.62]} castShadow><sphereGeometry args={[r, 24, 18]} /></mesh>
          {[1, -1].map((s) => <mesh key={s} material={material} position={[s * r * 0.92, -r * 0.4, 0.02]} rotation-z={s * 0.08} castShadow><capsuleGeometry args={[r * 0.2, r * 1.1, 6, 12]} /></mesh>)}
        </>
      )}
    </>
  );
}
