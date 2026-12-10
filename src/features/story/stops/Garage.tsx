"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Cat } from "../Cat";
import { Hero } from "../Hero";
import { Lamp } from "../Lamps";
import { onAct, onRewind, say, useStage } from "../live";
import { canvasTexture } from "../materials";

const SAY = ["The dream: a roadster and a tourer. That's about 40 websites.", "The honest one: a box on wheels and a bike that likes bad roads. 12 websites."];
const metal = (colour: string, roughness = 0.25) => new THREE.MeshStandardMaterial({ color: colour, roughness, metalness: 0.35 });

function shape(d: [number, number][]) { return new THREE.Shape(d.map(([x, y]) => new THREE.Vector2(x, y))); }
/** A car side drawn as a smooth outline, given width. */
function carBody(points: [number, number][], width: number, curve = 0.5) {
  const line = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, "catmullrom", curve).getPoints(90);
  return new THREE.ExtrudeGeometry(shape(line.map((p) => [p.x, p.y])), { depth: width, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.16, bevelSegments: 4 }).translate(0, 0, -width / 2);
}

function Wheel({ x, z, r, w = 0.34, rim }: { x: number; z: number; r: number; w?: number; rim: THREE.Material }) {
  return (
    <group position={[x, r, z]} rotation-x={Math.PI / 2}>
      <mesh material={RUBBER} castShadow><cylinderGeometry args={[r, r, w, 30]} /></mesh>
      <mesh material={rim}><cylinderGeometry args={[r * 0.66, r * 0.66, w + 0.03, 24]} /></mesh>
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} material={RUBBER} rotation-y={(i * Math.PI) / 5} position-y={0.02}><boxGeometry args={[r * 1.2, w + 0.02, r * 0.1]} /></mesh>)}
    </group>
  );
}
const RUBBER = new THREE.MeshStandardMaterial({ color: "#0c0c10", roughness: 0.8 });
const GLASS = new THREE.MeshStandardMaterial({ color: "#9fc2e8", roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.5 });
const DARK = new THREE.MeshStandardMaterial({ color: "#191a21", roughness: 0.6 });
const CHROME = metal("#d9dde6", 0.18);
const LAMP = new THREE.MeshBasicMaterial({ color: "#fff6d8", toneMapped: false });
const TAIL = new THREE.MeshBasicMaterial({ color: "#ff2238", toneMapped: false });

function Roadster() {
  const paint = useMemo(() => metal("#1f63d8"), []);
  const body = useMemo(() => carBody([[-2.35, 0.5], [-2.3, 0.98], [-1.5, 1.14], [-0.9, 1.06], [0.5, 1.02], [1.6, 0.94], [2.35, 0.72], [2.4, 0.44], [0, 0.34]], 1.75, 0.3), []);
  return (
    <group>
      <mesh geometry={body} material={paint} castShadow />
      <mesh material={DARK} position={[-0.75, 1.08, 0]}><boxGeometry args={[1.3, 0.2, 1.4]} /></mesh>
      {[-0.38, 0.38].map((z) => <group key={z} position={[-1, 1.22, z]}><mesh material={metal("#8a3a22", 0.7)} castShadow><boxGeometry args={[0.2, 0.5, 0.46]} /></mesh><mesh material={DARK} position={[-0.22, 0.12, 0]}><torusGeometry args={[0.18, 0.05, 8, 16, Math.PI]} /></mesh></group>)}
      <mesh material={GLASS} position={[0.02, 1.32, 0]} rotation-z={0.62}><boxGeometry args={[0.05, 0.62, 1.5]} /></mesh>
      {[-0.62, 0.62].map((z) => <mesh key={z} material={LAMP} position={[2.36, 0.74, z]} scale={[0.5, 0.5, 1]}><sphereGeometry args={[0.24, 16, 12]} /></mesh>)}
      {[-0.62, 0.62].map((z) => <mesh key={z} material={TAIL} position={[-2.44, 0.86, z]}><boxGeometry args={[0.06, 0.1, 0.5]} /></mesh>)}
      <mesh material={DARK} position={[2.48, 0.5, 0]}><boxGeometry args={[0.1, 0.22, 1]} /></mesh>
      {[1.5, -1.5].flatMap((x) => [0.92, -0.92].map((z) => <Wheel key={`${x}${z}`} x={x} z={z} r={0.46} rim={CHROME} />))}
    </group>
  );
}

function Boxy() {
  const paint = useMemo(() => metal("#3f7d3a", 0.45), []);
  return (
    <group position-y={0.28}>
      <mesh material={paint} position={[0, 0.82, 0]} castShadow><boxGeometry args={[4, 0.85, 1.8]} /></mesh>
      <mesh material={paint} position={[-0.6, 1.62, 0]} castShadow><boxGeometry args={[2.7, 0.8, 1.7]} /></mesh>
      <mesh material={DARK} position={[-0.6, 2.06, 0]} castShadow><boxGeometry args={[2.8, 0.12, 1.8]} /></mesh>
      {[0.87, -0.87].map((z) => [-1.35, -0.2].map((x) => <mesh key={`${x}${z}`} material={GLASS} position={[x, 1.64, z]}><boxGeometry args={[0.95, 0.5, 0.04]} /></mesh>))}
      <mesh material={GLASS} position={[0.77, 1.64, 0]}><boxGeometry args={[0.04, 0.5, 1.45]} /></mesh>
      <mesh material={DARK} position={[2.03, 0.85, 0]}><boxGeometry args={[0.06, 0.42, 1.3]} /></mesh>
      {[-0.4, -0.2, 0, 0.2, 0.4].map((z) => <mesh key={z} material={paint} position={[2.07, 0.85, z]}><boxGeometry args={[0.05, 0.36, 0.07]} /></mesh>)}
      {[-0.65, 0.65].map((z) => <mesh key={z} material={LAMP} position={[2.06, 0.9, z]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.19, 0.19, 0.1, 20]} /></mesh>)}
      <mesh material={DARK} position={[2.12, 0.42, 0]}><boxGeometry args={[0.24, 0.26, 1.9]} /></mesh>
      <mesh material={DARK} position={[-2.12, 0.42, 0]}><boxGeometry args={[0.24, 0.26, 1.9]} /></mesh>
      <mesh material={RUBBER} position={[-2.14, 1.15, 0]} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.5, 0.5, 0.26, 24]} /></mesh>
      <group position-y={-0.28}>{[1.28, -1.28].flatMap((x) => [0.9, -0.9].map((z) => <Wheel key={`${x}${z}`} x={x} z={z} r={0.54} rim={DARK} />))}</group>
    </group>
  );
}

/** Two bikes from one frame: a fat smooth tourer, or a tall scruffy one. */
function Bike({ colour, rough }: { colour: string; rough?: boolean }) {
  const paint = useMemo(() => metal(colour, rough ? 0.6 : 0.25), [colour, rough]);
  const r = rough ? 0.6 : 0.56;
  return (
    <group>
      {[-0.98, 1.02].map((x) => (
        <group key={x} position={[x, r, 0]}>
          <mesh material={RUBBER} castShadow><torusGeometry args={[r - 0.12, 0.13, 10, 30]} /></mesh>
          <mesh material={CHROME} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.14, 0.14, 0.2, 12]} /></mesh>
          {rough ? [0, 1, 2, 3].map((i) => <mesh key={i} material={CHROME} rotation-z={(i * Math.PI) / 4}><boxGeometry args={[r * 1.6, 0.02, 0.02]} /></mesh>) : [0, 1, 2].map((i) => <mesh key={i} material={DARK} rotation-z={(i * Math.PI) / 3}><boxGeometry args={[r * 1.6, 0.09, 0.07]} /></mesh>)}
        </group>
      ))}
      <mesh material={DARK} position={[0, 0.68, 0]} castShadow><boxGeometry args={[0.85, 0.55, 0.42]} /></mesh>
      <mesh material={CHROME} position={[-0.45, 0.46, 0.28]} rotation-z={Math.PI / 2 - 0.12} castShadow><cylinderGeometry args={[0.08, 0.1, 1.3, 14]} /></mesh>
      <mesh material={paint} position={[0.22, 1.16, 0]} scale={[1.25, 0.72, 0.75]} castShadow><sphereGeometry args={[0.42, 22, 16]} /></mesh>
      <mesh material={DARK} position={[-0.5, 1.08, 0]} rotation-z={-0.06} castShadow><capsuleGeometry args={[0.16, 0.8, 6, 12]} /></mesh>
      <mesh material={DARK} position={[-0.5, 1.08, 0]} castShadow><boxGeometry args={[0.95, 0.16, 0.36]} /></mesh>
      <mesh material={CHROME} position={[0.86, 0.95, 0]} rotation-z={0.36} castShadow><cylinderGeometry args={[0.07, 0.07, 1.1, 10]} /></mesh>
      <mesh material={DARK} position={[0.66, 1.5, 0]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.04, 0.04, 1, 8]} /></mesh>
      <mesh material={LAMP} position={[0.95, 1.28, 0]} scale-x={0.6}><sphereGeometry args={[0.19, 18, 14]} /></mesh>
      {rough ? (
        <>
          <mesh material={DARK} position={[1.02, 1.28 + 0.0, 0]}><torusGeometry args={[0.24, 0.03, 8, 20]} /></mesh>
          {[-0.36, 0.36].map((z) => <mesh key={z} material={CHROME} position={[-0.85, 0.95, z]} castShadow><boxGeometry args={[0.62, 0.5, 0.26]} /></mesh>)}
          <mesh material={paint} position={[1.02, 1.05, 0]} rotation-z={0.1} castShadow><boxGeometry args={[0.8, 0.06, 0.28]} /></mesh>
        </>
      ) : (
        <>
          <mesh material={paint} position={[0.74, 1.2, 0]} scale={[0.9, 1, 1.15]} rotation-z={0.3} castShadow><sphereGeometry args={[0.36, 20, 16]} /></mesh>
          <mesh material={GLASS} position={[0.78, 1.68, 0]} rotation-z={0.42}><boxGeometry args={[0.04, 0.56, 0.62]} /></mesh>
          {[-0.4, 0.4].map((z) => <mesh key={z} material={paint} position={[-0.95, 0.96, z]} scale={[1.2, 0.85, 0.55]} castShadow><sphereGeometry args={[0.36, 18, 14]} /></mesh>)}
          <mesh material={paint} position={[-1, 1.36, 0]} scale={[1, 0.7, 1.1]} castShadow><sphereGeometry args={[0.32, 18, 14]} /></mesh>
        </>
      )}
      <mesh material={TAIL} position={[-1.1, 1.12, 0]}><boxGeometry args={[0.06, 0.1, 0.22]} /></mesh>
    </group>
  );
}

/** Two garages on one turntable. The headlights show the way out. */
export function Garage() {
  const table = useRef<THREE.Group>(null!);
  const beams = useRef<THREE.Group>(null!);
  const pick = useRef({ side: 0, turn: 0 });
  useEffect(() => onAct(10, () => { const p = pick.current; p.side += 1; say(10, SAY[p.side % 2]); }), []);
  useEffect(() => onRewind(10, () => { pick.current.side = 0; }), []);

  const beam = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffeab8", map: canvasTexture(8, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "#888"); g.addColorStop(1, "#000"); c.fillStyle = g; c.fillRect(0, 0, 8, 128); }), transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), []);
  const shutter = useMemo(() => canvasTexture(64, 256, (c) => { for (let y = 0; y < 256; y += 16) { const g = c.createLinearGradient(0, y, 0, y + 16); g.addColorStop(0, "#3b3f4f"); g.addColorStop(1, "#1c1e28"); c.fillStyle = g; c.fillRect(0, y, 64, 16); } }), []);

  useStage(10, (local, dt, t) => {
    const p = pick.current;
    p.turn += (p.side - p.turn) * (1 - Math.exp(-dt * 4));
    table.current.rotation.y = p.turn * Math.PI;
    const on = Math.min(1, Math.max(0, (local - 0.45) / 0.15)), settled = 1 - Math.min(1, Math.abs(p.side - p.turn) * 4);
    beams.current.visible = on * settled > 0.02;
    beam.opacity = 0.35 * on * settled * (0.96 + Math.sin(t * 30) * 0.04);
  });

  return (
    <group>
      <Cat stop={10} at={[4.6, 0, 2.6]} turn={-0.2} />
      <mesh position={[0.5, 4, -14]}><planeGeometry args={[30, 8]} /><meshStandardMaterial map={shutter} roughness={0.8} /></mesh>
      {[-5.5, 0.5, 6.5].map((x) => <mesh key={x} position={[x, 7.6, -13.6]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.09, 0.09, 4.2, 10]} /><meshBasicMaterial color={x === 0.5 ? "#ffffff" : "#ff3b5c"} toneMapped={false} /></mesh>)}

      <group position={[0.6, 1.5, -7.6]}>
        <mesh position-y={-0.65} receiveShadow castShadow><cylinderGeometry args={[5.4, 5.7, 1.7, 60]} /><meshStandardMaterial color="#2a2c38" roughness={0.35} metalness={0.4} /></mesh>
        <mesh position-y={0.21} rotation-x={Math.PI / 2}><torusGeometry args={[5.3, 0.05, 8, 80]} /><meshBasicMaterial color="#f9c80e" toneMapped={false} /></mesh>
        <group ref={table} position-y={0.2}>
          <mesh position={[0, 1.3, 0]} castShadow><boxGeometry args={[9.6, 2.6, 0.2]} /><meshStandardMaterial color="#343848" roughness={0.6} /></mesh>
          <group position={[-0.9, 0, 2.2]} rotation-y={-0.22}><Roadster /></group>
          <group position={[3, 0, 2.9]} rotation-y={-0.5}><Bike colour="#e9ecf2" /></group>
          <group rotation-y={Math.PI}>
            <group position={[-0.9, 0, 2.2]} rotation-y={-0.22}><Boxy /></group>
            <group position={[3, 0, 2.9]} rotation-y={-0.5}><Bike colour="#c8a65a" rough /></group>
          </group>
        </group>
        <group ref={beams} position={[-0.9, 0.2, 2.2]} rotation-y={-0.22}>
          {[-0.62, 0.62].map((z) => <mesh key={z} material={beam} position={[4.6, 0.85, z]} rotation-z={Math.PI / 2}><coneGeometry args={[0.9, 4.6, 24, 1, true]} /></mesh>)}
        </group>
      </group>

      <Lamp stop={10} at={[0.6, 8.5, -8.4]} power={320} colour="#ffffff" reach={13} />
      <Lamp stop={10} at={[4, 5, -2]} power={40} colour="#ffd9c0" reach={14} />
      <Lamp stop={10} at={[-4, 4, 2]} power={60} colour="#9fb8ff" reach={14} />
      <Hero at={[7.6, 0, -4]} turn={-0.4} age={1} pose="hips" scale={1.25} />
    </group>
  );
}
