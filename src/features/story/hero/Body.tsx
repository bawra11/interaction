"use client";

import * as THREE from "three";
import { paint } from "../materials";
import { Hand, type Grip } from "./Hand";
import { FORMAL, holiday } from "./prints";
import type { Look } from "./wardrobe";

export type Mats = { skin: THREE.Material; hair: THREE.Material; cloth: THREE.Material; trim: THREE.Material };
type Outfit = { top: THREE.Material; edge: THREE.Material; legs: THREE.Material; shorts?: boolean; sleeve: "wide" | "full" | "short" | "none"; shoe: "canvas" | "leather" | "slipper" };

/** What each way of dressing is made of. */
export function outfit(wears: Look["wears"], m: Mats): Outfit {
  const navy = paint("#2b3350");
  if (wears === "frock") return { top: m.trim, edge: paint("#fff4dc"), legs: m.skin, sleeve: "none", shoe: "canvas" };
  if (wears === "vest") return { top: m.trim, edge: paint("#fff4dc"), legs: navy, shorts: true, sleeve: "none", shoe: "canvas" };
  if (wears === "formal") return { top: FORMAL.shirt(), edge: FORMAL.shirt(), legs: FORMAL.trousers(), sleeve: "full", shoe: "leather" };
  if (wears === "holiday") return { top: holiday().mountains, edge: paint("#12355b"), legs: holiday().beach, shorts: true, sleeve: "short", shoe: "slipper" };
  return { top: m.cloth, edge: m.trim, legs: navy, sleeve: "wide", shoe: "canvas" };
}

export function Trunk({ wears, neck: tied, o, m, hipY, shoulderY }: { wears: Look["wears"]; neck?: Look["neck"]; o: Outfit; m: Mats; hipY: number; shoulderY: number }) {
  const body = shoulderY - hipY - 0.06, neck = <mesh material={m.skin} position-y={shoulderY + 0.1}><cylinderGeometry args={[0.17, 0.19, 0.3, 18]} /></mesh>;
  const shoulders = <mesh material={wears === "holiday" ? o.edge : o.top} position-y={shoulderY - 0.02} scale-y={0.55} castShadow><sphereGeometry args={[0.31, 22, 12]} /></mesh>;
  if (wears === "kurta") return (
    <>
      <mesh material={o.top} position-y={hipY + body / 2 - 0.04} castShadow><cylinderGeometry args={[0.31, 0.46, body + 0.2, 26, 1, true]} /></mesh>
      <mesh material={o.edge} position-y={hipY - 0.14} rotation-x={Math.PI / 2}><torusGeometry args={[0.46, 0.025, 6, 30]} /></mesh>
      {shoulders}{neck}
      {/* the slit and its border */}
      <mesh material={o.edge} position={[0, shoulderY + 0.1, 0.01]} rotation-x={Math.PI / 2 + 0.12}><torusGeometry args={[0.2, 0.035, 8, 24]} /></mesh>
      <mesh material={m.skin} position={[0, shoulderY - 0.06, 0.262]} rotation={[-0.35, 0, Math.PI]} scale={[0.5, 1, 1]}><circleGeometry args={[0.16, 3, Math.PI / 6]} /></mesh>
    </>
  );
  const loose = wears === "holiday", hem = loose ? hipY - 0.06 : hipY + 0.06, wide = loose ? 0.43 : 0.37, long = shoulderY - hem;
  return (
    <>
      <mesh material={o.legs} position-y={hipY} scale={[0.4, 0.3, 0.34]} castShadow><sphereGeometry args={[1, 24, 16]} /></mesh>
      {/* turned round, so that the seam is at the back */}
      <mesh material={o.top} position-y={hem + long / 2} rotation-y={Math.PI} castShadow><cylinderGeometry args={[0.31, wide, long, 26, 1, true]} /></mesh>
      {shoulders}{neck}
      {wears === "formal" ? (
        <>
          <mesh material={paint("#15151a", 0.4)} position-y={hipY + 0.08}><cylinderGeometry args={[0.375, 0.385, 0.1, 26]} /></mesh>
          <mesh material={paint("#d8b45a", 0.3)} position={[0, hipY + 0.08, 0.38]}><boxGeometry args={[0.13, 0.1, 0.03]} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} material={o.top} position={[s * 0.12, shoulderY + 0.12, 0.17]} rotation={[-0.45, s * 0.5, s * 0.5]}><boxGeometry args={[0.2, 0.13, 0.03]} /></mesh>)}
          {tied === "bow" ? <Bow at={[0, shoulderY + 0.06, 0.32]} size={1.15} material={FORMAL.tie()} /> : <>
          <mesh material={FORMAL.tie()} position={[0, shoulderY + 0.06, 0.27]} rotation={[-0.3, 0, Math.PI]}><cylinderGeometry args={[0.05, 0.085, 0.13, 4]} /></mesh>
          <mesh material={FORMAL.tie()} position={[0, (shoulderY + hipY) / 2 + 0.06, 0.355]} rotation={[-0.05, Math.PI / 4, 0, "YXZ"]} scale={[1, 1, 1]}><cylinderGeometry args={[0.05, 0.12, long * 0.74, 4]} /></mesh>
          </>}
        </>
      ) : (
        <>
          <mesh material={o.edge} position-y={hem} rotation-x={Math.PI / 2}><torusGeometry args={[wide, 0.022, 6, 30]} /></mesh>
          {wears === "frock" && <mesh material={o.top} position-y={hem - 0.02} castShadow><cylinderGeometry args={[wide, 0.66, 0.34, 30, 1, true]} /></mesh>}
          <mesh material={o.edge} position={[0, shoulderY + (loose ? 0.1 : 0.06), 0.02]} rotation-x={Math.PI / 2 + 0.2}><torusGeometry args={[loose ? 0.2 : 0.235, 0.03, 8, 24]} /></mesh>
        </>
      )}
    </>
  );
}

/** A ribbon, tied. */
export const Bow = ({ at, size = 1, material }: { at: [number, number, number]; size?: number; material: THREE.Material }) => (
  <group position={at} scale={size}>
    {[-1, 1].map((s) => <mesh key={s} material={material} position-x={s * 0.1} rotation-z={s * Math.PI / 2} scale-z={0.5} castShadow><coneGeometry args={[0.11, 0.19, 14]} /></mesh>)}
    <mesh material={material}><sphereGeometry args={[0.055, 12, 10]} /></mesh>
  </group>
);

export function Leg({ long, o, skin, knee, foot }: { long: number; o: Outfit; skin: THREE.Material; knee: (g: THREE.Group | null) => void; foot: (g: THREE.Group | null) => void }) {
  const half = long / 2, bare = !!o.shorts;
  return (
    <>
      <mesh material={bare ? skin : o.legs} position-y={-half / 2} castShadow><capsuleGeometry args={[bare ? 0.13 : 0.17, half, 6, 14]} /></mesh>
      {bare && <mesh material={o.legs} position-y={-half * 0.48} castShadow><cylinderGeometry args={[0.2, 0.25, half * 1.1, 20, 1, true]} /></mesh>}
      <group ref={knee} position-y={-half}>
        <mesh material={bare ? skin : o.legs} position-y={-half / 2 + 0.04} castShadow><capsuleGeometry args={[bare ? 0.115 : 0.165, half - 0.1, 6, 14]} /></mesh>
        <group ref={foot} position-y={-half}><Shoe kind={o.shoe} skin={skin} /></group>
      </group>
    </>
  );
}

function Shoe({ kind, skin }: { kind: Outfit["shoe"]; skin: THREE.Material }) {
  if (kind === "leather") return (
    <>
      <mesh material={FORMAL.shoe()} position={[0, 0, 0.13]} scale={[0.17, 0.12, 0.36]} castShadow><sphereGeometry args={[1, 20, 14]} /></mesh>
      <mesh material={FORMAL.shoe()} position={[0, -0.07, -0.08]}><boxGeometry args={[0.26, 0.1, 0.2]} /></mesh>
    </>
  );
  if (kind === "slipper") return (
    <>
      <mesh material={skin} position={[0, -0.02, 0.1]} scale={[0.14, 0.09, 0.26]} castShadow><sphereGeometry args={[1, 18, 14]} /></mesh>
      <mesh material={paint("#1d6fe0")} position={[0, -0.1, 0.11]} scale={[0.2, 1, 0.34]} castShadow><cylinderGeometry args={[1, 1, 0.05, 24]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} material={paint("#f9c80e")} position={[s * 0.07, 0.04, 0.2]} rotation={[0.45, s * 0.55, 0]}><boxGeometry args={[0.05, 0.04, 0.26]} /></mesh>)}
    </>
  );
  return <mesh material={paint("#f4f4f4")} position={[0, 0, 0.1]} scale={[1, 0.65, 1.5]} castShadow><sphereGeometry args={[0.19, 18, 14]} /></mesh>;
}

export function Arm({ long, o, skin, grip, bend = 0, wrist = 0, splay = 0, elbow }: { long: number; o: Outfit; skin: THREE.Material; grip: Grip; bend?: number; wrist?: number; splay?: number; elbow: React.Ref<THREE.Group> }) {
  const half = long * 0.48, { sleeve } = o, covered = sleeve === "wide" || sleeve === "full";
  return (
    <>
      <mesh material={covered ? o.top : skin} position-y={-half / 2} castShadow><capsuleGeometry args={[covered ? 0.135 : 0.1, half - 0.04, 6, 14]} /></mesh>
      {sleeve === "short" && <><mesh material={o.top} position-y={-half * 0.36} castShadow><cylinderGeometry args={[0.145, 0.19, half * 0.85, 18, 1, true]} /></mesh><mesh material={o.edge} position-y={-half * 0.78} rotation-x={Math.PI / 2}><torusGeometry args={[0.185, 0.018, 6, 22]} /></mesh></>}
      {sleeve !== "none" && sleeve !== "wide" && <mesh material={sleeve === "short" ? o.edge : o.top} castShadow><sphereGeometry args={[0.15, 16, 12]} /></mesh>}
      <group ref={elbow} position-y={-half} rotation={[-bend, 0, splay]}>
        {sleeve === "wide" && <><mesh material={o.top} position-y={-half * 0.4} castShadow><cylinderGeometry args={[0.13, 0.17, half * 0.9, 18, 1, true]} /></mesh><mesh material={o.edge} position-y={-half * 0.84} rotation-x={Math.PI / 2}><torusGeometry args={[0.165, 0.025, 6, 22]} /></mesh></>}
        {sleeve === "full" && <><mesh material={o.top} position-y={-half * 0.4} castShadow><cylinderGeometry args={[0.132, 0.105, half * 0.84, 18]} /></mesh><mesh material={o.edge} position-y={-half * 0.82}><cylinderGeometry args={[0.122, 0.122, 0.09, 18]} /></mesh></>}
        <mesh material={skin} position-y={covered ? -half * 0.8 : -half * 0.5}><capsuleGeometry args={[covered ? 0.085 : 0.09, covered ? half * 0.4 : half * 0.9, 4, 12]} /></mesh>
        <group position-y={-half * 0.98} rotation-x={-wrist}><Hand grip={grip} skin={skin} /></group>
      </group>
    </>
  );
}
