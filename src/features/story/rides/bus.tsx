"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useRemix } from "@/features/remix";
import { boardTexture, canvasTexture, displayFont } from "../materials";
import { Box, CHROME, CREAM, DARK, DARK_GLASS, Disc, GREY, Hoop, LAMP, AMBER, LEATHER, Pipe, Rod, RUBBER, TAIL, Wheel } from "./kit";

const BOTH = [1, -1] as const;

/** Words painted on a see-through sheet, the way Kolkata buses wear them. */
function lettering(text: string, colour: string, w: number, h: number) {
  return new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTexture(w, h, (c) => {
    c.fillStyle = colour; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = `${h * 0.8}px ${displayFont()}`;
    c.font = `${h * 0.8 * Math.min(1, (w * 0.94) / c.measureText(text).width)}px ${displayFont()}`;
    c.fillText(text, w / 2, h * 0.54);
  }) });
}

/** The red toy bus. Route 11, full of itself. */
export function Bus() {
  const { bus } = useRemix();
  const coat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.6 }), []);
  const stripe = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.6 }), []);
  const board = useMemo(() => new THREE.MeshBasicMaterial(), []);
  const words = useMemo(() => ({ side: lettering("SOME ASSEMBLY REQUIRED", "#fff6da", 1024, 80), back: lettering("HORN PLEASE. THEN SORRY PLEASE.", "#14151d", 512, 44), roof: lettering("bWr", "#14151d", 256, 150) }), []);
  useEffect(() => { coat.color.set(bus.body); stripe.color.set(bus.stripe); }, [bus, coat, stripe]);
  useEffect(() => {
    board.map = boardTexture(bus.number, "#14151d", "#f9c80e");
    board.needsUpdate = true;
    return () => board.map?.dispose();
  }, [bus.number, board]);

  return (
    <>
      <Box size={[4.6, 0.62, 2]} r={0.16} at={[0, 0.78, 0]} m={coat} />
      <Box size={[4.64, 0.2, 2.04]} r={0.06} at={[0, 1.16, 0]} m={stripe} />
      <Box size={[4.5, 0.82, 1.92]} r={0.16} at={[0, 1.62, 0]} m={coat} />
      <Box size={[4.6, 0.26, 2]} r={0.12} at={[0, 2.12, 0]} m={CREAM} />
      <Box size={[4.66, 0.06, 2.07]} r={0.03} at={[0, 0.52, 0]} m={DARK} />

      {/* roof: a hatch that says who built it, and a rack with somebody's luggage */}
      <group position={[0.62, 2.34, 0]}><Box size={[1.5, 0.2, 1.2]} r={0.1} m={stripe} /><mesh material={words.roof} position={[0, 0.106, 0]} rotation-x={-Math.PI / 2}><planeGeometry args={[1.36, 0.8]} /></mesh></group>
      {BOTH.map((s) => <group key={s}><Rod a={[-2, 2.5, s * 0.8]} b={[-0.2, 2.5, s * 0.8]} r={0.035} m={CHROME} /><Rod a={[s * 0.9 - 1.1, 2.5, 0.8]} b={[s * 0.9 - 1.1, 2.5, -0.8]} r={0.035} m={CHROME} />{[-2, -1.1, -0.2].map((x) => <Rod key={x} a={[x, 2.2, s * 0.8]} b={[x, 2.5, s * 0.8]} r={0.025} m={CHROME} />)}</group>)}
      <group position={[-1.5, 2.5, 0.2]}><Box size={[0.8, 0.42, 0.9]} r={0.06} m={LEATHER} />{[-0.22, 0.22].map((x) => <Box key={x} size={[0.07, 0.44, 0.92]} r={0.02} at={[x, 0, 0]} m={CREAM} />)}</group>
      <group position={[-0.65, 2.48, -0.3]}><Box size={[0.6, 0.34, 0.6]} r={0.1} m={GREY} /><Rod a={[-0.3, 0.18, -0.3]} b={[0.3, 0.18, 0.3]} r={0.02} m={CREAM} /><Rod a={[-0.3, 0.18, 0.3]} b={[0.3, 0.18, -0.3]} r={0.02} m={CREAM} /></group>
      {/* a spare tyre nobody has checked */}
      <mesh material={RUBBER} position={[-0.75, 2.38, 0.5]} rotation-x={Math.PI / 2}><torusGeometry args={[0.24, 0.1, 10, 24]} /></mesh>

      {/* route boards, front and back */}
      {BOTH.map((s) => <mesh key={s} position={[s * 2.2, 2.46, 0]} material={s > 0 ? [board, DARK, DARK, DARK, DARK, DARK] : [DARK, board, DARK, DARK, DARK, DARK]}><boxGeometry args={[0.16, 0.56, 1.5]} /></mesh>)}

      {/* face: split windscreen, wipers, a proper grille, chrome-rimmed lamps, winkers, mirrors */}
      {BOTH.map((s) => (
        <group key={s}>
          <Box size={[0.1, 0.72, 0.78]} r={0.04} at={[2.24, 1.58, s * 0.42]} m={DARK_GLASS} />
          <Rod a={[2.31, 1.26, s * 0.2]} b={[2.31, 1.72, s * 0.52]} r={0.018} m={DARK} />
          <Hoop r={0.19} tube={0.035} at={[2.36, 0.84, s * 0.66]} turn={[0, Math.PI / 2, 0]} m={CHROME} /><Disc r={0.18} w={0.1} facing="x" at={[2.33, 0.84, s * 0.66]} m={LAMP} />
          <Disc r={0.07} w={0.08} facing="x" at={[2.33, 1.08, s * 0.82]} m={AMBER} />
          <Rod a={[2.1, 1.86, s * 0.95]} b={[2.36, 1.8, s * 1.22]} r={0.025} m={DARK} /><Box size={[0.06, 0.36, 0.2]} r={0.03} at={[2.36, 1.68, s * 1.22]} m={DARK} />
          <Box size={[0.06, 0.26, 0.16]} at={[-2.3, 0.84, s * 0.8]} m={TAIL} /><Box size={[0.06, 0.1, 0.16]} at={[-2.3, 1.04, s * 0.8]} m={AMBER} />
          <Box size={[0.04, 0.34, 0.36]} r={0.01} at={[-1.96, 0.3, s * 0.92]} m={RUBBER} /><Box size={[0.04, 0.34, 0.36]} r={0.01} at={[0.9, 0.3, s * 0.92]} m={RUBBER} />
        </group>
      ))}
      <Box size={[0.08, 0.4, 0.8]} r={0.04} at={[2.3, 0.84, 0]} m={DARK} />
      {[0.7, 0.78, 0.86, 0.94].map((y) => <Box key={y} size={[0.1, 0.03, 0.74]} r={0.01} at={[2.31, y, 0]} m={CHROME} />)}
      <Box size={[0.1, 0.5, 1.4]} r={0.04} at={[-2.24, 1.66, 0]} m={DARK_GLASS} />
      <mesh material={words.back} position={[-2.325, 1.16, 0]} rotation-y={-Math.PI / 2}><planeGeometry args={[1.8, 0.16]} /></mesh>
      {/* the ladder up to the luggage */}
      {[-0.2, 0.2].map((z) => <Rod key={z} a={[-2.36, 0.7, z]} b={[-2.36, 2.3, z]} r={0.025} m={CHROME} />)}{[0.9, 1.2, 1.5, 1.8, 2.1].map((y) => <Rod key={y} a={[-2.36, y, -0.2]} b={[-2.36, y, 0.2]} r={0.02} m={CHROME} />)}
      <Box size={[0.2, 0.24, 2.1]} r={0.08} at={[2.32, 0.5, 0]} m={DARK} /><Box size={[0.2, 0.24, 2.1]} r={0.08} at={[-2.32, 0.5, 0]} m={DARK} />
      {[0.5, -0.5].map((z) => <Pipe key={z} through={[[2.42, 0.44, z - 0.12], [2.5, 0.4, z], [2.42, 0.44, z + 0.12]]} r={0.03} m={CHROME} />)}

      {/* sides: windows with bars, painted words, black arches */}
      {BOTH.map((s) => (
        <group key={s}>
          {[0, 1, 2, 3].map((i) => (
            <group key={i} position={[-1.6 + i * 0.96, 1.64, s * 0.95]}>
              <Box size={[0.86, 0.58, 0.06]} r={0.06} m={CREAM} /><Box size={[0.76, 0.48, 0.1]} r={0.05} m={DARK_GLASS} />
              {[-0.08, 0.08].map((y) => <Rod key={y} a={[-0.4, y, s * 0.06]} b={[0.4, y, s * 0.06]} r={0.016} m={CHROME} />)}
            </group>
          ))}
          <mesh material={words.side} position={[0.02, 0.86, s * 1.012]} rotation-y={s > 0 ? 0 : Math.PI}><planeGeometry args={[1.9, 0.15]} /></mesh>
          {[1.45, -1.4].map((x) => <group key={x}><Disc r={0.56} w={0.04} at={[x, 0.5, s * 1]} m={DARK} /><Hoop r={0.56} tube={0.045} at={[x, 0.5, s * 1.01]} arc={Math.PI} m={stripe} /></group>)}
        </group>
      ))}
      {[1.45, -1.4].flatMap((x) => BOTH.map((s) => <Wheel key={`${x}${s}`} x={x} z={s * 0.92} r={0.47} w={0.34} rim={CREAM} spokes={6} thick={0.16} />))}
      {/* The trick wheel under the nose: it turns the bus away from every wall. */}
      <group name="finger" position={[1.95, 0.26, 0]}><Hoop r={0.2} tube={0.08} m={stripe} /></group>
    </>
  );
}
