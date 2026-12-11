"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { tokenise, useRemix } from "@/features/remix";
import { Editable } from "../edit/Editable";
import { drawMeme, MEMES } from "../edit/memes";
import { Cat } from "../cat/Cat";
import { Hero, type Rig } from "../hero/Hero";
import { pedal, seen } from "../hero/reach";
import { play } from "@/features/sound";
import { onAct, say, useStage } from "../live";
import { canvasTexture, displayFont, pageFont, paint } from "../materials";
import { LASTS, RINGS as WAVES, ringAt } from "./wave";

/** Where along the stop the bell rings by itself. */
const RINGS = 0.42;
const BELLS = ["Tring. A notification, from before they were a business model.", "Tring tring. Nobody moved. My first lesson in marketing.", "The bell works. The brakes are on the roadmap."];

function poster(back: string, front: string, word: string, draw: (c: CanvasRenderingContext2D) => void) {
  return canvasTexture(300, 420, (c) => {
    c.fillStyle = back;
    c.fillRect(0, 0, 300, 420);
    c.fillStyle = "#ffffff38";
    for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(150, 190); c.lineTo(150 + 400 * Math.cos(i * 0.7), 190 + 400 * Math.sin(i * 0.7)); c.lineTo(150 + 400 * Math.cos(i * 0.7 + 0.32), 190 + 400 * Math.sin(i * 0.7 + 0.32)); c.fill(); }
    c.fillStyle = c.strokeStyle = front;
    c.lineCap = c.lineJoin = "round";
    draw(c);
    c.font = `62px ${displayFont()}`;
    c.textAlign = "center";
    c.fillText(word, 150, 372, 270);
  });
}
const wheel = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => { c.lineWidth = r * 0.42; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); };
const path = (c: CanvasRenderingContext2D, d: string, width?: number) => { const p = new Path2D(d); if (width) { c.lineWidth = width; c.stroke(p); } else c.fill(p); };

function Palm({ at, h, tilt }: { at: [number, number, number]; h: number; tilt: number }) {
  const crown = useRef<THREE.Group>(null!);
  useStage(2, (_, __, t) => { crown.current.rotation.z = Math.sin(t * 1.1 + at[0]) * 0.06; });
  return (
    <group position={at} rotation-z={tilt}>
      <mesh material={paint("#6b4226")} position-y={h / 2} castShadow><cylinderGeometry args={[0.24, 0.42, h, 10]} /></mesh>
      <group ref={crown} position-y={h}>
        {Array.from({ length: 13 }, (_, i) => (
          <group key={i} rotation={[0, i * 2.4, 0]}>
            <mesh material={paint(i % 3 ? "#2f7a3a" : "#4b9a3f")} position={[0.95, 0.35 - (i % 4) * 0.35, 0]} rotation-z={0.5 - (i % 4) * 0.5} scale={[1, 0.16, 0.75]} castShadow><coneGeometry args={[0.95, 2, 7]} /></mesh>
          </group>
        ))}
        <mesh material={paint("#2f7a3a")} scale={[1, 0.8, 1]}><sphereGeometry args={[0.85, 14, 10]} /></mesh>
      </group>
    </group>
  );
}

function Tube({ a, b, r = 0.06, colour }: { a: [number, number]; b: [number, number]; r?: number; colour: string }) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  return <mesh material={paint(colour)} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]} rotation-z={Math.atan2(dy, dx) - Math.PI / 2} castShadow><cylinderGeometry args={[r, r, Math.hypot(dx, dy), 10]} /></mesh>;
}

/** The bicycle is an adult's. The rider has had to adapt. */
const SEAT: [number, number] = [-0.5, 1.86], SIZE = 1.15, AXLE = [-0.1, 0.8] as const, CRANK = 0.3, HELD = 0.5;
const on = seen(SEAT, SIZE);
const RIG: Rig = { grip: on(0.75, 2.38, 0.52), axle: on(...AXLE, 0), tread: 0.3 / SIZE, crank: CRANK / SIZE, arm: 1.1, leg: 1.5 };

function Bicycle({ bell }: { bell: React.RefObject<THREE.Group> }) {
  return (
    <group>
      {[-1.15, 1.15].map((x) => (
        <group key={x} position={[x, 0.85, 0]}>
          <mesh material={paint("#1c1c24")} castShadow><torusGeometry args={[0.8, 0.07, 8, 32]} /></mesh>
          {[0, 1, 2, 3].map((i) => <mesh key={i} material={paint("#e8e8e8")} rotation-z={(i * Math.PI) / 4}><boxGeometry args={[1.55, 0.02, 0.02]} /></mesh>)}
        </group>
      ))}
      <Tube a={[-1.15, 0.85]} b={[-0.45, 1.9]} colour="#14784f" /><Tube a={[-1.15, 0.85]} b={[-0.1, 0.8]} colour="#14784f" />
      <Tube a={[-0.1, 0.8]} b={[-0.46, 1.95]} colour="#14784f" /><Tube a={[-0.1, 0.8]} b={[0.8, 1.9]} colour="#14784f" />
      <Tube a={[-0.45, 1.9]} b={[0.8, 2]} colour="#14784f" /><Tube a={[1.15, 0.85]} b={[0.75, 2.35]} colour="#14784f" />
      <mesh material={paint("#3b2416")} position={[-0.48, 2, 0]} scale={[1.5, 0.45, 1]} castShadow><sphereGeometry args={[0.24, 14, 10]} /></mesh>
      <mesh material={paint("#d8d8d8", 0.2)} position={[0.75, 2.36, 0]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.05, 0.05, 1.3, 10]} /></mesh>
      <group ref={bell} position={[0.8, 2.48, 0.4]}><mesh material={paint("#ffe9a8", 0.15)}><sphereGeometry args={[0.15, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh></group>
      {[1, -1].map((s) => { const [x, y] = pedal(s, -HELD); return (
        <group key={s} position={[...AXLE, 0]}>
          <mesh material={paint("#d8d8d8")} position={[(x * CRANK) / 2, (y * CRANK) / 2, s * 0.14]} rotation-z={HELD}><boxGeometry args={[CRANK, 0.07, 0.05]} /></mesh>
          <mesh material={paint("#1c1c24")} position={[x * CRANK, y * CRANK, s * 0.28]} castShadow><boxGeometry args={[0.26, 0.07, 0.26]} /></mesh>
        </group>
      ); })}
      <mesh material={paint("#d8d8d8")} position={[-0.1, 0.8, 0]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.2, 0.2, 0.12, 14]} /></mesh>
    </group>
  );
}

/** The four posters, as they were before anybody came along with opinions. */
const POSTERS: [back: string, front: string, said: string, draw: (c: CanvasRenderingContext2D) => void][] = [
  ["#f9c80e", "#1b1430", "VROOM", (c) => { path(c, "M18 232q10-30 60-34 34-40 92-38 48 2 70 36 40 4 46 36l-4 14H22z"); c.save(); c.fillStyle = "#f9c80e"; path(c, "M100 196q24-24 64-24l4 24z M178 172q28 2 42 24h-38z"); c.restore(); wheel(c, 80, 246, 22); wheel(c, 226, 246, 22); }],
  ["#12a3b4", "#fff4d6", "BRAAAP", (c) => { wheel(c, 72, 238, 38); wheel(c, 232, 238, 38); path(c, "M72 238l60-70 70 4 30 66 M132 168l-30-28-40 6 M196 172l-8-54 26-8 M96 206h90", 16); path(c, "M110 170q40-34 88-12l-12 34-60 4z"); }],
  ["#7a1f5c", "#ffd23f", "LOUD", (c) => { for (const [x, y] of [[104, 150], [196, 150], [150, 236]]) { c.lineWidth = 16; c.beginPath(); c.arc(x, y, 38, 0, 7); c.stroke(); c.beginPath(); c.arc(x, y, 16, 0, 7); c.fill(); } }],
  ["#f4efe2", "#d7263d", "300", (c) => { c.lineWidth = 14; c.beginPath(); c.arc(150, 210, 98, Math.PI * 0.8, Math.PI * 2.2); c.stroke(); for (let i = 0; i < 9; i++) { const a = Math.PI * (0.8 + i * 0.175); c.lineWidth = 8; c.beginPath(); c.moveTo(150 + 84 * Math.cos(a), 210 + 84 * Math.sin(a)); c.lineTo(150 + 66 * Math.cos(a), 210 + 66 * Math.sin(a)); c.stroke(); } path(c, "M150 210l70-38", 14); }],
];

/** Birbhum: red soil, palms, a bicycle, and a wall of posters no film star ever made it onto. */
export function RedRoad() {
  const bell = useRef<THREE.Group>(null!);
  const waves = useRef<THREE.Group>(null!);
  const rung = useRef({ at: -9, now: 0, count: 0, local: 1 });

  const words = useRemix((r) => r.words), memes = useRemix((r) => r.posters);
  const says = POSTERS.map(([, , said], i) => tokenise(`poster.${i + 1}`, said, words)).join("\n");
  const posters = useMemo(() => POSTERS.map(([back, front, , draw], i) => {
    const meme = memes[i] in MEMES && memes[i];
    return new THREE.MeshStandardMaterial({ map: poster(back, front, says.split("\n")[i], meme ? (c) => drawMeme(c, meme, 150, 190, 236, pageFont()) : draw), roughness: 0.9 });
  }), [says, memes]);
  useEffect(() => () => posters.forEach((m) => { m.map!.dispose(); m.dispose(); }), [posters]);
  const stone = useMemo(() => {
    const slab = (half: number, bottom: number) => { const s = new THREE.Shape(); s.moveTo(-half, bottom); s.lineTo(half, bottom); s.lineTo(half, 1.7); s.absarc(0, 1.7, half, 0, Math.PI); s.closePath(); return s; };
    const block = (shape: THREE.Shape, depth: number) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 24 }).translate(0, 0, -depth / 2).rotateY(Math.PI / 2);
    // The yellow cap fits over the white slab, proud of it on every side, so that no two faces share a plane.
    const words = canvasTexture(256, 224, (c) => { c.fillStyle = "#1c1c24"; c.textAlign = "center"; c.font = `700 50px ${pageFont()}`; c.fillText("কলকাতা", 128, 58); c.font = `84px ${displayFont()}`; c.fillText("11", 128, 142); c.font = `700 46px ${pageFont()}`; c.fillText("km", 128, 194); });
    return { slab: block(slab(0.85, 0), 0.84), cap: block(slab(0.9, 1.62), 0.96), words };
  }, []);

  useEffect(() => onAct(2, () => { const r = rung.current; r.at = r.now; say(2, BELLS[r.count++ % BELLS.length]); }), []);
  useStage(2, (local, _, t) => {
    const r = rung.current;
    r.now = t;
    if (r.local < RINGS && local >= RINGS) { r.at = t; play("bell"); } // just passing is enough
    r.local = local;
    const since = t - r.at;
    bell.current.rotation.z = since < 1.2 ? Math.sin(since * 60) * 0.5 * (1.2 - since) : 0;
    waves.current.visible = since < LASTS;
    waves.current.children.forEach((w, i) => {
      const ring = ringAt(i, since);
      w.visible = !!ring;
      if (!ring) return;
      w.scale.set(ring.radius, 0.12 + 0.75 * ring.fade, ring.radius); // the louder, the taller
      ((w as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.9 * ring.fade;
    });
  });

  return (
    <group>
      <Cat stop={2} at={[-4.4, 5, -6.2]} turn={0.5} />
      {/* paddy fields, far side, and the worn strip of the road */}
      <mesh rotation-x={-Math.PI / 2} position={[-1, 0.01, -15.5]}><planeGeometry args={[60, 12]} /><meshBasicMaterial color="#6f9a35" /></mesh>
      {[-19, -16, -13].map((z) => <mesh key={z} rotation-x={-Math.PI / 2} position={[-1, 0.02, z]}><planeGeometry args={[60, 0.5]} /><meshBasicMaterial color="#8fb84a" /></mesh>)}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 0]}><planeGeometry args={[26, 4.6]} /><meshBasicMaterial color="#d8693c" /></mesh>
      <Palm at={[-8.4, 0, -8]} h={7.2} tilt={0.06} /><Palm at={[8.6, 0, -9.4]} h={8.4} tilt={-0.05} /><Palm at={[11.2, 0, -7]} h={6} tilt={-0.14} />

      <group position={[-1.6, 0, -6.2]}>
        <mesh material={paint("#a8633a")} position-y={2.1} castShadow receiveShadow><boxGeometry args={[9.6, 4.2, 0.7]} /></mesh>
        <mesh material={paint("#e0b765")} position-y={4.45} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.6, 0.6, 10.2, 8]} /></mesh>
        {posters.map((m, i) => <Editable key={i} spot="posters" part={i} dot={[-2.75 + i * 2.3, 3.5 + (i % 2) * 0.16, 0.5]}><mesh material={m} position={[-3.45 + i * 2.3, 2.35 + (i % 2) * 0.16, 0.37]} rotation-z={[0.05, -0.04, 0.03, -0.06][i]}><planeGeometry args={[1.95, 2.73]} /></mesh></Editable>)}
      </group>

      <group position={[5.6, 0, -4.2]} rotation-y={-0.35}>
        <Bicycle bell={bell} />
        <Hero at={[...SEAT, 0]} turn={Math.PI / 2} stop={3} pose="ride" mood="laugh" scale={SIZE} rig={RIG} />
        <group ref={waves} position={[0.8, 2.5, 0.4]}>
          {Array.from({ length: WAVES }, (_, i) => <mesh key={i} visible={false}><cylinderGeometry args={[1, 1, 1, 48, 1, true]} /><meshBasicMaterial color={i % 2 ? "#ffd23f" : "#fff6da"} transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>)}
        </group>
      </group>

      {/* a kilometre stone */}
      <group position={[4.4, 0, 2.9]} rotation-y={-0.95}>
        <mesh geometry={stone.slab} material={paint("#f6f3ea")} castShadow />
        <mesh geometry={stone.cap} material={paint("#f9c80e")} castShadow />
        {[1, -1].map((side) => <mesh key={side} position={[side * 0.46, 0.8, 0]} rotation-y={(side * Math.PI) / 2}><planeGeometry args={[1.6, 1.4]} /><meshBasicMaterial map={stone.words} transparent depthWrite={false} /></mesh>)}
      </group>
    </group>
  );
}
