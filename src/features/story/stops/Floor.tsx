"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { Cat } from "../Cat";
import { Hero } from "../Hero";
import { canvasTexture, paint, pageFont } from "../materials";

const letter = (text: string, back: string, front: string) =>
  canvasTexture(256, 256, (c) => {
    c.fillStyle = back;
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = front;
    c.lineWidth = 14;
    c.strokeRect(18, 18, 220, 220);
    c.fillStyle = front;
    c.font = `700 150px ${pageFont()}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, 128, 146);
  });

/** A child's floor: alphabet blocks, a lattu, a ball, a kite, crayons, and the chair leg you always hit. */
export function Floor() {
  const top = useRef<THREE.Group>(null!);
  const blockGeo = useMemo(() => new RoundedBoxGeometry(1.9, 1.9, 1.9, 2, 0.1), []);
  const blocks = useMemo(() => [
    { m: new THREE.MeshStandardMaterial({ map: letter("অ", "#f9c80e", "#d7263d") }), at: [-4.6, 0.95, -4.2] as const, spin: 0.25 },
    { m: new THREE.MeshStandardMaterial({ map: letter("আ", "#3f88f5", "#ffffff") }), at: [-2.3, 0.95, -4.6] as const, spin: -0.12 },
    { m: new THREE.MeshStandardMaterial({ map: letter("ক", "#2aa876", "#ffffff") }), at: [-3.5, 2.85, -4.4] as const, spin: 0.5 },
  ], []);
  const lattu = useMemo(() => new THREE.LatheGeometry([[0, 0], [0.06, 0.12], [0.16, 0.35], [0.85, 1.05], [0.95, 1.3], [0.7, 1.55], [0.2, 1.65], [0.2, 1.95], [0, 1.95]].map(([x, y]) => new THREE.Vector2(x, y)), 32), []);
  const kite = useMemo(() => {
    const half = (s: number) => new THREE.Shape([new THREE.Vector2(0, -1.9), new THREE.Vector2(1.5 * s, 0), new THREE.Vector2(0, 1.4)]);
    return [new THREE.ShapeGeometry(half(1)), new THREE.ShapeGeometry(half(-1))];
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    top.current.rotation.set(Math.sin(t * 2.1) * 0.14, t * 9, Math.cos(t * 2.1) * 0.14);
  });

  return (
    <group>
      <Cat stop={0} at={[-3.5, 3.8, -4.4]} turn={0.4} posto={[-4.6, 0, 2.2]} />
      <Hero at={[0.9, 0, -4.1]} turn={0.5} age={0} pose="sit" scale={1.4} />
      {blocks.map((b, i) => <mesh key={i} geometry={blockGeo} material={b.m} position={b.at} rotation-y={b.spin} castShadow receiveShadow />)}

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

      <group position={[-7.4, 1.7, -6.6]} rotation={[-0.35, 0.3, 0.35]}>
        {kite.map((g, i) => <mesh key={i} geometry={g} castShadow><meshStandardMaterial color={i ? "#d7263d" : "#7a3fd1"} side={THREE.DoubleSide} /></mesh>)}
      </group>

      {[["#2aa876", -1.2, 3.4, 0.5], ["#d7263d", 1.8, 4.1, -0.7], ["#3f88f5", 4.4, 3.2, 0.2]].map(([c, x, z, spin]) => (
        <group key={String(c)} position={[x as number, 0.2, z as number]} rotation={[0, spin as number, Math.PI / 2]}>
          <mesh material={paint(c as string)} castShadow><cylinderGeometry args={[0.2, 0.2, 1.9, 14]} /></mesh>
          <mesh material={paint(c as string)} position-y={1.15} castShadow><coneGeometry args={[0.2, 0.42, 14]} /></mesh>
        </group>
      ))}
      {[[-5.2, 2.6], [-4.5, 3.3], [7, -1.8]].map(([x, z], i) => <mesh key={i} position={[x, 0.28, z]} material={paint(["#3f88f5", "#2aa876", "#e2571e"][i], 0.1)} castShadow><sphereGeometry args={[0.28, 20, 20]} /></mesh>)}

      <mesh position={[12.6, 9, 0]} material={paint("#9a5b2f")} castShadow><boxGeometry args={[1.6, 18, 1.6]} /></mesh>
      <mesh position={[12.6, 0.2, 0]} material={paint("#7a4522")} castShadow><boxGeometry args={[2, 0.4, 2]} /></mesh>
    </group>
  );
}
