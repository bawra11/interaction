"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Cat } from "../Cat";
import { Hero } from "../Hero";
import { Lamp } from "../Lamps";
import { live, onRewind, say, useStage } from "../live";
import { canvasTexture } from "../materials";
import { onTable, RIDES, turnTo } from "../rides/garage";
import { RideBody } from "../rides/RideBody";
import { setGarage, useGarage } from "../rides/store";

/** Four rides on one turntable. The headlights point at the one you are about to want. */
export function Garage() {
  const table = useRef<THREE.Group>(null!);
  const beams = useRef<THREE.Group>(null!);
  const turned = useRef({ now: 0, want: 0 });
  const { driving, place } = useGarage();
  const four = onTable(driving), front = RIDES[four[place]];
  useEffect(() => { turned.current.want = turnTo(turned.current.want, place); }, [place]);
  useEffect(() => onRewind(10, () => setGarage({ place: 0 })), []);

  const beam = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffeab8", map: canvasTexture(8, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "#888"); g.addColorStop(1, "#000"); c.fillStyle = g; c.fillRect(0, 0, 8, 128); }), transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), []);
  const shutter = useMemo(() => canvasTexture(64, 256, (c) => { for (let y = 0; y < 256; y += 16) { const g = c.createLinearGradient(0, y, 0, y + 16); g.addColorStop(0, "#3b3f4f"); g.addColorStop(1, "#1c1e28"); c.fillStyle = g; c.fillRect(0, y, 64, 16); } }), []);

  useStage(10, (local, dt, t) => {
    const p = turned.current;
    p.now += (p.want - p.now) * (1 - Math.exp(-dt * 4));
    table.current.rotation.y = (-p.now * Math.PI) / 2;
    const on = Math.min(1, Math.max(0, (local - 0.35) / 0.15)), settled = 1 - Math.min(1, Math.abs(p.want - p.now) * 4);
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
          {four.map((name, i) => (
            <group key={name} rotation-y={(i * Math.PI) / 2} onClick={(e) => { if (live.pose.stop !== 10) return; e.stopPropagation(); setGarage({ place: i }); say(10, RIDES[name].say); }}>
              <group position={[0, 0, 3.1]} rotation-y={-0.25}><RideBody name={name} /></group>
            </group>
          ))}
        </group>
        <group ref={beams} position={[0, 0.2, 3.1]} rotation-y={-0.25}>
          {front.lamps.map((z) => <mesh key={z} material={beam} position={[front.nose + 2.3, front.lampY, z]} rotation-z={Math.PI / 2}><coneGeometry args={[0.9, 4.6, 24, 1, true]} /></mesh>)}
        </group>
      </group>

      <Lamp stop={10} at={[0.6, 8.5, -8.4]} power={320} colour="#ffffff" reach={13} />
      <Lamp stop={10} at={[4, 5, -2]} power={40} colour="#ffd9c0" reach={14} />
      <Lamp stop={10} at={[-4, 4, 2]} power={60} colour="#9fb8ff" reach={14} />
      <Hero at={[7.6, 0, -4]} turn={-0.4} age={1} pose="hips" scale={1.25} />
    </group>
  );
}
