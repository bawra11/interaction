import { useMemo } from "react";
import * as THREE from "three";
import { boardTexture, canvasTexture, displayFont } from "../materials";
import { Plate } from "./cars";
import { AMBER, Ball, Box, CHROME, coat, CREAM, DARK, DARK_GLASS, Disc, GLASS, GOLD, GREY, Hoop, LAMP, LEATHER, loft, Pipe, Rod, RUBBER, STEEL, TAIL, Wheel } from "./kit";
import { Driver, Hatch } from "./Rider";
import { usePaint } from "./store";

const BOTH = [1, -1] as const;
const YELLOW = coat("#f9c80e", 0.5), BLUE = coat("#1e74d6", 0.5), WOOD = coat("#a86a3a", 0.7);
const SIREN = new THREE.MeshBasicMaterial({ color: "#3d8bff", toneMapped: false });

/** The side of a goods truck, where the painter was paid by the colour. */
const lorryArt = () => canvasTexture(1024, 400, (c) => {
  c.fillStyle = "#f4ead0"; c.fillRect(0, 0, 1024, 400);
  const band = (y: number, h: number, colour: string) => { c.fillStyle = colour; c.fillRect(0, y, 1024, h); };
  band(0, 40, "#1f8a4c"); band(40, 14, "#f9c80e"); band(346, 14, "#f9c80e"); band(360, 40, "#1e74d6");
  for (let i = 0; i < 4; i++) {
    const x = 128 + i * 256;
    c.strokeStyle = "#b51f35"; c.lineWidth = 8; c.strokeRect(x - 112, 70, 224, 260);
    for (let k = 0; k < 10; k++) { c.save(); c.translate(x, 200); c.rotate((k / 10) * Math.PI * 2); c.fillStyle = ["#e2571e", "#f48fb1", "#1e74d6"][(k + i) % 3]; c.beginPath(); c.ellipse(0, -58, 18, 44, 0, 0, 7); c.fill(); c.restore(); }
    c.fillStyle = "#f9c80e"; c.beginPath(); c.arc(x, 200, 26, 0, 7); c.fill();
  }
  c.fillStyle = "#14151d"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `34px ${displayFont()}`; c.fillText("TECHNICAL DEBT ON BOARD", 512, 22, 980); c.fillStyle = "#fff"; c.fillText("USE DIPPER. READ DOCS.", 512, 381, 980);
});

/** Nine tonnes of somebody else's decisions, beautifully decorated. */
export function Truck({ driver }: { driver?: boolean }) {
  const paint = usePaint("truck", 0.5), art = useMemo(() => new THREE.MeshStandardMaterial({ map: lorryArt(), roughness: 0.6 }), []);
  const board = useMemo(() => new THREE.MeshBasicMaterial({ map: boardTexture("OK BYE", "#b51f35", "#f9c80e", 384, 72) }), []);
  return (
    <>
      <Box size={[4.4, 0.24, 1.2]} r={0.05} at={[-0.1, 0.66, 0]} m={DARK} />
      {/* the cab */}
      <Box size={[1.3, 0.9, 1.9]} r={0.14} at={[1.62, 1.1, 0]} m={paint} /><Box size={[1.2, 0.74, 1.76]} r={0.1} at={[1.58, 1.8, 0]} m={DARK_GLASS} /><Box size={[1.36, 0.22, 1.96]} r={0.1} at={[1.6, 2.24, 0]} m={paint} /><Box size={[0.3, 0.06, 2]} r={0.03} at={[2.32, 2.16, 0]} turn={[0, 0, -0.3]} m={YELLOW} />
      <mesh position={[2.05, 2.5, 0]} material={[board, DARK, DARK, DARK, DARK, DARK]}><boxGeometry args={[0.1, 0.3, 1.5]} /></mesh>
      <Box size={[0.06, 0.34, 1.0]} r={0.03} at={[2.28, 0.96, 0]} m={DARK} />{[0.86, 0.96, 1.06].map((y) => <Box key={y} size={[0.08, 0.03, 0.94]} r={0.01} at={[2.29, y, 0]} m={CHROME} />)}<Box size={[0.07, 0.1, 1.84]} r={0.03} at={[2.27, 1.34, 0]} m={YELLOW} />
      <Box size={[0.24, 0.28, 2.0]} r={0.08} at={[2.3, 0.56, 0]} m={DARK} />{[-0.75, -0.45, -0.15, 0.15, 0.45, 0.75].map((z, i) => <Box key={z} size={[0.02, 0.28, 0.14]} r={0} at={[2.425, 0.56, z]} turn={[0.5, 0, 0]} m={i % 2 ? YELLOW : CREAM} />)}
      {/* the load */}
      <Box size={[3.0, 0.16, 2.06]} r={0.04} at={[-0.78, 0.86, 0]} m={WOOD} /><Box size={[2.96, 1.5, 1.96]} r={0.05} at={[-0.78, 1.66, 0]} m={WOOD} />
      {BOTH.map((s) => (
        <group key={s}>
          <mesh material={art} position={[-0.78, 1.64, s * 1.0]} rotation-y={s > 0 ? 0 : Math.PI}><planeGeometry args={[2.9, 1.4]} /></mesh>
          {[-2.26, 0.7].map((x) => <Box key={x} size={[0.1, 1.6, 0.1]} r={0.03} at={[x, 1.66, s * 1.0]} m={paint} />)}
          <Box size={[0.1, 0.74, 0.1]} r={0.03} at={[2.14, 1.8, s * 0.86]} m={paint} /><Box size={[0.1, 0.74, 0.1]} r={0.03} at={[1.5, 1.8, s * 0.86]} m={paint} /><Box size={[0.03, 1.1, 0.03]} r={0} at={[1.2, 1.1, s * 0.95]} m={DARK} /><Box size={[0.2, 0.06, 0.06]} at={[1.4, 1.24, s * 0.96]} m={CHROME} />
          <Disc r={0.17} w={0.1} facing="x" at={[2.28, 0.96, s * 0.7]} m={CHROME} /><Disc r={0.14} w={0.13} facing="x" at={[2.28, 0.96, s * 0.7]} m={LAMP} /><Ball r={0.06} at={[2.28, 1.22, s * 0.8]} m={AMBER} />
          <Rod a={[2.2, 1.9, s * 0.92]} b={[2.34, 1.9, s * 1.14]} r={0.025} m={DARK} /><Box size={[0.06, 0.4, 0.2]} r={0.03} at={[2.34, 1.76, s * 1.18]} m={DARK} />
          {/* two black plaits, against the evil eye and bad reviews */}
          <Rod a={[2.4, 0.5, s * 0.96]} b={[2.4, 0.16, s * 0.96]} r={0.05} m={RUBBER} /><Ball r={0.07} at={[2.4, 0.14, s * 0.96]} m={TAIL} />
          <Box size={[0.06, 0.14, 0.2]} r={0.02} at={[-2.3, 0.72, s * 0.8]} m={TAIL} />
          {[1.55, -0.95, -1.85].map((x) => <Wheel key={x} x={x} z={s * 0.86} r={0.46} w={0.36} rim={x > 0 ? GREY : STEEL} spokes={6} thick={0.18} />)}
        </group>
      ))}
      <Box size={[0.06, 0.12, 1.9]} r={0.02} at={[-2.28, 1.0, 0]} m={BLUE} /><Plate x={2.44} y={0.36} w={0.46} /><Plate x={-2.33} y={1.0} w={0.46} back />
      <Hatch at={[1.5, 2.34, 0]} driver={driver} scale={0.64} />
    </>
  );
}

/** A grand old lady of a fire engine: no roof, one bell, and a ladder to somewhere. */
export function FireTruck({ driver }: { driver?: boolean }) {
  const paint = usePaint("firetruck", 0.3);
  const bonnet = useMemo(() => loft([[0.66, 0.6, 0.7, 1.3], [1.2, 0.56, 0.7, 1.36], [1.9, 0.46, 0.7, 1.3], [2.1, 0.4, 0.74, 1.2]], 3.4), []);
  const ladder: [number, number] = [2.08, 0.42];
  return (
    <>
      <Box size={[4.2, 0.22, 1.2]} r={0.05} at={[-0.1, 0.6, 0]} m={DARK} /><mesh geometry={bonnet} material={paint} /><Box size={[0.08, 0.6, 0.76]} r={0.06} at={[2.1, 0.98, 0]} m={CHROME} />{[-0.24, -0.12, 0, 0.12, 0.24].map((z) => <Box key={z} size={[0.1, 0.5, 0.05]} r={0.01} at={[2.11, 0.98, z]} m={DARK} />)}
      <Box size={[0.7, 0.5, 1.6]} r={0.08} at={[0.34, 0.92, 0]} m={paint} /><Box size={[2.1, 0.9, 1.72]} r={0.08} at={[-1.2, 1.16, 0]} m={paint} /><Box size={[2.14, 0.1, 1.78]} r={0.04} at={[-1.2, 1.64, 0]} m={CREAM} />
      <Box size={[0.5, 0.16, 1.4]} r={0.07} at={[0.06, 1.2, 0]} m={LEATHER} /><Box size={[0.14, 0.5, 1.4]} r={0.07} at={[-0.18, 1.46, 0]} m={LEATHER} />
      <Box size={[0.03, 0.5, 1.3]} r={0.015} at={[0.82, 1.58, 0]} turn={[0, 0, 0.2]} m={GLASS} /><Rod a={[0.86, 1.36, 0.1]} b={[0.64, 1.6, 0.1]} r={0.03} m={DARK} /><Hoop r={0.2} tube={0.03} at={[0.62, 1.62, 0]} turn={[0.5, Math.PI / 2, 0]} m={DARK} />
      {/* the ladder */}
      {BOTH.map((s) => <Rod key={s} a={[-2.45, ladder[0] + 0.12, s * ladder[1]]} b={[0.1, ladder[0] - 0.12, s * ladder[1]]} r={0.05} m={CREAM} />)}{Array.from({ length: 9 }, (_, i) => <Rod key={i} a={[-2.3 + i * 0.28, 2.18 - i * 0.026, -0.42]} b={[-2.3 + i * 0.28, 2.18 - i * 0.026, 0.42]} r={0.035} m={CREAM} />)}{[-2, -0.5].map((x) => <Box key={x} size={[0.1, 0.44, 1]} r={0.03} at={[x, 1.86, 0]} m={STEEL} />)}
      {BOTH.map((s) => (
        <group key={s}>
          <Rod a={[0.84, 1.3, s * 0.64]} b={[0.78, 1.84, s * 0.64]} r={0.035} m={GOLD} /><Disc r={0.19} w={0.2} facing="x" at={[2.04, 1.12, s * 0.58]} m={GOLD} /><Disc r={0.15} w={0.24} facing="x" at={[2.04, 1.12, s * 0.58]} m={LAMP} />
          <Hoop r={0.56} tube={0.09} at={[1.42, 0.5, s * 0.86]} arc={2.6} turn={[0, 0, 0.3]} m={paint} /><Hoop r={0.56} tube={0.09} at={[-1.4, 0.5, s * 0.9]} arc={Math.PI} m={paint} /><Box size={[1.9, 0.08, 0.34]} r={0.03} at={[0.02, 0.46, s * 0.86]} m={DARK} />
          {/* hose, lockers, pipes: the toys */}
          <Hoop r={0.26} tube={0.09} at={[-1.4, 1.2, s * 0.9]} m={CREAM} /><Disc r={0.1} w={0.1} at={[-1.4, 1.2, s * 0.9]} m={GOLD} />{[-0.55, -2.0].map((x) => <Box key={x} size={[0.5, 0.56, 0.04]} r={0.02} at={[x, 1.2, s * 0.87]} m={STEEL} />)}<Box size={[2.1, 0.05, 0.03]} r={0.01} at={[-1.2, 0.82, s * 0.87]} m={GOLD} />
          <Box size={[0.05, 0.16, 0.16]} r={0.03} at={[-2.27, 0.9, s * 0.7]} m={TAIL} /><Wheel x={1.42} z={s * 0.84} r={0.48} w={0.28} rim={paint} spokes={8} thick={0.12} /><Wheel x={-1.4} z={s * 0.84} r={0.48} w={0.34} rim={paint} spokes={8} thick={0.12} />
        </group>
      ))}
      <Box size={[0.16, 0.16, 1.7]} r={0.07} at={[2.26, 0.56, 0]} m={CHROME} /><Ball r={0.16} at={[1.2, 1.5, 0.2]} m={GOLD} /><Hoop r={0.16} tube={0.03} at={[1.2, 1.4, 0.2]} turn={[Math.PI / 2, 0, 0]} m={GOLD} /><Ball r={0.12} at={[1.64, 1.44, -0.1]} m={SIREN} /><Plate x={2.35} y={0.56} w={0.46} /><Plate x={-2.29} y={1.2} w={0.46} back />
      {driver && <Driver at={[0.02, 1.08, 0]} scale={0.6} />}
    </>
  );
}

/** A small truck having a very large day. */
export function Monster({ driver }: { driver?: boolean }) {
  const paint = usePaint("monster", 0.3);
  const { body, bonnet } = useMemo(() => ({ body: loft([[-2.1, 0.74, 1.62, 2.16], [-1.9, 0.86, 1.52, 2.22], [0, 0.88, 1.46, 2.2], [1.0, 0.86, 1.48, 2.16], [1.8, 0.78, 1.56, 2.1], [2.04, 0.6, 1.66, 2.0]], 4), bonnet: loft([[0.5, 0.6, 2.0, 2.2], [1.1, 0.6, 2.0, 2.32], [1.8, 0.48, 1.94, 2.18], [2.0, 0.36, 1.86, 2.06]], 2.6) }), []);
  return (
    <>
      <mesh geometry={body} material={paint} /><mesh geometry={bonnet} material={paint} /><Box size={[3, 0.16, 0.7]} r={0.05} at={[0, 1.28, 0]} m={DARK} />
      <Box size={[1.3, 0.08, 1.36]} r={0.03} at={[-1.25, 2.2, 0]} m={DARK} /><Box size={[1.0, 0.08, 1.3]} r={0.03} at={[0, 2.18, 0]} m={DARK} /><Box size={[0.5, 0.14, 0.6]} r={0.06} at={[-0.15, 2.24, 0]} m={LEATHER} /><Box size={[0.14, 0.56, 0.6]} r={0.06} at={[-0.42, 2.46, 0]} m={LEATHER} />
      <Box size={[0.03, 0.46, 1.3]} r={0.015} at={[0.52, 2.42, 0]} turn={[0, 0, 0.5]} m={GLASS} /><Pipe through={[[-0.6, 2.1, 0.78], [-0.6, 2.9, 0.74], [-0.6, 3.04, 0.5], [-0.6, 3.04, -0.5], [-0.6, 2.9, -0.74], [-0.6, 2.1, -0.78]]} r={0.05} m={CHROME} />{[-0.5, -0.17, 0.17, 0.5].map((z) => <Disc key={z} r={0.11} w={0.12} facing="x" at={[-0.55, 3.14, z]} m={LAMP} />)}
      {/* it has teeth */}
      <Box size={[0.1, 0.3, 1.1]} r={0.04} at={[2.0, 1.72, 0]} m={DARK} />{[-0.42, -0.21, 0, 0.21, 0.42].map((z) => <mesh key={z} material={CREAM} position={[2.06, 1.8, z]} rotation-x={Math.PI}><coneGeometry args={[0.09, 0.2, 4]} /></mesh>)}{[-0.31, -0.1, 0.1, 0.31].map((z) => <mesh key={z} material={CREAM} position={[2.06, 1.64, z]}><coneGeometry args={[0.08, 0.16, 4]} /></mesh>)}
      {BOTH.map((s) => (
        <group key={s}>
          <Box size={[0.18, 0.16, 0.34]} r={0.05} at={[1.96, 2.0, s * 0.56]} turn={[0, -s * 0.4, s * 0.1]} m={LAMP} /><Box size={[0.05, 0.12, 0.3]} r={0.02} at={[-2.08, 2.0, s * 0.56]} m={TAIL} />
          {[[0.6, 0.26], [0.1, 0.3], [-0.4, 0.26]].map(([x, h], i) => <mesh key={x} material={i % 2 ? YELLOW : CREAM} position={[1.0 + x, 1.86, s * 0.88]} rotation-z={Math.PI / 2} scale={[1, 1, 0.12]}><coneGeometry args={[h / 2.4, 0.9, 4]} /></mesh>)}
          <Rod a={[-0.75, 2.1, s * 0.7]} b={[-0.85, 2.9, s * 0.7]} r={0.07} m={CHROME} />
          <Hoop r={0.98} tube={0.05} at={[1.36, 1.0, s * 0.7]} arc={Math.PI} m={DARK} /><Hoop r={0.98} tube={0.05} at={[-1.36, 1.0, s * 0.7]} arc={Math.PI} m={DARK} />
          {[1.36, -1.36].map((x) => <group key={x}><Rod a={[x, 0.96, s * 0.6]} b={[x * 0.55, 1.4, s * 0.4]} r={0.06} m={YELLOW} /><Rod a={[x * 0.9, 1.0, s * 0.5]} b={[x * 0.8, 1.6, s * 0.5]} r={0.07} m={CHROME} /></group>)}
          <Wheel x={1.36} z={s * 1.02} r={0.94} w={0.66} rim={YELLOW} spokes={6} thick={0.16} knobs /><Wheel x={-1.36} z={s * 1.02} r={0.94} w={0.66} rim={YELLOW} spokes={6} thick={0.16} knobs />
        </group>
      ))}
      <Rod a={[1.36, 0.94, -0.8]} b={[1.36, 0.94, 0.8]} r={0.09} m={GREY} /><Rod a={[-1.36, 0.94, -0.8]} b={[-1.36, 0.94, 0.8]} r={0.09} m={GREY} /><Plate x={-2.12} y={1.78} w={0.46} back />
      {driver && <Driver at={[-0.14, 2.04, 0]} scale={0.58} />}
    </>
  );
}
