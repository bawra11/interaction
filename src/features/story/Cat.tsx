"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { findCat } from "./live";
import { paint } from "./materials";

/** Quality Assurance. She is at every stop, judging. */
export function Cat({ stop, at, turn = 0 }: { stop: number; at: [number, number, number]; turn?: number }) {
  const tail = useRef<THREE.Group>(null!);
  const head = useRef<THREE.Group>(null!);
  const curl = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [0.25, 0.02, -0.12], [0.5, 0.16, -0.08], [0.56, 0.4, 0]].map(([x, y, z]) => new THREE.Vector3(x, y, z))), 18, 0.075, 8), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + stop;
    tail.current.rotation.y = Math.sin(t * 1.8) * 0.35;
    head.current.rotation.set(Math.sin(t * 0.6) * 0.1, Math.sin(t * 0.9) * 0.45, 0);
  });
  const white = paint("#f7f3ea"), ginger = paint("#e58a35"), black = paint("#26242a");
  return (
    <group position={at} rotation-y={turn} onClick={(e) => { e.stopPropagation(); findCat(stop); }}>
      <mesh material={white} position-y={0.42} scale={[0.4, 0.46, 0.44]} castShadow><sphereGeometry args={[1, 22, 18]} /></mesh>
      <mesh material={ginger} position={[0.13, 0.5, -0.12]} scale={[0.33, 0.36, 0.36]}><sphereGeometry args={[1, 18, 14]} /></mesh>
      {[-0.17, 0.17].map((x) => <mesh key={x} material={white} position={[x, 0.18, 0.32]} castShadow><capsuleGeometry args={[0.09, 0.22, 4, 10]} /></mesh>)}
      <group ref={tail} position={[0.2, 0.1, -0.3]}><mesh geometry={curl} material={black} castShadow /></group>
      <group ref={head} position={[0, 1.02, 0.14]}>
        <mesh material={white} scale={[1.1, 0.95, 0.95]} castShadow><sphereGeometry args={[0.33, 22, 18]} /></mesh>
        <mesh material={black} position={[-0.14, 0.12, 0.03]} scale={[0.24, 0.22, 0.29]}><sphereGeometry args={[1, 16, 12]} /></mesh>
        <mesh material={ginger} position={[0.16, 0.1, 0]} scale={[0.21, 0.23, 0.27]}><sphereGeometry args={[1, 16, 12]} /></mesh>
        <mesh material={black} position={[-0.2, 0.34, 0]} rotation-z={0.25} castShadow><coneGeometry args={[0.13, 0.28, 4]} /></mesh>
        <mesh material={ginger} position={[0.2, 0.34, 0]} rotation-z={-0.25} castShadow><coneGeometry args={[0.13, 0.28, 4]} /></mesh>
        {[-0.12, 0.12].map((x) => <mesh key={x} material={paint("#9bd13c", 0.2)} position={[x, 0.02, 0.28]}><sphereGeometry args={[0.075, 12, 12]} /></mesh>)}
        {[-0.12, 0.12].map((x) => <mesh key={x} material={black} position={[x, 0.02, 0.345]} scale={[0.4, 1, 0.5]}><sphereGeometry args={[0.055, 10, 10]} /></mesh>)}
        <mesh material={paint("#e77f86")} position={[0, -0.08, 0.32]}><sphereGeometry args={[0.04, 10, 8]} /></mesh>
      </group>
    </group>
  );
}
