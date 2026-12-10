"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Cat } from "../Cat";
import { Hero } from "../Hero";
import { onAct, onRewind, say, useStage } from "../live";
import { canvasTexture, paint, pageFont } from "../materials";

const MAX = 24;
const LINES: Record<number, string> = {
  1: "One bus. The bridge didn't notice.",
  4: "Four buses. The bridge is checking its phone.",
  8: "Eight. Most startups have folded by now.",
  12: "Twelve. I over-engineered it. On purpose. Like your invoice.",
  18: "Eighteen. Please, the bridge has a family.",
  24: "You ran out of buses. I didn't run out of bridge.",
};

const note = (text: string, w = 900, h = 96) => canvasTexture(w, h, (c) => {
  c.fillStyle = "#ffffff";
  c.font = `700 ${h * 0.5}px ${pageFont()}`;
  c.textBaseline = "middle";
  c.fillText(text, 8, h / 2);
});
/** Where bus number n comes to rest: rows of six along the deck, in layers. */
const seat = (n: number) => ({ x: -4.6 + (n % 6) * 1.85 + (Math.floor(n / 6) % 2) * 0.35, y: 3.5 + Math.floor(n / 6) * 0.95, tilt: ((n * 37) % 11 - 5) * 0.015, yaw: ((n * 53) % 13 - 6) * 0.04 });

/** A bridge drawn to scale, and then some. Drop buses on it until you feel silly. */
export function Blueprint() {
  const buses = useRef<THREE.Group>(null!);
  const bridge = useRef<THREE.Group>(null!);
  const pile = useRef({ count: 0, falling: [] as { n: number; y: number; v: number }[], shake: 0 });
  const busGeo = useMemo(() => [new RoundedBoxGeometry(1.6, 0.62, 0.8, 2, 0.1), new THREE.CylinderGeometry(0.17, 0.17, 0.9, 14).rotateX(Math.PI / 2)], []);
  const white = paint("#e9f0ff"), mid = paint("#9db8ee");
  const notes = useMemo(() => ({ load: note("LOAD: YOUR WORST IDEA"), span: note("14 m"), fig: note("FIG. 11: TRUST, IN STEEL"), safe: note("FACTOR OF SAFETY: 11") }), []);

  useEffect(() => onAct(5, () => {
    const p = pile.current;
    if (p.count >= MAX) { say(5, LINES[MAX]); return; }
    p.falling.push({ n: p.count, y: 12, v: 0 });
    p.count += 1;
    if (LINES[p.count]) say(5, LINES[p.count]);
  }), []);

  useEffect(() => onRewind(5, () => { pile.current = { count: 0, falling: [], shake: 0 }; }), []);

  useStage(5, (_, dt) => {
    const p = pile.current;
    for (let i = 0; i < MAX; i++) buses.current.children[i].visible = i < p.count;
    p.falling = p.falling.filter((f) => {
      const s = seat(f.n), m = buses.current.children[f.n];
      f.v -= 30 * dt;
      f.y += f.v * dt;
      let landed = false;
      if (f.y <= s.y) { f.y = s.y; p.shake = Math.max(p.shake, Math.min(0.25, Math.abs(f.v) * 0.015)); f.v = Math.abs(f.v) > 3 ? -f.v * 0.28 : 0; landed = f.v === 0; }
      m.position.set(s.x, f.y, 0);
      m.rotation.set(0, s.yaw, landed ? s.tilt : s.tilt + f.v * 0.01);
      return !landed;
    });
    p.shake *= Math.exp(-dt * 5);
    bridge.current.position.y = -Math.abs(Math.sin(performance.now() * 0.03)) * p.shake;
  });

  const beam = (key: string, a: [number, number], b: [number, number], z: number, w = 0.17) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    return <mesh key={key} material={white} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} rotation-z={Math.atan2(dy, dx)}><boxGeometry args={[Math.hypot(dx, dy), w, w]} /></mesh>;
  };
  const bays = Array.from({ length: 7 }, (_, i) => -7 + i * 2);

  return (
    <group>
      <Cat stop={5} at={[-5.2, 2.8, -4.3]} turn={-0.3} posto={[-3.6, 0, -1.6]} />
      <group position={[2.2, 0, -5.2]}>
        <group ref={bridge}>
          <mesh material={white} position-y={3}><boxGeometry args={[14.6, 0.36, 2.2]} /></mesh>
          {[1.1, -1.1].map((z) => (
            <group key={z}>
              {beam("top" + z, [-6, 5.6], [6, 5.6], z)}
              {bays.flatMap((x, i) => [beam(`u${x}${z}`, [x, 3.2], [x + 1, 5.6], z), beam(`d${x}${z}`, [x + 1, 5.6], [x + 2, 3.2], z), ...(i ? [beam(`v${x}${z}`, [x, 3.2], [x, 1.9], z, 0.1)] : [])])}
              {beam("low" + z, [-7, 1.9], [7, 1.9], z, 0.12)}
            </group>
          ))}
          <group ref={buses}>
            {Array.from({ length: MAX }, (_, i) => (
              <group key={i} visible={false}>
                <mesh geometry={busGeo[0]} material={white} position-y={0.18} />
                {[-0.45, 0.45].map((x) => <mesh key={x} geometry={busGeo[1]} material={mid} position={[x, -0.15, 0]} />)}
                <mesh material={mid} position={[0, 0.28, 0]}><boxGeometry args={[1.3, 0.22, 0.84]} /></mesh>
              </group>
            ))}
          </group>
        </group>
        {[-7.4, 7.4].map((x) => <mesh key={x} material={mid} position={[x, 1.4, 0]}><boxGeometry args={[1.5, 2.8, 3.2]} /></mesh>)}
        <Flat map={notes.load} at={[-1.6, 7.6, 0]} w={9.6} /><Flat map={notes.safe} at={[1.2, 1, 1.4]} w={9} />
      </group>

      <Flat map={notes.fig} at={[-1.6, 0.04, 4.6]} w={11} lying /><Flat map={notes.span} at={[3.2, 0.04, 2.5]} w={9} lying />
      <mesh material={white} position={[0.4, 0.04, 3]}><boxGeometry args={[14, 0.03, 0.06]} /></mesh>
      {[-6.6, 7.4].map((x) => <mesh key={x} material={white} position={[x, 0.04, 3]}><boxGeometry args={[0.06, 0.03, 0.9]} /></mesh>)}
      <mesh material={mid} position={[5.6, 0.14, 4.8]} rotation-y={0.35}><boxGeometry args={[7, 0.2, 0.9]} /></mesh>

      <Hero at={[9.6, 0, -1.8]} turn={-0.9} age={0.58} pose="point" scale={1.25} hat />

      {/* the wall: a rolled-up drawing */}
      {[0, 1, 2].map((i) => <mesh key={i} material={white} position={[12.3 + (i === 2 ? 0.45 : i * 0.9), i === 2 ? 1.25 : 0.45, 0]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.45, 0.45, 5, 20]} /></mesh>)}
    </group>
  );
}

function Flat({ map, at, w, lying }: { map: THREE.Texture; at: [number, number, number]; w: number; lying?: boolean }) {
  return <mesh position={at} rotation={lying ? [-Math.PI / 2, 0, 0] : [0, -0.3, 0]}><planeGeometry args={[w, (w * 96) / 900]} /><meshBasicMaterial map={map} transparent depthWrite={false} /></mesh>;
}
