"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { Camera } from "@/features/remix";
import { coat, Ball, Box, CHROME, CREAM, DARK, Disc, GOLD, GREY, Hoop, Pipe, Rod, RUBBER, STEEL, type V3 } from "../rides/kit";
import { Strap, Superzoom, Tripod } from "./Superzoom";

type P = { flash: React.RefObject<THREE.MeshBasicMaterial | null>; colour: string };
const GLASS = new THREE.MeshStandardMaterial({ color: "#1d2c55", roughness: 0.04, metalness: 0.4 });
const SHINE = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.6, depthWrite: false });
const PHOTO = new THREE.MeshStandardMaterial({ color: "#8fb7d8", roughness: 0.4 });

/** A lens looking forward: rings, glass and a highlight. */
const Lens = ({ at, r, long }: { at: V3; r: number; long: number }) => (
  <group position={at}>
    <Disc r={r} w={long} at={[0, 0, long / 2]} m={DARK} /><Hoop r={r * 0.98} tube={r * 0.06} at={[0, 0, long * 0.3]} m={CHROME} /><Hoop r={r * 0.96} tube={r * 0.07} at={[0, 0, long]} m={STEEL} />
    <Disc r={r * 1.02} w={long * 0.24} at={[0, 0, long * 0.66]} m={RUBBER} /><Ball r={r * 0.8} squash={[1, 1, 0.22]} at={[0, 0, long]} m={GLASS} />
    <mesh material={SHINE} position={[-r * 0.28, r * 0.32, long + r * 0.2]} rotation-z={0.6} scale={[1.6, 0.7, 1]}><circleGeometry args={[r * 0.16, 20]} /></mesh>
  </group>
);
/** Whatever this camera has for a flash. It goes off with the button. */
const Flash = ({ at, size, flash }: { at: V3; size: [number, number]; flash: P["flash"] }) => <mesh position={at}><planeGeometry args={size} /><meshBasicMaterial ref={flash} color="#c9ccd4" /></mesh>;
const useSkin = (colour: string) => useMemo(() => coat(colour, 0.45), [colour]);

/** Two lenses, one above the other: one to look through and one to be sure. */
function Twin({ flash, colour }: P) {
  const skin = useSkin(colour);
  return (
    <group>
      <Box size={[2.7, 4.1, 2.2]} r={0.2} at={[0, 0.5, 0]} m={skin} /><Box size={[2.1, 3.7, 0.4]} r={0.12} at={[0, 0.5, 1.1]} m={DARK} />
      <Lens at={[0, 1.35, 1.2]} r={0.72} long={0.5} /><Lens at={[0, -0.4, 1.2]} r={0.86} long={0.7} />
      {/* the hood you look down into, like a well */}
      <Box size={[2.2, 0.16, 1.8]} r={0.05} at={[0, 2.6, 0]} m={CHROME} />{[[0, 3.2, -0.9, 2.1, 0.08, 0.1], [0, 3.05, 0.9, 2.1, 0.08, -0.1]].map(([x, y, z, w, d, lean]) => <Box key={z} size={[w, 1.1, d]} r={0.03} at={[x, y, z]} turn={[-lean, 0, 0]} m={skin} />)}{[-1.05, 1.05].map((x) => <Box key={x} size={[0.08, 1, 1.7]} r={0.03} at={[x, 3.06, 0]} m={skin} />)}
      <Disc r={0.5} w={0.3} facing="x" at={[1.5, 0.9, 0]} m={CHROME} /><Rod a={[1.7, 0.9, 0]} b={[1.75, 0.2, 0.5]} r={0.08} m={CHROME} /><Ball r={0.18} at={[1.85, 0.16, 0.52]} m={DARK} /><Disc r={0.34} w={0.3} facing="x" at={[-1.5, -0.4, 0.2]} m={GREY} />
      <Box size={[0.4, 1, 0.3]} r={0.08} at={[1.6, 1.7, 0.8]} m={DARK} /><Box size={[1.3, 0.12, 1.4]} r={0.05} at={[-1.9, 1.2, 0.1]} m={CHROME} /><Disc r={0.6} w={0.16} at={[1.75, 2.4, 0.9]} m={CHROME} /><mesh position={[1.75, 2.4, 1]}><circleGeometry args={[0.5, 30]} /><meshBasicMaterial ref={flash} color="#c9ccd4" /></mesh>
      {[-1, 1].map((s) => <Box key={s} size={[0.1, 3.8, 0.08]} r={0.03} at={[s * 1.16, 0.5, 1.12]} m={CHROME} />)}
      <Tripod />
    </group>
  );
}

/** Small, quiet, and more expensive the less it does. */
function Street({ flash, colour }: P) {
  const skin = useSkin(colour);
  return (
    <group>
      <Box size={[5.2, 2.1, 1.2]} r={0.5} at={[0, -0.1, 0]} m={skin} /><Box size={[5.24, 0.62, 1.24]} r={0.28} at={[0, 1.2, 0]} m={CHROME} /><Box size={[5.24, 0.34, 1.24]} r={0.15} at={[0, -1.26, 0]} m={CHROME} />
      <Lens at={[0.2, -0.05, 0.6]} r={1.0} long={1.1} /><Disc r={1.25} w={0.14} at={[0.2, -0.05, 0.62]} m={CHROME} />
      <Box size={[0.8, 0.4, 0.1]} r={0.05} at={[1.9, 1.2, 0.62]} m={GLASS} /><Box size={[0.5, 0.3, 0.1]} r={0.05} at={[0.1, 1.22, 0.62]} m={GLASS} /><Flash at={[-1.5, 1.22, 0.66]} size={[0.9, 0.34]} flash={flash} /><Box size={[1.1, 0.5, 0.1]} r={0.05} at={[-1.5, 1.22, 0.58]} m={DARK} />
      {[[-1.9, 0.46], [-0.9, 0.3], [1.9, 0.42]].map(([x, r]) => <mesh key={x} material={STEEL} position={[x, 1.65, 0]}><cylinderGeometry args={[r, r, 0.32, 26]} /></mesh>)}
      <Box size={[0.1, 0.3, 0.2]} r={0.04} at={[1.2, 0.4, 0.66]} m={CHROME} /><Ball r={0.1} at={[-1.0, 0.5, 0.62]} m={GOLD} /><Strap /><Tripod />
    </group>
  );
}

/** Spits the photo at you while it still has an opinion. */
function Instant({ flash, colour }: P) {
  const skin = useSkin(colour);
  return (
    <group>
      <Box size={[4.6, 3.2, 2.2]} r={0.6} at={[0, 0.3, 0]} m={skin} /><Box size={[4.7, 0.9, 2.5]} r={0.3} at={[0, -0.9, 0.1]} m={CREAM} /><Lens at={[0.2, 0.5, 1.1]} r={1.05} long={0.7} /><Hoop r={1.3} tube={0.12} at={[0.2, 0.5, 1.12]} m={CREAM} />
      <Box size={[1.3, 0.8, 0.2]} r={0.1} at={[-1.5, 1.5, 1.04]} m={DARK} /><Flash at={[-1.5, 1.5, 1.16]} size={[1.1, 0.6]} flash={flash} /><Box size={[0.8, 0.5, 0.2]} r={0.1} at={[1.6, 1.55, 1.04]} m={GLASS} />
      <Ball r={0.26} squash={[1, 1, 0.5]} at={[-1.7, 0.3, 1.16]} m={GOLD} />
      {/* the photo, halfway out */}
      <Box size={[2.8, 0.1, 0.1]} r={0.02} at={[0, -0.92, 1.34]} m={DARK} /><group position={[0, -1.5, 1.6]} rotation-x={-0.3}><Box size={[2.4, 1.5, 0.05]} r={0.02} at={[0, 0, 0]} m={CREAM} /><Box size={[2.0, 1.05, 0.06]} r={0.01} at={[0, 0.1, 0.01]} m={PHOTO} /></group>
      <Strap /><Tripod />
    </group>
  );
}

/** For people who say "shot" as a noun. */
function Cine({ flash, colour }: P) {
  const skin = useSkin(colour);
  return (
    <group>
      <Box size={[2.3, 2.6, 3.4]} r={0.16} at={[0, 0, -0.4]} m={skin} /><Box size={[0.2, 1.8, 2.4]} r={0.08} at={[1.2, 0, -0.4]} m={GREY} />
      {/* the reels, like ears */}
      {[[-0.2, 2.7], [-0.2, 2.0]].map(([x, y], i) => <group key={y} position={[x, y, i ? -2.1 : 0.2]}><Disc r={1.2} w={0.5} facing="x" m={skin} /><Disc r={0.36} w={0.6} facing="x" m={CHROME} />{[0, 1, 2, 3, 4].map((k) => { const a = (k / 5) * Math.PI * 2; return <Disc key={k} r={0.22} w={0.54} facing="x" at={[0, Math.cos(a) * 0.75, Math.sin(a) * 0.75]} m={DARK} />; })}</group>)}
      <Lens at={[0, 0.2, 1.3]} r={0.8} long={1.2} />
      {/* a box to keep the sun out of the art */}
      {[[0, 1.24, 2.6, 0.1, 0.3], [0, -0.84, 2.6, 0.1, -0.3]].map(([x, y, w, h, lean]) => <Box key={y} size={[w, h, 1.1]} r={0.03} at={[x, y, 2.7]} turn={[-lean, 0, 0]} m={DARK} />)}{[-1.2, 1.2].map((x) => <Box key={x} size={[0.1, 1.9, 1]} r={0.03} at={[x, 0.2, 2.7]} turn={[0, x * 0.2, 0]} m={DARK} />)}
      <Disc r={0.3} w={1.6} at={[-1.4, 0.8, -1]} m={DARK} /><Disc r={0.4} w={0.3} at={[-1.4, 0.8, -1.9]} m={RUBBER} />
      <Rod a={[1.4, -0.3, -0.6]} b={[1.9, -0.3, -0.6]} r={0.08} m={CHROME} /><Rod a={[1.9, -0.3, -0.6]} b={[1.9, 0.4, -0.3]} r={0.08} m={CHROME} /><Ball r={0.18} at={[2.05, 0.4, -0.3]} m={DARK} />
      <Box size={[0.9, 0.6, 0.4]} r={0.08} at={[-1.3, 1.9, 1.2]} m={DARK} /><Flash at={[-1.3, 1.9, 1.42]} size={[0.75, 0.45]} flash={flash} /><Pipe through={CABLE} r={0.07} m={paintedRed} /><Tripod />
    </group>
  );
}
const CABLE: V3[] = [[-1.1, -0.6, -1.4], [-2, -1.4, -1], [-2.3, -2.6, 0], [-2.8, -3.3, 1]];
const paintedRed = coat("#d7263d", 0.5);

/** Where a cat can sit on each. */
export const CAT_SEATS: Record<Camera, V3> = { superzoom: [-0.1, 4.8, -5.9], twin: [-0.8, 4.66, -5.9], street: [-0.1, 4.95, -5.9], instant: [-0.1, 5.3, -5.9], cine: [0.5, 4.75, -5.2] };
export const CAMERA_BODIES: Record<Camera, (p: P) => React.ReactNode> = { superzoom: Superzoom, twin: Twin, street: Street, instant: Instant, cine: Cine };
