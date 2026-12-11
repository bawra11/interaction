"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Cat } from "../cat/Cat";
import { Hero } from "../hero/Hero";
import { Lamp } from "../Lamps";
import { live, useStage } from "../live";
import { canvasTexture, paint } from "../materials";
import { NightCrew } from "./NightCrew";

/** Thirty seconds of darkness. */
export function NightShoot() {
  const streaks = useRef<THREE.Group>(null!);

  const trails = useMemo(() => Array.from({ length: 10 }, (_, i) => {
    const z = -7.4 - (i % 5) * 0.55, y = 0.5 + (i % 3) * 0.28, front = i < 5;
    const points = [-26, -14, -4, 6, 16, 28].map((x, k) => new THREE.Vector3(x, y + Math.sin(k * 1.3 + i) * 0.12, z - (front ? 0 : 3) - Math.sin(k * 0.8) * 1.4));
    return { geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 80, 0.045 + (i % 3) * 0.02, 5), colour: front ? (i % 2 ? "#ff2d42" : "#ff7a45") : i % 2 ? "#fff3cf" : "#ffd98a" };
  }), []);
  const bokeh = useMemo(() => {
    const disc = canvasTexture(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, "#ffffffb0"); g.addColorStop(0.85, "#ffffffd8"); g.addColorStop(1, "#ffffff00"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
    return Array.from({ length: 30 }, (_, i) => ({
      at: [((i * 7.3) % 44) - 18, 0.8 + ((i * 3.7) % 9), -15 - ((i * 5) % 14)] as [number, number, number],
      size: 0.5 + ((i * 11) % 7) * 0.16,
      m: new THREE.SpriteMaterial({ map: disc, color: ["#ff8a3d", "#ffd166", "#ff4d5e", "#4d7dff", "#ffe7b8"][i % 5], transparent: true, opacity: 0.2 + (i % 4) * 0.12, blending: THREE.AdditiveBlending, depthWrite: false }),
    }));
  }, []);

  useStage(4, (local, _, t) => {
    streaks.current.children.forEach((m, i) => {
      const geo = (m as THREE.Mesh).geometry, count = geo.index!.count;
      const reach = Math.min(1, Math.max(0, local * 2.2 - (i % 5) * 0.08));
      geo.setDrawRange(0, Math.floor(count * reach));
    });
    // Away from the lamps there is still a moon.
    const moon = Math.min(1, live.stretch * 3, Math.max(0, (0.9 - local) / 0.15));
    if (moon) { live.fx.sun = 0.35 + 1.1 * moon; live.fx.sky = 0.3 + 0.5 * moon; }
    if (local < 0.9) live.fx.glow = 1 + Math.sin(t * 2) * 0.08;
  });

  return (
    <group>
      <Cat stop={4} at={[4.3, 0, 3]} turn={0.2} />
      {bokeh.map((b, i) => <sprite key={i} position={b.at} scale={b.size} material={b.m} />)}
      <group ref={streaks}>
        {trails.map((t, i) => <mesh key={i} geometry={t.geo}><meshBasicMaterial color={t.colour} toneMapped={false} /></mesh>)}
      </group>

      <NightCrew />
      <Hero at={[6, 0, -4.4]} turn={-0.5} stop={5} pose="point" scale={1.25} />
      <Lamp stop={4} at={[7, 5, 1]} power={60} colour="#8fa8ff" reach={16} />
      <Lamp stop={4} at={[-2, 4.5, 8.5]} power={110} colour="#ffb36b" reach={14} />

      {/* a studio flash */}
      <group position={[12.6, 0, 3]}>
        <mesh material={paint("#3a4163")} position-y={1.5}><cylinderGeometry args={[0.12, 0.12, 3, 8]} /></mesh>
        <mesh position={[-0.3, 3.2, 0]} rotation-z={Math.PI / 2 - 0.2}><coneGeometry args={[1.5, 1, 4, 1, true]} /><meshBasicMaterial color="#fdf6e0" side={THREE.DoubleSide} /></mesh>
      </group>
    </group>
  );
}
