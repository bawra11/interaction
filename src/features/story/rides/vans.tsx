import { useMemo } from "react";
import * as THREE from "three";
import { canvasTexture } from "../materials";
import { bar, flat, SHELL } from "./bus";
import { Plate } from "./cars";
import { AMBER, Ball, Box, CHROME, coat, CREAM, DARK, DARK_GLASS, Disc, GREY, Hoop, LAMP, loft, Rod, STEEL, TAIL, Wheel } from "./kit";
import { Hatch } from "./Rider";
import { useColour, usePaint } from "./store";

const BOTH = [1, -1] as const;
const bright = (color: string) => new THREE.MeshBasicMaterial({ color, toneMapped: false });
const RED_LAMP = bright("#ff2f45"), BLUE_LAMP = bright("#3d8bff"), RED = coat("#d7263d", 0.5), WAFER = coat("#d89a52", 0.8), PINK = coat("#f06a9b", 0.5), BROWN = coat("#6b3f2a", 0.5), MINT = coat("#9fe3c0", 0.5);

const AMBULANCE: [THREE.BufferGeometry, THREE.Material][] = [
  [flat(bar(-2.2, 2.2, 0.36, 0.56), 0.008), STEEL],
  [flat(bar(-2.24, 2.2, 0.6, 0.74), 0.016), RED],
  [flat([[-0.5, 1.36], [0.24, 1.36], [0.24, 2.08], [-0.42, 2.08], [-0.5, 2.0]], 0.01), DARK_GLASS],
  [flat([[0.42, 1.3], [1.28, 1.3], [1.46, 1.46], [0.84, 2.07], [0.42, 2.09]], 0.01), DARK_GLASS],
  ...[0.33, -0.72].map((x): [THREE.BufferGeometry, THREE.Material] => [flat(bar(x - 0.012, x + 0.012, 0.77, 2.2), 0.018), DARK]),
];

/** For websites with a pulse, just about. */
export function Ambulance({ driver }: { driver?: boolean }) {
  const colour = useColour("ambulance"), shell = useMemo(() => new THREE.MeshStandardMaterial({ color: colour, roughness: 0.5 }), [colour]);
  const pulse = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTexture(512, 192, (c) => { c.strokeStyle = "#d7263d"; c.lineWidth = 16; c.lineJoin = c.lineCap = "round"; c.beginPath(); [[10, 100], [150, 100], [185, 60], [215, 100], [245, 20], [285, 176], [320, 100], [352, 100], [380, 70], [405, 100], [502, 100]].forEach(([x, y]) => c.lineTo(x, y)); c.stroke(); }) }), []);
  return (
    <>
      <mesh geometry={SHELL} material={shell} />
      {BOTH.map((s) => (
        <group key={s} scale={[1, 1, s]}>
          {AMBULANCE.map(([geo, m], i) => <mesh key={i} geometry={geo} material={m} />)}
          <mesh material={pulse} position={[-1.35, 1.55, 0.925]} rotation-x={-0.065} scale-x={s}><planeGeometry args={[1.2, 0.45]} /></mesh>
          <Box size={[0.2, 0.2, 0.42]} r={0.08} at={[2.08, 1.03, 0.64]} turn={[0, 0.35, 0.2]} m={DARK} /><Box size={[0.2, 0.12, 0.34]} r={0.05} at={[2.105, 1.035, 0.645]} turn={[0, 0.35, 0.2]} m={LAMP} /><Rod a={[1.3, 1.45, 0.9]} b={[1.36, 1.5, 1.12]} r={0.035} m={DARK} /><Box size={[0.12, 0.42, 0.22]} r={0.05} at={[1.36, 1.54, 1.2]} m={DARK} />
          <Box size={[0.1, 0.34, 0.16]} r={0.03} at={[-2.28, 1.2, 0.8]} m={TAIL} /><Box size={[0.22, 0.05, 0.06]} r={0.02} at={[0.5, 1.18, 0.94]} m={DARK} />
          {/* the disco */}
          <Box size={[0.26, 0.18, 0.5]} r={0.08} at={[0.82, 2.4, 0.34]} m={s > 0 ? RED_LAMP : BLUE_LAMP} /><Box size={[0.12, 0.12, 0.24]} r={0.04} at={[-2.1, 2.46, 0.6]} m={s > 0 ? BLUE_LAMP : RED_LAMP} />
          {[1.5, -1.42].map((x) => <group key={x}><Disc r={0.54} w={0.1} at={[x, 0.56, 0.93]} m={DARK} /><Hoop r={0.54} tube={0.05} at={[x, 0.56, 0.975]} arc={Math.PI} m={DARK} /></group>)}
        </group>
      ))}
      <Box size={[0.3, 0.08, 1.24]} r={0.03} at={[0.82, 2.32, 0]} m={DARK} /><Box size={[0.96, 0.05, 1.5]} r={0.02} at={[1.2, 1.85, 0]} turn={[0, 0, -0.765]} m={DARK_GLASS} /><Box size={[0.1, 0.24, 1.02]} r={0.05} at={[2.24, 0.98, 0]} m={DARK} />
      <Box size={[0.34, 0.38, 1.94]} r={0.12} at={[2.2, 0.5, 0]} m={GREY} /><Box size={[0.24, 0.26, 1.96]} r={0.09} at={[-2.24, 0.5, 0]} m={GREY} />{BOTH.map((s) => <Box key={s} size={[0.06, 0.6, 0.6]} r={0.06} at={[-2.25, 1.78, s * 0.4]} turn={[0, 0, 0.05]} m={DARK_GLASS} />)}
      <Plate x={2.38} y={0.5} w={0.46} /><Plate x={-2.37} y={0.5} w={0.46} back /><Hatch at={[-0.2, 2.43, 0]} driver={driver} scale={0.66} />
      {[1.5, -1.42].flatMap((x) => BOTH.map((s) => <Wheel key={`${x}${s}`} x={x} z={s * 0.93} r={0.45} w={0.34} rim={STEEL} spokes={6} thick={0.16} />))}
    </>
  );
}

/** A freezer with a hat. The hat is also a freezer. */
export function IceCream({ driver }: { driver?: boolean }) {
  const paint = usePaint("icecream", 0.5), nose = useMemo(() => loft([[0.7, 0.9, 0.36, 1.2], [1.4, 0.88, 0.36, 1.2], [1.9, 0.8, 0.4, 1.14], [2.2, 0.64, 0.46, 1.0], [2.3, 0.4, 0.54, 0.86]], 3.6), []);
  return (
    <>
      <Box size={[3.1, 1.84, 1.9]} r={0.24} at={[-0.72, 1.3, 0]} m={paint} /><mesh geometry={nose} material={paint} /><Box size={[0.94, 0.06, 1.6]} r={0.03} at={[1.02, 1.6, 0]} turn={[0, 0, -0.98]} m={DARK_GLASS} /><Box size={[0.6, 0.7, 1.66]} r={0.12} at={[0.62, 1.72, 0]} m={paint} />
      <Box size={[4.1, 0.34, 1.94]} r={0.1} at={[-0.2, 0.56, 0]} m={CREAM} />
      {BOTH.map((s) => (
        <group key={s}>
          <Box size={[1.5, 0.66, 0.06]} r={0.04} at={[-0.95, 1.52, s * 0.94]} m={DARK_GLASS} /><Box size={[1.7, 0.08, 0.26]} r={0.03} at={[-0.95, 1.14, s * 1.04]} m={CREAM} />
          {Array.from({ length: 8 }, (_, i) => <Box key={i} size={[0.22, 0.05, 0.44]} r={0.02} at={[-1.72 + i * 0.22, 1.96, s * 1.12]} turn={[s * 0.45, 0, 0]} m={i % 2 ? CREAM : RED} />)}
          <Box size={[0.36, 0.5, 0.06]} r={0.04} at={[0.36, 1.66, s * 0.92]} m={DARK_GLASS} /><Disc r={0.18} w={0.12} facing="x" at={[2.14, 0.94, s * 0.6]} m={CHROME} /><Disc r={0.15} w={0.15} facing="x" at={[2.14, 0.94, s * 0.6]} m={LAMP} /><Ball r={0.05} at={[2.12, 0.7, s * 0.66]} m={AMBER} /><Box size={[0.06, 0.18, 0.14]} r={0.03} at={[-2.27, 0.9, s * 0.7]} m={TAIL} />
          {[-2.02, -0.02, 0.2].map((x, i) => <Ball key={x} r={0.09} squash={[1, 1, 0.3]} at={[x, 0.96 + (i % 2) * 0.12, s * 0.95]} m={[MINT, CREAM, BROWN][i]} />)}
          {[1.45, -1.45].map((x) => <group key={x}><Disc r={0.52} w={0.06} at={[x, 0.5, s * 0.95]} m={DARK} /><Wheel x={x} z={s * 0.9} r={0.42} w={0.28} rim={CREAM} spokes={6} thick={0.16} /></group>)}
        </group>
      ))}
      {/* the hat */}
      <group position={[-1.35, 2.2, 0]} rotation-z={0.16}><mesh material={WAFER} position-y={0.36} rotation-x={Math.PI}><coneGeometry args={[0.42, 1.1, 20]} /></mesh><Ball r={0.44} at={[0, 1.05, 0]} m={PINK} /><Ball r={0.34} at={[0.04, 1.55, 0]} m={CREAM} /><Ball r={0.12} at={[0.04, 1.94, 0]} m={RED} />{[0, 1, 2, 3, 4, 5].map((i) => <Box key={i} size={[0.05, 0.16, 0.05]} r={0.02} at={[Math.cos(i) * 0.4, 1.18 + (i % 2) * 0.1, Math.sin(i) * 0.4]} turn={[i, 0, i]} m={[MINT, BROWN, RED][i % 3]} />)}</group>
      <Box size={[0.2, 0.2, 1.8]} r={0.08} at={[2.2, 0.5, 0]} m={CHROME} /><Plate x={2.31} y={0.5} w={0.46} /><Plate x={-2.28} y={0.66} w={0.46} back />
      <Hatch at={[-0.1, 2.23, 0]} driver={driver} scale={0.62} />
    </>
  );
}
