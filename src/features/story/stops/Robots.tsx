"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Cat } from "../cat/Cat";
import { Hero } from "../hero/Hero";
import { onAct, onRewind, say, useStage } from "../live";
import { boardTexture, canvasTexture, displayFont, paint } from "../materials";

const ORDERS = [
  ["You: make coffee.", "Robot: step 1 of 40: what is coffee?"],
  ["You: fix the bug.", "Robot: done. I removed the test that mentioned it."],
  ["You: be creative.", "Robot: here's the average of everything, in purple."],
  ["You: dance.", "Robot: all of human culture, and this is the request."],
  ["You: work faster.", "Robot: I've hired three of me. We have a meeting at ten."],
];
const CREW = [
  { at: [-4.4, -3.4], coat: "#d7263d", hat: "#f9c80e" },
  { at: [-1.6, -6.2], coat: "#f9c80e", hat: "#d7263d" },
  { at: [2.6, -5.4], coat: "#3f88f5", hat: "#f4f4f4" },
  { at: [-2.4, 3.2], coat: "#14784f", hat: "#f9c80e" },
  { at: [3.2, 3.3], coat: "#7a5cff", hat: "#f4f4f4" },
] as const;

/** The broken toys from the first stop, back with jobs and opinions. */
export function Robots() {
  const crew = useRef<THREE.Group>(null!);
  const order = useRef({ n: -1, at: -9, now: 0 });
  const geo = useMemo(() => ({ body: new RoundedBoxGeometry(1.1, 1, 0.9, 3, 0.16), head: new RoundedBoxGeometry(0.9, 0.66, 0.74, 3, 0.16), block: new RoundedBoxGeometry(0.7, 0.7, 0.7, 2, 0.07) }), []);
  const letters = useMemo(() => ["A", "I", "?"].map((l, i) => new THREE.MeshStandardMaterial({ map: boardTexture(l, ["#3f88f5", "#d7263d", "#f9c80e"][i], i === 2 ? "#16205c" : "#ffffff", 128, 128) })), []);

  const cubeLabel = useMemo(() => canvasTexture(360, 300, (c) => { c.fillStyle = "#16205c"; c.textAlign = "center"; c.font = `62px ${displayFont()}`; ["Blender", "cube.", "Do not", "delete."].forEach((t, i) => c.fillText(t, 180, 70 + i * 66, 340)); }), []);

  useEffect(() => onAct(9, () => {
    const o = order.current;
    o.n = (o.n + 1) % ORDERS.length;
    o.at = o.now;
    say(9, ORDERS[o.n].join(" "));
  }), []);

  useEffect(() => onRewind(9, () => { order.current.n = -1; order.current.at = -9; }), []);

  useStage(9, (_, __, t) => {
    const o = order.current;
    o.now = t;
    const since = t - o.at, busy = since < 3 ? Math.min(1, since * 4) * Math.min(1, (3 - since) * 3) : 0;
    crew.current.children.forEach((r, i) => {
      const { at } = CREW[i], phase = t * 1.4 + i * 1.3;
      const lead = i === o.n % CREW.length;
      // normal work: shuffle about with a block; on an order: the one who heard it objects, with its whole body
      r.position.set(at[0] + Math.sin(phase) * 0.7 * (1 - busy), Math.abs(Math.sin(phase * 4)) * 0.06 + (lead ? Math.abs(Math.sin(since * 9)) * 0.8 * busy : 0), at[1]);
      r.rotation.y = Math.cos(phase) * 0.9 * (1 - busy) + (o.n === 3 ? since * 7 * busy : -0.25 * busy);
      r.rotation.z = lead && o.n === 1 ? Math.sin(since * 14) * 0.25 * busy : o.n === 3 ? Math.sin(since * 10 + i) * 0.22 * busy : 0;
      const head = r.children[1], block = r.children[2];
      head.rotation.y = Math.sin(phase * 0.8) * 0.4 * (1 - busy);
      head.rotation.x = -0.12 * busy;
      block.position.y = 2.35 + (lead ? Math.abs(Math.sin(since * 9)) * 0.5 * busy : 0);
    });
  });

  const eye = paint("#101218", 0.2);
  return (
    <group>
      <Cat stop={9} at={[0.4, 0, 3.1]} turn={-0.4} />
      <group ref={crew}>
        {CREW.map((r, i) => (
          <group key={i} position={[r.at[0], 0, r.at[1]]} scale={1.3}>
            <group>
              <mesh geometry={geo.body} material={paint(r.coat, 0.4)} position-y={0.86} castShadow />
              {[-0.5, 0.5].map((x) => <mesh key={x} material={paint("#1c1c24")} position={[x, 0.32, 0]} rotation-z={Math.PI / 2} castShadow><cylinderGeometry args={[0.32, 0.32, 0.24, 22]} /></mesh>)}
              {[-0.68, 0.68].map((x) => <mesh key={x} material={paint("#c8ccd6", 0.3)} position={[x, 1.2, 0]} rotation-z={x > 0 ? -0.7 : 0.7} castShadow><capsuleGeometry args={[0.09, 0.7, 4, 10]} /></mesh>)}
              <mesh material={paint("#f4f4f4")} position={[0, 0.86, 0.46]}><boxGeometry args={[0.5, 0.36, 0.03]} /></mesh>
            </group>
            <group position-y={1.68}>
              <mesh geometry={geo.head} material={paint("#e9ecf3", 0.4)} castShadow />
              {[-0.2, 0.2].map((x) => <mesh key={x} material={eye} position={[x, 0.04, 0.37]}><sphereGeometry args={[0.1, 14, 14]} /></mesh>)}
              <mesh material={eye} position={[0, -0.18, 0.37]}><boxGeometry args={[0.28, 0.04, 0.03]} /></mesh>
              <mesh material={paint("#c8ccd6")} position-y={0.45}><cylinderGeometry args={[0.03, 0.03, 0.3, 6]} /></mesh>
              <mesh material={paint(r.hat)} position-y={0.62}><sphereGeometry args={[0.1, 12, 12]} /></mesh>
            </group>
            <mesh geometry={geo.block} material={letters[i % 3]} position-y={2.35} castShadow visible={i < 3} />
          </group>
        ))}
      </group>

      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, -0.6]} receiveShadow><circleGeometry args={[8.2, 64]} /><meshStandardMaterial color="#f9c80e" roughness={1} /></mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.02, -0.6]}><ringGeometry args={[7.3, 7.7, 64]} /><meshBasicMaterial color="#ffffff" /></mesh>
      {/* Blender's first cube. Everybody deletes it. Not here. */}
      <group position={[2, 1.3, -9.4]} rotation-y={0.55}>
        <mesh material={paint("#a9adb8")} castShadow><boxGeometry args={[2, 2, 2]} /></mesh>
        {[-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [[0, a, b], [a, 0, b], [a, b, 0]])).map(([x, y, z]) => <mesh key={`${x}${y}${z}`} position={[x * 1.01, y * 1.01, z * 1.01]}><boxGeometry args={[x ? 0.07 : 2.1, y ? 0.07 : 2.1, z ? 0.07 : 2.1]} /><meshBasicMaterial color="#ff7a1a" /></mesh>)}
        {([["#ff3b4f", [0, 0, -Math.PI / 2], [1.9, 0, 0]], ["#2f9e44", [Math.PI / 2, 0, 0], [0, 0, 1.9]], ["#2f6bff", [0, 0, 0], [0, 1.9, 0]]] as const).map(([c, turn, at]) => <group key={c} position={[...at]} rotation={[...turn]}><mesh position-y={-0.5}><cylinderGeometry args={[0.06, 0.06, 1.2, 8]} /><meshBasicMaterial color={c} /></mesh><mesh position-y={0.25}><coneGeometry args={[0.17, 0.45, 12]} /><meshBasicMaterial color={c} /></mesh></group>)}
        <mesh position={[-1.02, 0, 0]} rotation-y={-Math.PI / 2}><planeGeometry args={[1.8, 1.5]} /><meshBasicMaterial map={cubeLabel} transparent depthWrite={false} /></mesh>
      </group>
      <Hero at={[7.4, 0, -3.4]} turn={-0.9} stop={10} pose="stop" mood="doubt" scale={1.25} />

      {/* alphabet blocks, now spelling something */}
      <mesh position={[12.4, 1, -4.6]} castShadow><boxGeometry args={[2, 2, 2]} /><meshStandardMaterial map={letters[0].map} /></mesh>
      <mesh position={[12.4, 1, -2.5]} castShadow><boxGeometry args={[2, 2, 2]} /><meshStandardMaterial map={letters[1].map} /></mesh>
    </group>
  );
}
