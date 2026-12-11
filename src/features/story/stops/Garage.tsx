"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { tokenise, useRemix } from "@/features/remix";
import { Editable } from "../edit/Editable";
import { Cat } from "../cat/Cat";
import { Hero } from "../hero/Hero";
import { Lamp } from "../Lamps";
import { live, onRewind, say, touched, useStage } from "../live";
import { canvasTexture, displayFont } from "../materials";
import { RIDES, TABLE, turnTo } from "../rides/garage";
import { RideBody } from "../rides/RideBody";
import { look, turntable, useGarage } from "../rides/store";

const TOOLS = ["REACT", "FIGMA", "FLUTTER", "NEXT.JS", "PHOTOSHOP", "PYTHON", "BLENDER", "NODE", "ANGULAR", "EXCEL", "ILLUSTRATOR", "THREE.JS", "AFTER FX", "FIREBASE", "D3", "GIT", "SUPABASE", "JUGAAD"];

const WALL = { w: 2048, h: 480 };
const plateAt = (i: number) => { const row = i % 3; return { row, x: 150 + Math.floor(i / 3) * 292 + (row % 2) * 60, y: 84 + row * 154 }; };
/** Which plate is nearest to where somebody clicked. */
const plateNear = (at?: { x: number; y: number }) => {
  const far = (i: number) => { const p = plateAt(i); return at ? Math.hypot(p.x - at.x * WALL.w, p.y - (1 - at.y) * WALL.h) : i; };
  return TOOLS.reduce((best, _, i) => (far(i) < far(best) ? i : best), 0);
};

/** Four rides on one turntable. The headlights point at the one you are about to want. */
export function Garage() {
  const table = useRef<THREE.Group>(null!);
  const beams = useRef<THREE.Group>(null!);
  const turned = useRef({ now: 0, want: 0 });
  const { four, place, picked, driving } = useGarage(), up = four.map((name, i) => (picked && i === place ? driving : name)), front = RIDES[up[place]];
  useEffect(() => { turned.current.want = turnTo(turned.current.want, place); }, [place]);
  useEffect(() => onRewind(10, () => look({ place: 0, picked: false })), []);

  const beam = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffeab8", map: canvasTexture(8, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "#888"); g.addColorStop(1, "#000"); c.fillStyle = g; c.fillRect(0, 0, 8, 128); }), transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), []);
  const shutter = useMemo(() => canvasTexture(64, 256, (c) => { for (let y = 0; y < 256; y += 16) { const g = c.createLinearGradient(0, y, 0, y + 16); g.addColorStop(0, "#3b3f4f"); g.addColorStop(1, "#1c1e28"); c.fillStyle = g; c.fillRect(0, y, 64, 16); } }), []);

  // Every tool I own, nailed to the shutter like the number plates of cars that lost.
  const words = useRemix((r) => r.words), tools = TOOLS.map((t, i) => tokenise(`wall.${i + 1}`, t, words)).join("\n");
  const plates = useMemo(() => canvasTexture(WALL.w, WALL.h, (c) => {
    c.textAlign = "center"; c.textBaseline = "middle";
    tools.split("\n").forEach((tool, i) => {
      const { x, y, row } = plateAt(i), w = 250, [back, front] = [["#f4f1e6", "#16161c"], ["#f9c80e", "#16161c"], ["#14603f", "#ffffff"], ["#b51f35", "#ffffff"]][(i * 3 + row) % 4];
      c.save(); c.translate(x, y); c.rotate((((i * 37) % 9) - 4) * 0.012);
      c.fillStyle = back; c.beginPath(); c.roundRect(-w / 2, -52, w, 104, 12); c.fill(); c.strokeStyle = front; c.lineWidth = 5; c.beginPath(); c.roundRect(-w / 2 + 8, -44, w - 16, 88, 8); c.stroke();
      c.fillStyle = front; c.font = `44px ${displayFont()}`; c.fillText(tool, 0, 4, w - 44); c.restore();
    });
  }), [tools]);
  useEffect(() => () => plates.dispose(), [plates]);

  useStage(10, (local, dt, t) => {
    const p = turned.current;
    p.now += (p.want - p.now) * (1 - Math.exp(-dt * 4));
    turntable.angle = table.current.rotation.y = (-p.now * Math.PI) / 2;
    const on = Math.min(1, Math.max(0, (local - 0.35) / 0.15)), settled = 1 - Math.min(1, Math.abs(p.want - p.now) * 4);
    beams.current.visible = on * settled > 0.02;
    beam.opacity = 0.35 * on * settled * (0.96 + Math.sin(t * 30) * 0.04);
  });

  return (
    <group>
      <Cat stop={10} at={[4.6, 0, 2.6]} turn={-0.2} />
      <mesh position={[0.5, 4, -14]}><planeGeometry args={[30, 8]} /><meshStandardMaterial map={shutter} roughness={0.8} /></mesh>
      <Editable spot="wall" pick={(e) => plateNear(e.uv)} dot={[4.5, 4.4, -13.6]}><mesh position={[0.5, 4.4, -13.9]}><planeGeometry args={[26, 6.1]} /><meshStandardMaterial map={plates} transparent roughness={0.6} emissive="#ffffff" emissiveMap={plates} emissiveIntensity={0.05} /></mesh></Editable>
      {[-5.5, 0.5, 6.5].map((x) => <mesh key={x} position={[x, 7.6, -13.6]} rotation-z={Math.PI / 2}><cylinderGeometry args={[0.09, 0.09, 4.2, 10]} /><meshBasicMaterial color={x === 0.5 ? "#ffffff" : "#ff3b5c"} toneMapped={false} /></mesh>)}

      <group position={[TABLE.x, TABLE.y - 0.2, TABLE.z]}>
        <Editable spot="turntable" dot={[-2.6, -0.2, 4.9]}><mesh position-y={-0.65} receiveShadow castShadow><cylinderGeometry args={[5.4, 5.7, 1.7, 60]} /><meshStandardMaterial color="#2a2c38" roughness={0.35} metalness={0.4} /></mesh></Editable>
        <mesh position-y={0.21} rotation-x={Math.PI / 2}><torusGeometry args={[5.3, 0.05, 8, 80]} /><meshBasicMaterial color="#f9c80e" toneMapped={false} /></mesh>
        <group ref={table} position-y={0.2}>
          {four.map((name, i) => (
            <group key={i} rotation-y={(i * Math.PI) / 2} onClick={(e) => { if (live.pose.stop !== 10) return; e.stopPropagation(); touched(10); look({ place: i, picked: true }); say(10, RIDES[name].say); }}>
              <group position={[0, 0, TABLE.out]} rotation-y={TABLE.askew}><RideBody key={up[i]} name={up[i]} /></group>
            </group>
          ))}
        </group>
        <group ref={beams} position={[0, 0.2, TABLE.out]} rotation-y={TABLE.askew}>
          {front.lamps.map((z) => <mesh key={z} material={beam} position={[front.nose + 2.3, front.lampY, z]} rotation-z={Math.PI / 2}><coneGeometry args={[0.9, 4.6, 24, 1, true]} /></mesh>)}
        </group>
      </group>

      <Lamp stop={10} at={[0.6, 8.5, -8.4]} power={320} colour="#ffffff" reach={13} />
      <Lamp stop={10} at={[4, 5, -2]} power={40} colour="#ffd9c0" reach={14} />
      <Lamp stop={10} at={[-4, 4, 2]} power={60} colour="#9fb8ff" reach={14} />
      <Hero at={[7.6, 0, -4]} turn={-0.4} stop={11} pose="hips" mood="proud" scale={1.25} />
    </group>
  );
}
