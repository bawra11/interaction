import { useMemo } from "react";
import * as THREE from "three";
import { Plate } from "./cars";
import { AMBER, Ball, Box, CHROME, coat, CREAM, DARK, Disc, GLASS, Hoop, LAMP, LEATHER, loft, Pipe, Rod, RUBBER, STEEL, TAIL, Wheel } from "./kit";
import { Driver } from "./Rider";
import { usePaint } from "./store";

const BOTH = [1, -1] as const;
const CANVAS = coat("#f2b81e", 0.8), PINK = coat("#ff5fa8", 0.6);
const NEON = new THREE.MeshBasicMaterial({ color: "#5dffd1", toneMapped: false });

/** A handlebar, a lever each side, and the will of one person. */
const Bars = ({ x, y }: { x: number; y: number }) => <>{BOTH.map((s) => <group key={s}><Rod a={[x, y, 0]} b={[x - 0.1, y + 0.06, s * 0.34]} r={0.03} m={DARK} /><Rod a={[x - 0.09, y + 0.06, s * 0.3]} b={[x - 0.13, y + 0.06, s * 0.48]} r={0.045} m={RUBBER} /></group>)}<Rod a={[x + 0.14, y - 0.6, 0]} b={[x, y, 0]} r={0.05} m={DARK} /></>;

/** The auto: a tin nose, a canvas hat, and a meter for decoration. */
export function Auto({ driver }: { driver?: boolean }) {
  const paint = usePaint("auto", 0.4);
  const { tub, hat } = useMemo(() => ({
    tub: loft([[-1.8, 0.62, 0.5, 1.0], [-1.62, 0.84, 0.38, 1.1], [-0.8, 0.88, 0.32, 0.92], [0, 0.82, 0.32, 0.66], [0.7, 0.66, 0.34, 0.66], [1.15, 0.54, 0.4, 1.2], [1.5, 0.42, 0.56, 1.36], [1.78, 0.24, 0.72, 1.22], [1.86, 0.1, 0.84, 1.1]], 3.2),
    hat: loft([[-1.74, 0.66, 2.0, 2.24], [-1.5, 0.82, 2.1, 2.58], [-0.6, 0.88, 2.34, 2.76], [0.4, 0.84, 2.36, 2.74], [0.9, 0.74, 2.3, 2.6], [1.08, 0.62, 2.28, 2.44]], 3),
  }), []);
  return (
    <group scale={1.12}>
      <mesh geometry={tub} material={paint} /><mesh geometry={hat} material={CANVAS} />
      <Box size={[0.08, 1.3, 1.5]} r={0.04} at={[-1.66, 1.6, 0]} turn={[0, 0, 0.06]} m={CANVAS} /><Box size={[0.03, 0.4, 0.9]} r={0.02} at={[-1.72, 1.8, 0]} m={DARK} />
      {BOTH.map((s) => (
        <group key={s}>
          <Box size={[0.62, 1.3, 0.05]} r={0.02} at={[-1.36, 1.62, s * 0.83]} m={CANVAS} /><Rod a={[1.12, 1.28, s * 0.5]} b={[0.86, 2.38, s * 0.66]} r={0.04} m={DARK} /><Rod a={[-0.42, 0.9, s * 0.84]} b={[-0.42, 2.44, s * 0.84]} r={0.035} m={DARK} />
          <Box size={[3.2, 0.06, 0.04]} r={0.02} at={[-0.4, 0.46, s * 0.86]} m={CANVAS} /><Hoop r={0.46} tube={0.06} at={[-1.2, 0.42, s * 0.86]} arc={Math.PI} m={DARK} />
          <Rod a={[1.2, 1.4, s * 0.5]} b={[1.2, 1.5, s * 0.72]} r={0.02} m={DARK} /><Box size={[0.05, 0.22, 0.16]} r={0.03} at={[1.2, 1.56, s * 0.76]} m={DARK} />
          <Ball r={0.06} at={[1.62, 1.1, s * 0.4]} m={AMBER} /><Box size={[0.06, 0.16, 0.12]} r={0.03} at={[-1.8, 0.8, s * 0.6]} m={TAIL} />
          <Wheel x={-1.2} z={s * 0.76} r={0.4} w={0.2} rim={STEEL} spokes={6} thick={0.16} />
        </group>
      ))}
      <Box size={[0.03, 0.92, 1.08]} r={0.015} at={[1.0, 1.82, 0]} turn={[0, 0, 0.23]} m={GLASS} /><Box size={[0.06, 0.1, 1.2]} r={0.03} at={[0.88, 2.32, 0]} m={DARK} />
      <Disc r={0.19} w={0.12} facing="x" at={[1.8, 1.06, 0]} m={CHROME} /><Disc r={0.16} w={0.15} facing="x" at={[1.8, 1.06, 0]} m={LAMP} />
      <Wheel x={1.52} r={0.4} w={0.2} rim={STEEL} spokes={6} thick={0.16} /><Hoop r={0.47} tube={0.07} at={[1.52, 0.4, 0]} arc={Math.PI} m={paint} />
      {/* inside: a bench for six, a seat for one, and the famous meter */}
      <Box size={[0.6, 0.18, 1.4]} r={0.07} at={[-1.1, 1.0, 0]} m={LEATHER} /><Box size={[0.14, 0.7, 1.4]} r={0.06} at={[-1.48, 1.4, 0]} m={LEATHER} /><Box size={[0.44, 0.16, 0.6]} r={0.06} at={[-0.12, 0.84, 0]} m={LEATHER} /><Box size={[0.4, 0.3, 0.5]} at={[-0.12, 0.64, 0]} m={DARK} />
      <Box size={[0.16, 0.22, 0.16]} r={0.03} at={[0.92, 1.52, 0.56]} m={CANVAS} /><Box size={[0.02, 0.1, 0.12]} r={0.01} at={[0.83, 1.55, 0.56]} m={TAIL} /><Bars x={0.78} y={1.42} />
      <Plate x={1.79} y={0.8} w={0.34} /><Plate x={-1.84} y={0.6} w={0.4} back />
      {driver && <Driver at={[-0.1, 0.72, 0]} scale={0.55} />}
    </group>
  );
}

/** Its cousin from abroad: chrome, neon, a fringe, and the benches face each other for the argument. */
export function TukTuk({ driver }: { driver?: boolean }) {
  const paint = usePaint("tuktuk", 0.35);
  const nose = useMemo(() => loft([[0.74, 0.76, 0.5, 0.9], [1.0, 0.74, 0.46, 1.34], [1.3, 0.62, 0.46, 1.42], [1.52, 0.42, 0.56, 1.34], [1.62, 0.2, 0.7, 1.2]], 3), []);
  return (
    <group scale={1.12}>
      <mesh geometry={nose} material={paint} /><Box size={[3.2, 0.18, 1.5]} r={0.06} at={[-0.4, 0.58, 0]} m={DARK} />
      {BOTH.map((s) => (
        <group key={s}>
          <Box size={[1.8, 0.46, 0.07]} r={0.03} at={[-1.0, 0.92, s * 0.76]} m={paint} /><Box size={[1.6, 0.06, 0.09]} r={0.02} at={[-1.0, 0.94, s * 0.77]} m={CREAM} />
          <Rod a={[-1.86, 1.36, s * 0.76]} b={[-0.14, 1.36, s * 0.76]} r={0.03} m={CHROME} />{[-1.86, -1.3, -0.7, -0.14].map((x) => <Rod key={x} a={[x, 1.1, s * 0.76]} b={[x, 1.36, s * 0.76]} r={0.02} m={CHROME} />)}
          {[-1.86, -0.14].map((x) => <Rod key={x} a={[x, 0.7, s * 0.76]} b={[x, 2.42, s * 0.78]} r={0.04} m={CHROME} />)}<Rod a={[1.16, 1.36, s * 0.6]} b={[0.92, 2.42, s * 0.72]} r={0.04} m={CHROME} />
          <Rod a={[-1.95, 2.36, s * 0.86]} b={[1.1, 2.36, s * 0.86]} r={0.03} m={NEON} />
          {Array.from({ length: 14 }, (_, i) => <Ball key={i} r={0.07} squash={[0.7, 1.5, 0.5]} at={[-1.8 + i * 0.21, 2.28, s * 0.87]} m={i % 2 ? CREAM : PINK} />)}
          <Box size={[1.6, 0.14, 0.32]} r={0.06} at={[-1.0, 1.0, s * 0.52]} m={PINK} />
          <Rod a={[1.48, 1.3, s * 0.2]} b={[1.5, 1.5, s * 0.42]} r={0.025} m={CHROME} /><Disc r={0.16} w={0.14} facing="x" at={[1.5, 1.28, s * 0.42]} m={CHROME} /><Disc r={0.13} w={0.17} facing="x" at={[1.5, 1.28, s * 0.42]} m={LAMP} />
          <Box size={[0.06, 0.18, 0.14]} r={0.03} at={[-2.0, 0.9, s * 0.62]} m={TAIL} /><Wheel x={-1.2} z={s * 0.74} r={0.42} w={0.2} rim={CHROME} spokes={8} thick={0.1} /><Hoop r={0.5} tube={0.05} at={[-1.2, 0.42, s * 0.8]} arc={Math.PI} m={CHROME} />
        </group>
      ))}
      <Box size={[3.2, 0.12, 1.72]} r={0.06} at={[-0.42, 2.46, 0]} m={paint} /><Box size={[2.6, 0.12, 1.3]} r={0.06} at={[-0.42, 2.56, 0]} m={CREAM} />
      <Box size={[0.03, 0.84, 1.18]} r={0.015} at={[1.04, 1.86, 0]} turn={[0, 0, 0.22]} m={GLASS} /><Box size={[0.07, 0.5, 1.5]} r={0.03} at={[-1.96, 0.94, 0]} m={paint} />
      {[-0.24, 0, 0.24].map((z) => <Box key={z} size={[0.04, 0.4, 0.04]} r={0.01} at={[1.6, 0.92, z]} m={CHROME} />)}
      <Wheel x={1.66} r={0.42} w={0.2} rim={CHROME} spokes={8} thick={0.1} /><Hoop r={0.5} tube={0.06} at={[1.66, 0.42, 0]} arc={2.4} turn={[0, 0, 0.1]} m={paint} /><Rod a={[1.4, 0.9, 0]} b={[1.66, 0.42, 0.14]} r={0.05} m={CHROME} />
      <Box size={[0.5, 0.2, 0.7]} r={0.07} at={[0.16, 0.8, 0]} m={PINK} /><Bars x={0.9} y={1.4} /><Pipe through={[[-1.9, 0.44, -0.4], [-2.1, 0.5, -0.4], [-2.2, 0.8, -0.4]]} r={0.05} m={CHROME} />
      <Plate x={1.66} y={1.02} w={0.34} /><Plate x={-2.01} y={0.66} w={0.4} back />
      {driver && <Driver at={[0.14, 0.72, 0]} scale={0.54} />}
    </group>
  );
}
