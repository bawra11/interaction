"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { findCat, onFind, useStage, type Cat as Name } from "../live";
import { paint } from "../materials";
import { blend, CHANGE, HOLD, MOODS, moment, PERCHED, POSES, type V } from "./poses";
import { coat, POINTS, skin } from "./skin";

const ink = (hex: string) => new THREE.Color(hex).toArray() as V;
const PAPER = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 });
const flat = (color: string) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.9 });
const WHITE = flat("#fdfbf6"), FUR = flat("#a98c66"), PALE = flat("#d9c6a4"), EAR = flat("#8a6f4d"), DARK = flat("#3a2d22");

let coats: Record<Name, THREE.BufferAttribute> | undefined;
/** Posto is white all over. Sorse wears mackerel stripes: a line down the back, ribs down the sides, rings round the rest. */
function coatOf(who: Name) {
  const [white, fur, dark, pale] = ["#fdfbf6", "#a98c66", "#3a2d22", "#d9c6a4"].map(ink);
  return (coats ??= {
    posto: new THREE.BufferAttribute(coat(() => white), 3),
    sorse: new THREE.BufferAttribute(coat((part, ring, up) => {
      if (part === "body") return up < -0.7 ? pale : up > 0.9 || ring % 3 === 0 ? dark : fur;
      if (part === "tail") return ring > 8 || ring % 3 === 0 ? dark : fur;
      return ring > 4 ? pale : ring % 2 ? dark : fur;
    }), 3),
  })[who];
}

/** One cat, forever changing its mind about how to sit. */
function Puss({ who, stop, perched }: { who: Name; stop: number; perched: boolean }) {
  const soft = who === "posto";
  const whole = useRef<THREE.Group>(null!), head = useRef<THREE.Group>(null!);
  const petted = useRef({ at: -9, now: 0 });
  const order = useMemo(() => MOODS[who].filter((p) => !perched || PERCHED.includes(p)), [who, perched]);
  const body = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(POINTS * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("color", coatOf(who));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8, 0), 2);
    return g;
  }, [who]);

  const pose = (time: number) => {
    const p = petted.current, since = time - p.at;
    p.now = time;
    // Every stop starts somewhere else in the day, so the two of them are never in step.
    const seconds = time + stop * 2.3 * (HOLD + CHANGE) + (soft ? 1.6 : 0);
    const { from, to, part } = moment(order, seconds);
    let now = blend(POSES[from], POSES[to], part);
    const shock = since < 2.4 ? Math.min(1, since * 6, (2.4 - since) * 2) : 0;
    if (shock) now = blend(now, POSES[soft ? (perched ? "lookUp" : "flop") : "arch"], shock);
    // Breathing, and a tail that never quite stops.
    const breath = Math.sin(time * (soft ? 1.5 : 2.4)) * 0.012, swish = Math.sin(time * (soft ? 1.3 : 3.6) + stop) * (soft ? 0.06 : 0.13);
    const alive = { ...now, spine: now.spine.map(([x, y, z], i): V => [x, y + breath * (i > 0 ? 1 : 0), z]), tail: now.tail.map(([x, y, z], i): V => [x + (swish * i * i) / 5, y, z]) };
    const positions = body.getAttribute("position") as THREE.BufferAttribute;
    skin(alive, positions.array as Float32Array);
    positions.needsUpdate = true;
    const [x, y, z] = alive.spine[4], glance = soft ? Math.sin(time * 0.6) * 0.14 : Math.sin(time * 0.9) ** 3 * 0.35;
    head.current.position.set(x, y, z);
    head.current.rotation.set(now.look[0] + Math.sin(time * 0.8) * 0.04, now.look[1] + glance, now.look[2], "YXZ");
    whole.current.rotation.y = now.yaw;
  };
  useLayoutEffect(() => { pose(0); });
  useLayoutEffect(() => onFind((at, cat) => { if (at === stop && cat === who) petted.current.at = petted.current.now; }), [stop, who]);
  useStage(stop, (_, __, t) => pose(t));

  const fur = soft ? WHITE : FUR, black = paint("#1b181b", 0.4), pink = paint("#f19aa3");
  return (
    <group ref={whole} scale={0.92} onClick={(e) => { e.stopPropagation(); findCat(stop, who); }}>
      <mesh geometry={body} material={PAPER} castShadow />
      <group ref={head}>
        <mesh material={fur} scale={soft ? [1.14, 0.96, 1] : [1.06, 0.92, 1]} castShadow><icosahedronGeometry args={[0.31, 1]} /></mesh>
        <mesh material={soft ? WHITE : PALE} position={[0, -0.11, 0.22]} scale={[1.2, 0.75, 0.8]}><icosahedronGeometry args={[0.14, 1]} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh material={soft ? WHITE : EAR} position={[s * 0.19, 0.31, -0.02]} rotation={[0, s * 0.4, -s * (soft ? 0.25 : 0.32)]} castShadow><coneGeometry args={[0.13, soft ? 0.28 : 0.38, 4]} /></mesh>
            <mesh material={pink} position={[s * 0.185, 0.29, 0.035]} rotation={[0.1, s * 0.4, -s * (soft ? 0.25 : 0.32)]}><coneGeometry args={[0.07, soft ? 0.2 : 0.27, 4]} /></mesh>
            {soft ? (
              <>
                <mesh material={black} position={[s * 0.14, 0.01, 0.285]} rotation={[-0.1, s * 0.35, 0]}><torusGeometry args={[0.06, 0.017, 6, 14, Math.PI]} /></mesh>
                <mesh material={pink} position={[s * 0.22, -0.08, 0.235]} scale={[1, 0.6, 0.3]}><sphereGeometry args={[0.06, 10, 8]} /></mesh>
              </>
            ) : (
              <>
                <mesh material={paint("#f2c01e", 0.2)} position={[s * 0.13, 0.03, 0.25]} scale={[1.15, 0.8, 0.8]}><sphereGeometry args={[0.08, 14, 12]} /></mesh>
                <mesh material={black} position={[s * 0.13, 0.03, 0.315]} scale={[0.32, 1, 0.4]}><sphereGeometry args={[0.055, 10, 10]} /></mesh>
                <mesh material={DARK} position={[s * 0.13, 0.1, 0.285]} rotation-z={s * 0.42}><boxGeometry args={[0.2, 0.05, 0.07]} /></mesh>
                {/* the M between the ears, and the cheeks */}
                <mesh material={DARK} position={[s * 0.06, 0.2, 0.24]} rotation={[-0.75, 0, s * 0.25]}><boxGeometry args={[0.035, 0.16, 0.03]} /></mesh>
                <mesh material={DARK} position={[s * 0.29, 0, 0.1]} rotation={[0, s * 0.5, s * 0.2]}><boxGeometry args={[0.05, 0.035, 0.22]} /></mesh>
                <mesh material={paint("#ffffff")} position={[s * 0.055, -0.2, 0.29]} rotation-x={Math.PI}><coneGeometry args={[0.024, 0.09, 6]} /></mesh>
              </>
            )}
            {[-0.06, 0.08].map((a) => <mesh key={a} material={soft ? paint("#c9c3bb") : black} position={[s * 0.26, -0.1 + a * 0.4, 0.28]} rotation={[0, s * 0.5, s * a * 2]}><boxGeometry args={[0.28, 0.008, 0.008]} /></mesh>)}
          </group>
        ))}
        <mesh material={pink} position={[0, -0.06, 0.335]} scale={[1.2, 0.8, 0.8]}><sphereGeometry args={[0.038, 10, 8]} /></mesh>
        {!soft && <mesh material={black} position={[0, -0.17, 0.31]}><torusGeometry args={[0.06, 0.013, 6, 12, Math.PI]} /></mesh>}
      </group>
    </group>
  );
}

/** Quality Assurance, both of them, at every stop. Sorse sits at `at`; Posto beside, or wherever `posto` says. */
export function Cat({ stop, at, turn = 0, posto = [at[0] - Math.cos(turn) * 1.3, at[1], at[2] + Math.sin(turn) * 1.3 + 0.25] }: { stop: number; at: V; turn?: number; posto?: V }) {
  return (
    <>
      <group position={at} rotation-y={turn}><Puss who="sorse" stop={stop} perched={at[1] > 0.5} /></group>
      <group position={posto} rotation-y={turn + 0.2}><Puss who="posto" stop={stop} perched={posto[1] > 0.5} /></group>
    </>
  );
}
