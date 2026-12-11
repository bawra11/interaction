"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { LANGUAGES, useRemix } from "@/features/remix";
import { Editable } from "../edit/Editable";
import { Cat } from "../cat/Cat";
import { Hero, type Puppet } from "../hero/Hero";
import { live, useStage } from "../live";
import { canvasTexture, paint, pageFont } from "../materials";
import { poseAt, STAGE, STOP_COUNT } from "../route";
import { childAt, held, smashAt, TO } from "../smash";

const letter = (text: string, back: string, front: string) =>
  canvasTexture(256, 256, (c) => {
    c.fillStyle = back;
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = front;
    c.lineWidth = 14;
    c.strokeRect(18, 18, 220, 220);
    c.fillStyle = front;
    c.font = `700 172px ${pageFont()}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, 128, 146);
  });

/** The scientific instrument. Its handle starts at the hands, just under the shoulders' reach. */
const MALLET = (
  <>
    <mesh material={paint("#e9b872")} position-y={-1.2} castShadow><cylinderGeometry args={[0.055, 0.055, 1.6, 12]} /></mesh>
    <group position-y={-1.95} rotation-x={Math.PI / 2}>
      <mesh material={paint("#d7263d")} castShadow><cylinderGeometry args={[0.3, 0.3, 0.6, 24]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} material={paint("#f9c80e")} position-y={s * 0.36} castShadow><cylinderGeometry args={[0.36, 0.36, 0.2, 24]} /></mesh>)}
    </group>
  </>
);
const BLOCKS: { colours: [string, string]; at: [number, number, number]; spin: number }[] = [
  { colours: ["#f9c80e", "#d7263d"], at: [-6.2, 1.15, -2.8], spin: 0.3 },
  { colours: ["#3f88f5", "#ffffff"], at: [-6.3, 3.45, -2.9], spin: 0.55 },
  { colours: ["#2aa876", "#ffffff"], at: [-6.15, 5.75, -2.8], spin: 0.22 },
];
const SEAT = { x: 0.9, z: -4.1, turn: 0.5 }, AT_RIDE = { x: poseAt(held(TO) / STOP_COUNT).x - STAGE + 0.2, z: -3 };

/** A child's floor: the first letter of three languages, a lattu, a ball, a kite and crayons. */
export function Floor() {
  const top = useRef<THREE.Group>(null!);
  const child = useRef<THREE.Group>(null!), puppet = useRef<Puppet>(childAt(0));
  const blockGeo = useMemo(() => new RoundedBoxGeometry(2.3, 2.3, 2.3, 2, 0.1), []);
  const letters = useRemix((r) => r.letters);
  const blocks = useMemo(() => BLOCKS.map((b, i) => ({ ...b, m: new THREE.MeshStandardMaterial({ map: letter(LANGUAGES[letters[i]][1], ...b.colours) }) })), [letters]);
  useEffect(() => () => blocks.forEach(({ m }) => { m.map!.dispose(); m.dispose(); }), [blocks]);
  const lattu = useMemo(() => new THREE.LatheGeometry([[0, 0], [0.06, 0.12], [0.16, 0.35], [0.85, 1.05], [0.95, 1.3], [0.7, 1.55], [0.2, 1.65], [0.2, 1.95], [0, 1.95]].map(([x, y]) => new THREE.Vector2(x, y)), 32), []);
  const kite = useMemo(() => {
    const half = (s: number) => new THREE.Shape([new THREE.Vector2(0, -1.9), new THREE.Vector2(1.5 * s, 0), new THREE.Vector2(0, 1.4)]);
    return [new THREE.ShapeGeometry(half(1)), new THREE.ShapeGeometry(half(-1))];
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    top.current.rotation.set(Math.sin(t * 2.1) * 0.14, t * 9, Math.cos(t * 2.1) * 0.14);
  });

  useStage(0, () => {
    const now = childAt(smashAt(live.progress * STOP_COUNT) ?? 0);
    puppet.current = now;
    child.current.position.set(SEAT.x + (AT_RIDE.x - SEAT.x) * now.near, 0, SEAT.z + (AT_RIDE.z - SEAT.z) * now.near);
    child.current.rotation.y = SEAT.turn * (1 - now.near);
  });

  return (
    <group>
      <Cat stop={0} at={[-6.15, 6.9, -2.8]} turn={0.4} posto={[-4.6, 0, 2.2]} />
      <group ref={child} position={[SEAT.x, 0, SEAT.z]} rotation-y={SEAT.turn}><Hero at={[0, 0, 0]} stop={1} pose="sit" mood="laugh" scale={1.4} puppet={puppet} holding={MALLET} /></group>
      {blocks.map((b, i) => <Editable key={i} spot="letters" part={i} dot={[b.at[0] + 1.1, b.at[1] + 0.9, b.at[2] + 1.1]}><mesh geometry={blockGeo} material={b.m} position={b.at} rotation-y={b.spin} castShadow receiveShadow /></Editable>)}

      <group ref={top} position={[3.4, 0, -4.2]}>
        <mesh geometry={lattu} material={paint("#e2571e")} castShadow />
        <mesh position-y={1.28} material={paint("#f9c80e")}><torusGeometry args={[0.93, 0.07, 8, 32]} /></mesh>
        <mesh position-y={1.28} rotation-x={Math.PI / 2} material={paint("#ffffff")}><torusGeometry args={[0.95, 0.05, 8, 32]} /></mesh>
      </group>

      <group position={[6.4, 1.15, -5.2]} rotation={[0.3, 0.4, 0.2]}>
        {["#d7263d", "#ffffff", "#3f88f5", "#ffffff", "#f9c80e", "#ffffff"].map((c, i) => (
          <mesh key={i} material={paint(c)} castShadow><sphereGeometry args={[1.15, 24, 24, (i * Math.PI) / 3, Math.PI / 3]} /></mesh>
        ))}
      </group>

      <group position={[-3.2, 2.2, -7.4]} rotation={[-0.35, 0.3, 0.35]}>
        {kite.map((g, i) => <mesh key={i} geometry={g} castShadow><meshStandardMaterial color={i ? "#d7263d" : "#7a3fd1"} side={THREE.DoubleSide} /></mesh>)}
      </group>

      {[["#2aa876", -1.2, 3.4, 0.5], ["#d7263d", 1.8, 4.1, -0.7], ["#3f88f5", 4.4, 3.2, 0.2]].map(([c, x, z, spin]) => (
        <group key={String(c)} position={[x as number, 0.2, z as number]} rotation={[0, spin as number, Math.PI / 2]}>
          <mesh material={paint(c as string)} castShadow><cylinderGeometry args={[0.2, 0.2, 1.9, 14]} /></mesh>
          <mesh material={paint(c as string)} position-y={1.15} castShadow><coneGeometry args={[0.2, 0.42, 14]} /></mesh>
        </group>
      ))}
      {[[-5.2, 2.6], [-4.5, 3.3], [7, -1.8]].map(([x, z], i) => <mesh key={i} position={[x, 0.28, z]} material={paint(["#3f88f5", "#2aa876", "#e2571e"][i], 0.1)} castShadow><sphereGeometry args={[0.28, 20, 20]} /></mesh>)}

    </group>
  );
}
