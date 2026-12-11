"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { live } from "../live";
import { canvasTexture } from "../materials";
import { RIDES } from "./garage";
import { useGarage } from "./store";

/** The headlights of whatever you drive, if it has any, for the night shoot, and for showing off in the garage. A bicycle has you. */
export function Headlights() {
  const ref = useRef<THREE.Group>(null!);
  const beam = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffe7b0", map: canvasTexture(8, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "#777"); g.addColorStop(0.9, "#000"); c.fillStyle = g; c.fillRect(0, 0, 8, 128); }), transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), []);
  const pool = useMemo(() => canvasTexture(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "#fff"); g.addColorStop(1, "#000"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }), []);
  const flare = useMemo(() => new THREE.SpriteMaterial({ color: "#6f9dff", map: canvasTexture(256, 16, (c) => { const g = c.createRadialGradient(128, 8, 0, 128, 8, 128); g.addColorStop(0, "#fff"); g.addColorStop(0.25, "#777"); g.addColorStop(1, "#000"); c.fillStyle = g; c.scale(1, 1); c.fillRect(0, 5, 256, 6); }), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false }), []);
  const { out, picked } = useGarage(), { nose, lampY, lamps } = RIDES[out];
  const glow = useMemo(() => new THREE.SpriteMaterial({ color: "#ffd98a", map: pool, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), [pool]);
  useFrame(({ clock }) => {
    const { stop, local } = live.pose;
    ref.current.visible = stop === 10 ? picked : stop === 4 && local > 0.04 && local < 0.96;
    glow.opacity = 0.85 + Math.sin(clock.elapsedTime * 5) * 0.1;
  });
  return (
    <group ref={ref} visible={false}>
      {lamps.map((z) => <mesh key={z} material={beam} position={[nose + 2.2, lampY - 0.04, z]} rotation-z={Math.PI / 2}><coneGeometry args={[0.95, 4.6, 24, 1, true]} /></mesh>)}
      {/* anamorphic glass smears every lamp sideways */}
      {lamps.map((z) => <sprite key={z} material={flare} position={[nose + 0.1, lampY, z]} scale={[6, 0.34, 1]} />)}
      {lamps.map((z) => <sprite key={z} material={glow} position={[nose + 0.12, lampY, z]} scale={2} />)}
      {lamps.length > 0 && <mesh position={[4.8, 0.03, 0]} rotation-x={-Math.PI / 2} scale={[1.7, 1, 1]}><circleGeometry args={[2.1, 32]} /><meshBasicMaterial map={pool} color="#ffdf9a" transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>}
    </group>
  );
}
