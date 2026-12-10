"use client";

import type { ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { live, onAct, onRewind, useStage } from "../live";
import { Cat } from "../Cat";
import { Hero } from "../Hero";
import { paint } from "../materials";
import { W, H, makePainting } from "./painting";

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const PAINTS = ["#e5383b", "#f9c80e", "#2a9d5c", "#2f7de1", "#8a3fd1", "#ff7a1a"];

/** The picture every Indian child draws. First in pencil, then flooded with paint, then yours to ruin. */
export function Sketch() {
  const page = useMemo(makePainting, []);
  const dab = useRef({ hue: 0, x: -1, y: -1 });

  const splash = (x: number, y: number, size: number) => {
    page.dab(x, y, size, PAINTS[Math.floor(dab.current.hue) % PAINTS.length]);
  };
  useEffect(() => onAct(1, () => {
    for (let i = 0; i < 7; i++) { dab.current.hue += 1; splash(W * (0.12 + Math.random() * 0.76), H * (0.12 + Math.random() * 0.76), 60 + Math.random() * 110); }
  }));
  useEffect(() => onRewind(1, page.wipe), [page]);
  useEffect(() => () => page.texture.dispose(), [page]);

  useStage(1, (local) => {
    page.show(clamp01((local - 0.1) / 0.28), clamp01((local - 0.4) / 0.26));
    if (local < 0.97) live.fx.fill = 0.06 + 1.1 * clamp01((local - 0.4) / 0.3) ** 1.4;
  });

  const move = (e: ThreeEvent<PointerEvent>) => {
    if (!e.uv) return;
    const x = e.uv.x * W, y = (1 - e.uv.y) * H, d = dab.current;
    if (Math.hypot(x - d.x, y - d.y) < 14) return;
    d.x = x; d.y = y; d.hue += 0.06;
    splash(x, y, 22 + Math.random() * 18);
  };

  return (
    <group>
      <Cat stop={1} at={[-4.1, 0, 3.6]} turn={0.2} posto={[-2.9, 0, 3.9]} />
      <group position={[1.4, 0, -5.4]} rotation-y={-0.16} scale={0.86}>
        <group position-y={4.5} rotation-x={-0.1}>
          <mesh onPointerMove={move} onPointerDown={move}>
            <planeGeometry args={[12.6, 8.4]} />
            <meshBasicMaterial map={page.texture} toneMapped={false} />
          </mesh>
          <mesh position-z={-0.12} material={paint("#b98a55")} castShadow><boxGeometry args={[13.2, 9, 0.16]} /></mesh>
          {[-4.4, 4.4].map((x) => <mesh key={x} position={[x, 0, -0.5]} material={paint("#8a5a2b")} castShadow><boxGeometry args={[0.36, 9.8, 0.36]} /></mesh>)}
        </group>
        <mesh position={[0, 0.2, 0.2]} material={paint("#8a5a2b")} castShadow><boxGeometry args={[11, 0.35, 0.8]} /></mesh>
      </group>
      <Hero at={[7.9, 0, -2.6]} turn={-0.7} age={0.16} pose="raise" scale={1.4} />

      {/* paint pots and a fat pencil */}
      {[["#e5383b", -6.6], ["#f9c80e", -5.4], ["#2f7de1", -6.2]].map(([c, x], i) => (
        <group key={i} position={[x as number, 0, 2.2 + i * 0.9]}>
          <mesh position-y={0.4} material={paint("#ffffff")} castShadow><cylinderGeometry args={[0.46, 0.4, 0.8, 20]} /></mesh>
          <mesh position-y={0.79} material={paint(c as string)}><cylinderGeometry args={[0.4, 0.4, 0.06, 20]} /></mesh>
        </group>
      ))}
      <group position={[5.2, 0.26, 3.6]} rotation={[0, 0.35, Math.PI / 2]}>
        <mesh material={paint("#f2a71b")} castShadow><cylinderGeometry args={[0.26, 0.26, 4.4, 6]} /></mesh>
        <mesh material={paint("#eac9a0")} position-y={2.55} castShadow><coneGeometry args={[0.26, 0.7, 6]} /></mesh>
        <mesh material={paint("#34343f")} position-y={2.82}><coneGeometry args={[0.09, 0.24, 6]} /></mesh>
        <mesh material={paint("#e86a78")} position-y={-2.35}><cylinderGeometry args={[0.26, 0.26, 0.4, 12]} /></mesh>
      </group>

      {/* the wall: a stack of sketchbooks */}
      {["#16205c", "#d7263d", "#2a9d5c", "#f9c80e"].map((c, i) => <mesh key={c} position={[12.3, 0.4 + i * 0.8, 0]} rotation-y={i * 0.12 - 0.2} material={paint(c)} castShadow><boxGeometry args={[1.8, 0.76, 4.6]} /></mesh>)}
    </group>
  );
}
