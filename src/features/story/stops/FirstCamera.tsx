"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Cat } from "../Cat";
import { Hero } from "../Hero";
import { live, onAct, say, useStage } from "../live";
import { canvasTexture, paint } from "../materials";

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);
const SNAPS = ["Overexposed. Like most portfolios.", "Nice. Your thumb has good composition.", "I'd fix it in post. I'd fix you in post."];

/** An old Kolkata house front: louvred shutters, a balcony, and a hundred years of rain. */
function facade(seed: number, w: number, h: number) {
  return canvasTexture(w * 64, h * 64, (c) => {
    const W = w * 64, H = h * 64, grey = ["#8d8a84", "#a8a49b", "#767370", "#b4aea2"][seed % 4];
    c.fillStyle = grey;
    c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(20,18,16,${0.03 + (i % 5) * 0.015})`; c.fillRect(((i * 97 + seed * 31) % W), (i * 61) % (H * 0.5), 6 + (i % 4) * 5, H); }
    for (let floor = 0; floor < Math.floor(h / 2.4); floor++)
      for (let i = 0; i < Math.floor(w / 1.7); i++) {
        const x = 34 + i * 104, y = 34 + floor * 150;
        c.fillStyle = "#3b3936"; c.fillRect(x - 6, y - 6, 72, 112);
        c.fillStyle = (i + floor + seed) % 3 ? "#5d5a55" : "#161514"; c.fillRect(x, y, 28, 100); c.fillRect(x + 32, y, 28, 100);
        c.strokeStyle = "#25231f"; c.lineWidth = 2;
        for (let k = 1; k < 11; k++) { c.beginPath(); c.moveTo(x, y + k * 9); c.lineTo(x + 60, y + k * 9); c.stroke(); }
        c.fillStyle = "#d8d3c8"; c.fillRect(x - 10, y - 16, 80, 8);
      }
    c.fillStyle = "#2a2826"; c.fillRect(0, H - 130, W, 130);
    for (let i = 0; i < W / 150; i++) { c.fillStyle = "#504c47"; c.fillRect(16 + i * 150, H - 116, 118, 116); c.fillStyle = "#6d6861"; for (let k = 0; k < 12; k++) c.fillRect(16 + i * 150, H - 116 + k * 10, 118, 4); }
  });
}

/** The first camera: far too much zoom, and all of it used. Scroll to zoom, then pull focus. */
export function FirstCamera() {
  const barrel = useRef<THREE.Group>(null!);
  const inner = useRef<THREE.Group>(null!);
  const shots = useRef({ at: -9, now: 0, count: 0 });
  const houses = useMemo(() => [[-9.5, 5, 9], [-4.4, 4.6, 7.4], [0.6, 5, 10], [5.8, 5.2, 8], [10.8, 4.4, 9.4]].map(([x, w, h], i) => ({ x, w, h, m: new THREE.MeshStandardMaterial({ map: facade(i, w, h), roughness: 1 }) })), []);
  const wires = useMemo(() => [-6.6, -5.6, -4.8].map((z, i) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([-15, -5, 5, 15].map((x, k) => new THREE.Vector3(x, 7.2 - (k % 2 ? 0 : 0.2) - i * 0.22 - Math.abs(Math.sin(k * 1.6)) * 0.5, z))), 40, 0.025, 5)), []);

  useEffect(() => onAct(3, () => { const s = shots.current; s.at = s.now; say(3, SNAPS[s.count++ % SNAPS.length]); }), []);

  useStage(3, (local, _, t) => {
    const s = shots.current;
    s.now = t;
    const zoom = smooth(clamp01((local - 0.26) / 0.22));
    const out = smooth(clamp01((local - 0.7) / 0.14));
    inner.current.position.z = zoom * 1.1;
    barrel.current.rotation.z = clamp01((local - 0.5) / 0.16) * 2.2;
    if (local > 0.9) return;
    live.fx.fov = 33 - 9 * zoom * (1 - out);
    const focus = local < 0.46 ? clamp01((local - 0.3) / 0.12) : 1 - clamp01((local - 0.5) / 0.14);
    live.fx.blur = 13 * focus * live.dpr;
    live.fx.flash = clamp01(1 - (t - s.at) / 0.55) ** 2;
  });

  const body = paint("#26262a", 0.45), trim = paint("#4a4a50", 0.3), glass = paint("#0d1526", 0.05);
  return (
    <group>
      <Cat stop={3} at={[1.5, 5.5, -6.2]} turn={-0.3} posto={[-0.1, 4.8, -5.9]} />
      {houses.map((h) => <mesh key={h.x} material={h.m} position={[h.x, h.h / 2, -9.6]} receiveShadow><boxGeometry args={[h.w, h.h, 3]} /></mesh>)}
      {wires.map((g, i) => <mesh key={i} geometry={g} material={body} />)}
      {[-1.1, 1.1].map((z) => <mesh key={z} rotation-x={-Math.PI / 2} position={[0, 0.02, z * 0.8]}><planeGeometry args={[34, 0.12]} /><meshBasicMaterial color="#5b5b5b" /></mesh>)}

      {/* the superzoom on its tripod */}
      <group position={[1.2, 3.4, -6]} rotation={[0.06, -0.28, 0]}>
        <mesh material={body} castShadow><boxGeometry args={[4.6, 2.7, 1.9]} /></mesh>
        <mesh material={body} position={[-1.95, -0.1, 0.5]} castShadow><cylinderGeometry args={[0.62, 0.7, 2.9, 20]} /></mesh>
        <mesh material={body} position={[0.5, 1.6, 0]} castShadow><boxGeometry args={[1.7, 0.8, 1.6]} /></mesh>
        <mesh material={trim} position={[-1.9, 1.42, 0.4]} castShadow><cylinderGeometry args={[0.32, 0.32, 0.25, 20]} /></mesh>
        <mesh material={trim} position={[0.5, 2.04, 0]}><boxGeometry args={[0.8, 0.1, 0.8]} /></mesh>
        <group position={[0.55, -0.1, 0.95]}>
          <group ref={barrel}>
            <mesh material={trim} rotation-x={Math.PI / 2} position-z={0.5} castShadow><cylinderGeometry args={[1.28, 1.32, 1.1, 40]} /></mesh>
            {Array.from({ length: 18 }, (_, i) => <mesh key={i} material={body} position={[Math.cos(i * 0.349) * 1.3, Math.sin(i * 0.349) * 1.3, 0.55]} rotation-z={i * 0.349}><boxGeometry args={[0.1, 0.2, 0.7]} /></mesh>)}
          </group>
          <group ref={inner}>
            <mesh material={body} rotation-x={Math.PI / 2} position-z={0.7} castShadow><cylinderGeometry args={[1.04, 1.04, 2, 40]} /></mesh>
            <mesh material={trim} position-z={1.7}><torusGeometry args={[1, 0.1, 10, 40]} /></mesh>
            <mesh material={glass} position-z={1.45} scale-z={0.35}><sphereGeometry args={[0.95, 32, 20]} /></mesh>
            <mesh position={[-0.3, 0.36, 1.8]} rotation-z={0.6} scale={[1.6, 0.7, 1]}><circleGeometry args={[0.17, 20]} /><meshBasicMaterial color="#ffffff" /></mesh>
          </group>
        </group>
        {[-0.9, 0.1, 1.1].map((x, i) => <mesh key={x} material={trim} position={[x * 0.8, -2.5, [0.4, -0.7, 0.4][i]]} rotation={[[-0.16, 0.2, -0.16][i], 0, x * 0.22]} castShadow><cylinderGeometry args={[0.1, 0.13, 2.9, 10]} /></mesh>)}
      </group>

      <Hero at={[6, 0, -3.4]} turn={-0.7} age={0.4} pose="hips" scale={1.25} />

      {/* the wall: two rolls of film */}
      {[0, 1].map((i) => (
        <group key={i} position={[12.4, 0.95 + i * 1.9, i * 0.3]}>
          <mesh material={paint(i ? "#e9e6dd" : "#d7263d")} castShadow><cylinderGeometry args={[1, 1, 1.4, 28]} /></mesh>
          {[-0.82, 0.82].map((y) => <mesh key={y} material={body} position-y={y} castShadow><cylinderGeometry args={[1.08, 1.08, 0.24, 28]} /></mesh>)}
        </group>
      ))}
    </group>
  );
}
