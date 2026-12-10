"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { findCat, type Cat as Name } from "./live";
import { canvasTexture, paint } from "./materials";

type V3 = [number, number, number];

let tabby: Record<"body" | "head" | "tail", THREE.MeshStandardMaterial> | undefined;
/** Mackerel stripes: thin and wavy down the sides, an M between the ears, rings round the tail. */
function stripes() {
  const fur = "#a98c66", dark = "#3a2d22", pale = "#d9c6a4";
  const make = (draw: (c: CanvasRenderingContext2D) => void) => new THREE.MeshStandardMaterial({ roughness: 0.85, map: canvasTexture(512, 256, (c) => { c.fillStyle = fur; c.fillRect(0, 0, 512, 256); c.strokeStyle = dark; c.lineCap = "round"; draw(c); }) });
  const line = (c: CanvasRenderingContext2D, width: number, ...points: number[]) => { c.lineWidth = width; c.beginPath(); for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]); c.stroke(); };
  // On a ball the face looks out of the picture a quarter of the way along.
  return (tabby ??= {
    body: make((c) => {
      c.fillStyle = pale; c.beginPath(); c.ellipse(128, 170, 34, 90, 0, 0, 7); c.fill();
      for (let x = 190; x < 590; x += 30) { const at = x % 512, lean = Math.sin(x) * 8; line(c, 9 + (x % 3) * 2, at + lean, 40, at - lean, 110, at + lean, 170, at, 215); }
      line(c, 16, 384, 0, 384, 256);
    }),
    head: make((c) => {
      c.fillStyle = pale; c.beginPath(); c.ellipse(128, 172, 36, 40, 0, 0, 7); c.fill();
      line(c, 9, 98, 92, 108, 52, 128, 84, 148, 52, 158, 92); // the M
      for (const s of [-1, 1]) { line(c, 8, 128 + s * 62, 120, 128 + s * 104, 108); line(c, 8, 128 + s * 60, 146, 128 + s * 100, 150); line(c, 8, 128 + s * 18, 20, 128 + s * 34, 60); }
      for (let x = 250; x < 400; x += 34) line(c, 10, x, 10, x + 6, 100);
      line(c, 8, 128, 8, 128, 46);
    }),
    tail: make((c) => { for (let x = 30; x < 512; x += 62) line(c, 24, x, 0, x, 256); c.fillStyle = dark; c.fillRect(440, 0, 72, 256); }),
  });
}

const tube = (points: V3[], r: number) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), 24, r, 10);

/** Posto: all white, all soft, eyes shut. Sorse: striped, upright, has opinions. */
function Puss({ who, stop }: { who: Name; stop: number }) {
  const soft = who === "posto";
  const tail = useRef<THREE.Group>(null!), head = useRef<THREE.Group>(null!), chest = useRef<THREE.Mesh>(null!);
  const curl = useMemo(() => (soft ? tube([[0.1, 0.1, -0.36], [0.5, 0.1, -0.2], [0.56, 0.1, 0.16], [0.28, 0.1, 0.46]], 0.12) : tube([[0, 0.05, -0.3], [0.24, 0.16, -0.5], [0.3, 0.6, -0.5], [0.14, 0.98, -0.42], [0.26, 1.16, -0.36]], 0.075)), [soft]);
  const m = useMemo(() => {
    const white = paint("#fdfbf6", 0.9), s = soft ? null : stripes();
    return { body: s?.body ?? white, head: s?.head ?? white, tail: s?.tail ?? white, leg: s?.tail ?? white, ear: soft ? white : paint("#8a6f4d", 0.85) };
  }, [soft]);
  const black = paint("#1b181b", 0.4), pink = paint("#f19aa3");

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + stop + (soft ? 2 : 0);
    if (soft) { tail.current.rotation.y = Math.sin(t) * 0.06; head.current.rotation.set(0.1 + Math.sin(t * 0.8) * 0.05, Math.sin(t * 0.5) * 0.25, Math.sin(t * 0.6) * 0.12); }
    else { tail.current.rotation.y = Math.sin(t * 4.2) * 0.3 * (0.4 + Math.abs(Math.sin(t * 0.5))); head.current.rotation.set(0.16, Math.sin(t * 0.9) ** 3 * 0.6, 0); }
    chest.current.scale.y = (soft ? 0.42 : 0.5) + Math.sin(t * (soft ? 1.4 : 2.4)) * 0.012;
  });

  return (
    <group onClick={(e) => { e.stopPropagation(); findCat(stop, who); }}>
      <mesh ref={chest} material={m.body} position-y={soft ? 0.38 : 0.46} scale={soft ? [0.47, 0.42, 0.48] : [0.35, 0.5, 0.4]} castShadow><sphereGeometry args={[1, 28, 22]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          {soft ? <mesh material={m.leg} position={[s * 0.17, 0.11, 0.42]} scale={[1, 0.8, 1.2]} castShadow><sphereGeometry args={[0.14, 16, 12]} /></mesh>
            : <mesh material={m.leg} position={[s * 0.16, 0.24, 0.32]} castShadow><capsuleGeometry args={[0.085, 0.36, 4, 12]} /></mesh>}
          {!soft && <mesh material={m.leg} position={[s * 0.27, 0.16, -0.02]} scale={[0.6, 0.9, 1.25]} castShadow><sphereGeometry args={[0.24, 16, 12]} /></mesh>}
        </group>
      ))}
      <group ref={tail}><mesh geometry={curl} material={m.tail} castShadow /></group>
      <group ref={head} position={soft ? [0, 0.92, 0.2] : [0, 1.1, 0.16]}>
        <mesh material={m.head} scale={soft ? [1.16, 0.98, 1] : [1.06, 0.94, 0.96]} castShadow><sphereGeometry args={[0.33, 28, 22]} /></mesh>
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh material={m.ear} position={[s * 0.21, 0.32, 0]} rotation={[0, 0, -s * (soft ? 0.3 : 0.5)]} castShadow><coneGeometry args={[soft ? 0.12 : 0.13, soft ? 0.24 : 0.34, 4]} /></mesh>
            <mesh material={pink} position={[s * 0.205, 0.305, 0.045]} rotation={[0.1, 0, -s * (soft ? 0.3 : 0.5)]}><coneGeometry args={[0.07, soft ? 0.18 : 0.24, 4]} /></mesh>
            {soft ? (
              <>
                {/* asleep with happiness */}
                <mesh material={black} position={[s * 0.14, 0, 0.31]} rotation={[-0.1, s * 0.35, 0]}><torusGeometry args={[0.06, 0.016, 6, 14, Math.PI]} /></mesh>
                <mesh material={pink} position={[s * 0.23, -0.09, 0.25]} scale={[1, 0.6, 0.3]}><sphereGeometry args={[0.06, 10, 8]} /></mesh>
              </>
            ) : (
              <>
                <mesh material={paint("#f2c01e", 0.2)} position={[s * 0.13, 0.03, 0.27]} scale={[1.15, 0.8, 0.8]}><sphereGeometry args={[0.08, 14, 12]} /></mesh>
                <mesh material={black} position={[s * 0.13, 0.03, 0.335]} scale={[0.32, 1, 0.4]}><sphereGeometry args={[0.055, 10, 10]} /></mesh>
                <mesh material={black} position={[s * 0.13, 0.1, 0.315]} rotation-z={s * 0.42}><boxGeometry args={[0.2, 0.05, 0.07]} /></mesh>
                <mesh material={paint("#ffffff")} position={[s * 0.06, -0.2, 0.3]} rotation-x={Math.PI}><coneGeometry args={[0.024, 0.09, 6]} /></mesh>
              </>
            )}
            {[-0.06, 0.08].map((a) => <mesh key={a} material={soft ? paint("#c9c3bb") : black} position={[s * 0.27, -0.1 + a * 0.4, 0.27]} rotation={[0, s * 0.5, s * a * 2]}><boxGeometry args={[0.3, 0.008, 0.008]} /></mesh>)}
          </group>
        ))}
        <mesh material={pink} position={[0, -0.07, 0.335]} scale={[1.2, 0.8, 0.8]}><sphereGeometry args={[0.04, 10, 8]} /></mesh>
        {!soft && <mesh material={black} position={[0, -0.17, 0.3]} rotation-z={Math.PI * 0}><torusGeometry args={[0.07, 0.014, 6, 12, Math.PI]} /></mesh>}
      </group>
    </group>
  );
}

/** Quality Assurance, both of them, at every stop. Sorse sits at `at`; Posto beside, or wherever `posto` says. */
export function Cat({ stop, at, turn = 0, posto }: { stop: number; at: V3; turn?: number; posto?: V3 }) {
  return (
    <>
      <group position={at} rotation-y={turn}><Puss who="sorse" stop={stop} /></group>
      <group position={posto ?? [at[0] - Math.cos(turn) * 1.05, at[1], at[2] + Math.sin(turn) * 1.05 + 0.25]} rotation-y={turn + 0.2}><Puss who="posto" stop={stop} /></group>
    </>
  );
}
