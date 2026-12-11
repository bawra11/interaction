import { useMemo } from "react";
import * as THREE from "three";
import { boardTexture } from "../materials";
import { Plate } from "./cars";
import { AMBER, Ball, Box, coat, CREAM, DARK, Disc, GREY, Hoop, LAMP, LEATHER, loft, Pipe, Rod, RUBBER, STEEL, TAIL, Wheel } from "./kit";
import { Driver } from "./Rider";
import { usePaint } from "./store";

const BOTH = [1, -1] as const;

/** A dart with a chair in it. Number 404: you won't find it. */
export function Formula({ driver }: { driver?: boolean }) {
  const paint = usePaint("formula", 0.22), white = useMemo(() => coat("#f4f5f7"), []);
  const number = useMemo(() => new THREE.MeshBasicMaterial({ map: boardTexture("404", "#f4f5f7", "#14151d", 192, 96) }), []);
  const { body, fin } = useMemo(() => ({
    body: loft([[2.42, 0.08, 0.36, 0.46], [2.1, 0.16, 0.3, 0.54], [1.3, 0.24, 0.24, 0.68], [0.6, 0.42, 0.2, 0.84], [0, 0.6, 0.18, 0.86], [-0.6, 0.64, 0.18, 0.86], [-1.3, 0.46, 0.2, 0.8], [-1.9, 0.22, 0.28, 0.66], [-2.1, 0.12, 0.34, 0.56]], 2.8),
    fin: loft([[-0.62, 0.2, 0.8, 1.3], [-0.9, 0.18, 0.8, 1.34], [-1.4, 0.1, 0.74, 1.1], [-1.95, 0.04, 0.6, 0.78]].reverse(), 2.4),
  }), []);
  return (
    <>
      <mesh geometry={body} material={paint} /><mesh geometry={fin} material={paint} /><Box size={[0.06, 0.26, 0.28]} r={0.05} at={[-0.6, 1.14, 0]} m={DARK} />
      <Box size={[0.95, 0.06, 0.62]} r={0.03} at={[-0.12, 0.85, 0]} m={DARK} /><Box size={[0.14, 0.36, 0.5]} r={0.06} at={[-0.5, 0.98, 0]} m={LEATHER} /><Hoop r={0.15} tube={0.03} at={[0.42, 0.98, 0]} turn={[0, Math.PI / 2, 0]} m={DARK} />
      {/* wings, upside down so that it doesn't fly */}
      <Box size={[0.46, 0.05, 1.9]} r={0.02} at={[2.2, 0.24, 0]} m={paint} /><Box size={[0.26, 0.04, 1.8]} r={0.02} at={[2.06, 0.33, 0]} turn={[0, 0, -0.25]} m={white} /><Box size={[0.44, 0.06, 1.46]} r={0.02} at={[-2.05, 1.16, 0]} turn={[0, 0, -0.2]} m={white} /><Box size={[0.3, 0.05, 1.46]} r={0.02} at={[-2.2, 1.3, 0]} turn={[0, 0, -0.5]} m={paint} />
      {BOTH.map((s) => (
        <group key={s}>
          <Box size={[0.5, 0.24, 0.04]} r={0.02} at={[2.16, 0.32, s * 0.94]} m={white} /><Box size={[0.62, 0.62, 0.05]} r={0.02} at={[-2.06, 1.04, s * 0.74]} m={paint} />
          <Box size={[0.2, 0.26, 0.3]} r={0.06} at={[0.3, 0.56, s * 0.52]} m={DARK} /><Box size={[0.95, 0.04, 0.03]} r={0.01} at={[-0.5, 0.7, s * 0.635]} m={white} />
          <Rod a={[1.4, 0.56, s * 0.2]} b={[1.46, 0.46, s * 0.72]} r={0.025} m={DARK} /><Rod a={[1.7, 0.4, s * 0.16]} b={[1.5, 0.4, s * 0.72]} r={0.025} m={DARK} /><Rod a={[-1.4, 0.56, s * 0.3]} b={[-1.46, 0.5, s * 0.72]} r={0.035} m={DARK} /><Rod a={[-1.8, 0.4, s * 0.2]} b={[-1.5, 0.46, s * 0.72]} r={0.03} m={DARK} />
          <Rod a={[0.5, 0.82, s * 0.34]} b={[0.46, 0.98, s * 0.56]} r={0.018} m={DARK} /><Box size={[0.08, 0.1, 0.2]} r={0.04} at={[0.46, 1.0, s * 0.6]} m={paint} />
          <mesh material={number} position={[-0.5, 0.5, s * 0.655]} rotation-y={s > 0 ? 0 : Math.PI}><planeGeometry args={[0.46, 0.23]} /></mesh>
          <Wheel x={1.48} z={s * 0.86} r={0.46} w={0.4} rim={GREY} spokes={10} thick={0.07} /><Wheel x={-1.48} z={s * 0.88} r={0.52} w={0.54} rim={GREY} spokes={10} thick={0.07} />
        </group>
      ))}
      <Box size={[0.05, 0.12, 0.12]} r={0.02} at={[-2.14, 0.46, 0]} m={TAIL} /><Plate x={-2.36} y={1.16} w={0.4} back />
      {driver && <Driver at={[-0.28, 0.36, 0]} scale={0.62} />}
    </>
  );
}

/** Two small wheels to point with, two enormous ones to get there, and a chimney. */
export function Tractor({ driver }: { driver?: boolean }) {
  const paint = usePaint("tractor", 0.45);
  const bonnet = useMemo(() => loft([[-0.2, 0.34, 0.86, 1.46], [0.4, 0.4, 0.84, 1.54], [1.3, 0.38, 0.82, 1.48], [1.82, 0.34, 0.8, 1.38], [1.96, 0.26, 0.84, 1.28]], 3.6), []);
  return (
    <>
      <mesh geometry={bonnet} material={paint} /><Box size={[2.6, 0.4, 0.5]} r={0.08} at={[0.2, 0.74, 0]} m={DARK} /><Box size={[0.9, 0.5, 0.6]} r={0.08} at={[-0.95, 0.9, 0]} m={DARK} />
      <Box size={[0.06, 0.4, 0.46]} r={0.03} at={[1.95, 1.06, 0]} m={DARK} />{[-0.14, 0, 0.14].map((z) => <Box key={z} size={[0.08, 0.36, 0.03]} r={0.01} at={[1.965, 1.06, z]} m={CREAM} />)}
      <Rod a={[0.7, 1.46, 0.22]} b={[0.7, 2.3, 0.22]} r={0.06} m={DARK} /><Rod a={[0.7, 1.7, 0.22]} b={[0.7, 2.06, 0.22]} r={0.09} m={STEEL} /><Box size={[0.16, 0.02, 0.14]} r={0.01} at={[0.66, 2.33, 0.22]} turn={[0, 0, 0.5]} m={DARK} />
      <Rod a={[0.2, 1.46, -0.2]} b={[0.2, 1.62, -0.2]} r={0.06} m={STEEL} />
      {BOTH.map((s) => (
        <group key={s}>
          <Box size={[1.4, 0.05, 0.02]} r={0.01} at={[0.8, 1.26, s * 0.4]} m={CREAM} />{[0, 1, 2, 3].map((i) => <Box key={i} size={[0.05, 0.22, 0.02]} r={0.01} at={[0.6 + i * 0.16, 1.06, s * 0.405]} m={DARK} />)}
          <Disc r={0.15} w={0.14} facing="x" at={[1.86, 1.32, s * 0.4]} m={DARK} /><Disc r={0.12} w={0.16} facing="x" at={[1.87, 1.32, s * 0.4]} m={LAMP} />
          <Hoop r={1.06} tube={0.06} at={[-1.0, 0.98, s * 0.62]} arc={1.9} turn={[0, 0, 0.8]} m={paint} /><Hoop r={1.06} tube={0.06} at={[-1.0, 0.98, s * 0.98]} arc={1.9} turn={[0, 0, 0.8]} m={paint} />
          {Array.from({ length: 9 }, (_, i) => { const a = 0.85 + i * 0.225; return <Box key={i} size={[0.26, 0.05, 0.42]} r={0.02} at={[-1.0 + Math.cos(a) * 1.06, 0.98 + Math.sin(a) * 1.06, s * 0.8]} turn={[0, 0, a + Math.PI / 2]} m={paint} />; })}
          <Ball r={0.06} at={[-1.7, 1.72, s * 0.8]} m={AMBER} /><Box size={[0.05, 0.12, 0.14]} r={0.03} at={[-1.98, 1.2, s * 0.8]} m={TAIL} />
          <Rod a={[1.4, 0.56, 0]} b={[1.4, 0.48, s * 0.6]} r={0.05} m={DARK} />
          <Wheel x={-1.0} z={s * 0.82} r={0.96} w={0.48} rim={CREAM} spokes={6} thick={0.16} knobs /><Wheel x={1.42} z={s * 0.68} r={0.48} w={0.26} rim={CREAM} spokes={6} thick={0.16} knobs />
        </group>
      ))}
      <Box size={[0.5, 0.12, 0.6]} r={0.06} at={[-1.0, 1.32, 0]} m={LEATHER} /><Box size={[0.12, 0.5, 0.6]} r={0.06} at={[-1.28, 1.56, 0]} turn={[0, 0, 0.2]} m={LEATHER} />
      <Rod a={[-0.1, 1.3, 0]} b={[-0.36, 1.78, 0]} r={0.04} m={DARK} /><Hoop r={0.22} tube={0.03} at={[-0.38, 1.8, 0]} turn={[0.5, Math.PI / 2, 0]} m={DARK} /><Pipe through={[[-1.4, 0.8, 0], [-1.8, 0.6, 0], [-2.1, 0.6, 0]]} r={0.06} m={RUBBER} />
      <Plate x={-1.5} y={0.98} w={0.4} back />
      {driver && <Driver at={[-1.0, 1.2, 0]} scale={0.66} />}
    </>
  );
}
