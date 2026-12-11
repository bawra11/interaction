"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { useRemix } from "@/features/remix";
import { boardTexture, canvasTexture, displayFont } from "../materials";
import { Box, CHROME, CREAM, DARK, DARK_GLASS, Disc, GREY, Hoop, LAMP, AMBER, LEATHER, Rod, RUBBER, STEEL, TAIL, Wheel } from "./kit";
import { Hatch } from "./Rider";
import { useColour } from "./store";

const BOTH = [1, -1] as const;
/** The seats behind the glass. */
const SEAT = new THREE.MeshStandardMaterial({ color: "#3b5f9a", roughness: 0.3 });

/** Words painted on a see-through sheet, the way Kolkata buses wear them. */
function lettering(text: string, colour: string, w: number, h: number) {
  return new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTexture(w, h, (c) => {
    c.fillStyle = colour; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = `${h * 0.8}px ${displayFont()}`;
    c.font = `${h * 0.8 * Math.min(1, (w * 0.94) / c.measureText(text).width)}px ${displayFont()}`;
    c.fillText(text, w / 2, h * 0.54);
  }) });
}

type Pt = [number, number];
const shape = (points: Pt[]) => new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
const HALF = 0.97;
/** Everything leans in a little towards the roof, the sides and what is stuck on them alike. */
function lean(g: THREE.BufferGeometry) {
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * (1 - (p.getY(i) - 0.35) * 0.065));
  return g;
}
/** The side of a van: a stub of a bonnet, a steep windscreen, and then all roof. */
export const SHELL = (() => {
  const outline: Pt[] = [[2.28, 0.36], [2.31, 0.72], [2.2, 1.06], [2.08, 1.2], [1.6, 1.47], [0.86, 2.18], [0.62, 2.32], [0.3, 2.4], [-0.3, 2.42], [-1.95, 2.42], [-2.16, 2.36], [-2.23, 2.2], [-2.3, 0.7], [-2.3, 0.36]];
  const solid = new THREE.ExtrudeGeometry(shape(outline), { depth: HALF * 2 - 0.3, bevelThickness: 0.15, bevelSize: 0.13, bevelOffset: -0.13, bevelSegments: 4 });
  return toCreasedNormals(lean(solid.translate(0, 0, 0.15 - HALF)), 0.7);
})();
export const flat = (points: Pt[], out: number) => lean(new THREE.ExtrudeGeometry(shape(points), { depth: 0.05, bevelEnabled: false }).translate(0, 0, HALF - 0.05 + out));
export const bar = (x0: number, x1: number, y0: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/** What is on each side, from the skin outwards. */
const SIDE: [THREE.BufferGeometry, THREE.Material | "stripe"][] = [
  [flat(bar(-2.2, 2.2, 0.36, 0.56), 0.008), STEEL],
  [flat(bar(-2.24, 2.2, 0.54, 0.77), 0.016), DARK],
  [flat([[-2.2, 1.0], [2.0, 1.0], [1.9, 1.07], [0.2, 1.11], [-2.2, 1.11]], 0.008), "stripe"],
  [flat([[-1.96, 1.36], [-1.88, 1.28], [0.24, 1.28], [0.24, 2.08], [0.16, 2.14], [-1.86, 2.14], [-1.96, 2.04]], 0.01), DARK_GLASS],
  [flat([[0.42, 1.3], [1.28, 1.3], [1.46, 1.46], [0.84, 2.07], [0.42, 2.09]], 0.01), DARK_GLASS],
  ...[0.33, -0.72].map((x): [THREE.BufferGeometry, THREE.Material] => [flat(bar(x - 0.012, x + 0.012, 0.77, 2.2), 0.018), DARK]),
  [flat(bar(1.34, 1.36, 0.77, 1.3), 0.018), DARK],
  ...[-0.25, -1.3].map((x): [THREE.BufferGeometry, THREE.Material] => [flat(bar(x - 0.3, x + 0.3, 1.4, 1.92), 0.016), SEAT]),
];

/** The red toy bus. Route 11, full of itself, and shaped like the van that takes every family to every wedding. */
export function Bus({ driver }: { driver?: boolean }) {
  const bus = useRemix((r) => r.bus);
  const coat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.6 }), []);
  const stripe = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.6 }), []);
  const board = useMemo(() => new THREE.MeshBasicMaterial(), []);
  const words = useMemo(() => ({ side: lettering("SOME ASSEMBLY REQUIRED", "#fff6da", 1024, 66), back: lettering("HORN PLEASE. THEN SORRY PLEASE.", "#14151d", 512, 44), roof: lettering("bWr", "#14151d", 256, 150) }), []);
  const colour = useColour("bus");
  useEffect(() => { coat.color.set(colour); stripe.color.set(bus.stripe); }, [bus, colour, coat, stripe]);
  useEffect(() => {
    board.map = boardTexture(bus.number, "#14151d", "#f9c80e");
    board.needsUpdate = true;
    return () => board.map?.dispose();
  }, [bus.number, board]);

  return (
    <>
      <mesh geometry={SHELL} material={coat} />
      {/* the glass: one dark band down each side, a steep windscreen, and the driver's window */}
      {BOTH.map((s) => (
        <group key={s} scale={[1, 1, s]}>
          {SIDE.map(([geo, m], i) => <mesh key={i} geometry={geo} material={m === "stripe" ? stripe : m} />)}
          <mesh material={words.side} position={[0.04, 0.655, 0.992]} scale-x={s}><planeGeometry args={[1.66, 0.107]} /></mesh>
          {/* sliding door: rail, handles, step */}
          <Rod a={[-0.72, 1.19, 0.935]} b={[-1.56, 1.19, 0.935]} r={0.03} m={CHROME} />
          {[0.5, 0.12].map((x) => <Box key={x} size={[0.22, 0.05, 0.06]} r={0.02} at={[x, 1.18, 0.94]} m={DARK} />)}
          <Box size={[0.9, 0.05, 0.16]} at={[-0.2, 0.3, 0.92]} m={GREY} />
          {/* face: sweeping lamps, fog lamps, big mirrors */}
          <Box size={[0.2, 0.2, 0.42]} r={0.08} at={[2.08, 1.03, 0.64]} turn={[0, 0.35, 0.2]} m={DARK} /><Box size={[0.2, 0.12, 0.34]} r={0.05} at={[2.105, 1.035, 0.645]} turn={[0, 0.35, 0.2]} m={LAMP} />
          <Disc r={0.07} w={0.08} facing="x" at={[2.35, 0.52, 0.66]} m={LAMP} />
          <Box size={[0.08, 0.06, 0.2]} r={0.02} at={[2.25, 0.84, 0.76]} m={AMBER} />
          <Rod a={[1.3, 1.45, 0.9]} b={[1.36, 1.5, 1.12]} r={0.035} m={DARK} /><Box size={[0.12, 0.42, 0.22]} r={0.05} at={[1.36, 1.54, 1.2]} m={DARK} />
          {/* tail lamps as tall as a child */}
          <Box size={[0.1, 0.34, 0.16]} r={0.03} at={[-2.28, 1.2, 0.8]} m={TAIL} /><Box size={[0.1, 0.14, 0.16]} r={0.03} at={[-2.29, 0.94, 0.81]} m={AMBER} />
          <Box size={[0.04, 0.3, 0.34]} r={0.01} at={[-1.92, 0.3, 0.86]} m={RUBBER} /><Box size={[0.04, 0.3, 0.34]} r={0.01} at={[1.12, 0.3, 0.86]} m={RUBBER} />
          <Box size={[0.12, 0.06, 0.04]} r={0.01} at={[-2.08, 0.655, 0.975]} m={AMBER} />
          {[1.5, -1.42].map((x) => <group key={x}><Disc r={0.54} w={0.1} at={[x, 0.56, 0.93]} m={DARK} /><Hoop r={0.54} tube={0.05} at={[x, 0.56, 0.975]} arc={Math.PI} m={DARK} /></group>)}
        </group>
      ))}
      <Box size={[0.96, 0.05, 1.5]} r={0.02} at={[1.2, 1.85, 0]} turn={[0, 0, -0.765]} m={DARK_GLASS} />
      {BOTH.map((s) => <Rod key={s} a={[1.53, 1.56, s * 0.5]} b={[1.28, 1.82, s * 0.5 - 0.42]} r={0.018} m={DARK} />)}

      {/* nose: a grille with two chrome smiles, and a bumper you can lean on */}
      <Box size={[0.1, 0.24, 1.02]} r={0.05} at={[2.24, 0.98, 0]} m={DARK} />
      {[0.93, 1.03].map((y) => <Box key={y} size={[0.1, 0.03, 0.94]} r={0.01} at={[2.262, y, 0]} m={CHROME} />)}
      <Box size={[0.34, 0.38, 1.94]} r={0.12} at={[2.2, 0.5, 0]} m={DARK} /><Box size={[0.06, 0.1, 0.9]} r={0.03} at={[2.37, 0.48, 0]} m={GREY} />

      {/* back: two doors, two windows, one motto */}
      {BOTH.map((s) => <group key={s}><Box size={[0.06, 0.72, 0.68]} r={0.06} at={[-2.25, 1.72, s * 0.4]} turn={[0, 0, 0.05]} m={DARK_GLASS} /><Rod a={[-2.31, 1.14, s * 0.1]} b={[-2.31, 1.3, s * 0.1]} r={0.025} m={CHROME} /></group>)}
      <Box size={[0.03, 1.5, 0.025]} r={0} at={[-2.285, 1.35, 0]} m={DARK} />
      <mesh material={words.back} position={[-2.33, 0.84, 0]} rotation-y={-Math.PI / 2}><planeGeometry args={[1.5, 0.13]} /></mesh>
      <Box size={[0.24, 0.26, 1.96]} r={0.09} at={[-2.24, 0.5, 0]} m={DARK} />

      {/* roof: ribs, a hatch that says who built it, the route boards and a rack with somebody's luggage */}
      <Hatch at={[0.1, 2.52, 0]} driver={driver} scale={0.66} />
      <group position={[0.02, 2.46, 0]}><Box size={[1.2, 0.12, 1.1]} r={0.06} m={stripe} /><mesh material={words.roof} position={[-0.46, 0.066, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[0.26, 0.16]} /></mesh></group>
      {BOTH.map((s) => <mesh key={s} position={s > 0 ? [0.86, 2.44, 0] : [-2.2, 2.28, 0]} rotation-z={s > 0 ? 0 : 0.05} material={s > 0 ? [board, DARK, DARK, DARK, DARK, DARK] : [DARK, board, DARK, DARK, DARK, DARK]}><boxGeometry args={[0.16, s > 0 ? 0.42 : 0.3, s > 0 ? 1.15 : 0.82]} /></mesh>)}
      {BOTH.map((s) => <group key={s}><Rod a={[-2, 2.6, s * 0.72]} b={[-0.75, 2.6, s * 0.72]} r={0.03} m={CHROME} />{[-2, -1.38, -0.75].map((x) => <Rod key={x} a={[x, 2.38, s * 0.72]} b={[x, 2.6, s * 0.72]} r={0.025} m={CHROME} />)}</group>)}
      {[-2, -1.38, -0.75].map((x) => <Rod key={x} a={[x, 2.6, 0.72]} b={[x, 2.6, -0.72]} r={0.025} m={CHROME} />)}
      <group position={[-1.66, 2.66, 0.14]}><Box size={[0.62, 0.36, 0.8]} r={0.06} m={LEATHER} />{[-0.17, 0.17].map((x) => <Box key={x} size={[0.06, 0.38, 0.82]} r={0.02} at={[x, 0, 0]} m={CREAM} />)}</group>
      <group position={[-1.05, 2.62, -0.2]}><Box size={[0.46, 0.28, 0.56]} r={0.1} m={GREY} /><Rod a={[-0.23, 0.15, -0.28]} b={[0.23, 0.15, 0.28]} r={0.02} m={CREAM} /><Rod a={[-0.23, 0.15, 0.28]} b={[0.23, 0.15, -0.28]} r={0.02} m={CREAM} /></group>

      {[1.5, -1.42].flatMap((x) => BOTH.map((s) => <Wheel key={`${x}${s}`} x={x} z={s * 0.93} r={0.45} w={0.34} rim={STEEL} spokes={6} thick={0.16} />))}
    </>
  );
}
