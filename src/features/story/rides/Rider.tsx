import { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Mesh } from "three";
import { Hero, type Rig } from "../hero/Hero";
import { NOW } from "../hero/wardrobe";
import { CHROME, DARK, Disc, GREY, Hoop, Box, Rod, RUBBER, type V3 } from "./kit";

const BOTH = [1, -1] as const;

/** On two wheels, holding on. */
export const Rider = ({ seat, scale, rig, pose }: { seat: [number, number]; scale: number; rig: Rig; pose: "moto" | "pedal" }) => <group name="rider" position={[...seat, 0]}><Hero at={[0, 0, 0]} turn={Math.PI / 2} stop={NOW} pose={pose} scale={scale} rig={rig} /></group>;

/** In a seat, at the wheel. */
export const Driver = ({ at, scale }: { at: V3; scale: number }) => <group name="rider" position={at}><Hero at={[0, 0, 0]} turn={Math.PI / 2} stop={NOW} pose="drive" scale={scale} /></group>;

/** The hair didn't fit under a roof, so the driver and the steering wheel have moved upstairs. `at` is on the roof. */
export function Hatch({ at: [x, y, z], driver, scale = 0.7 }: { at: V3; driver?: boolean; scale?: number }) {
  return (
    <>
      <Hoop r={0.46 * scale} tube={0.07} at={[x, y, z]} turn={[Math.PI / 2, 0, 0]} m={DARK} />
      {driver ? (
        <>
          <Driver at={[x, y - 0.54 * scale, z]} scale={scale} />
          <Rod a={[x + 1.1 * scale, y - 0.1, z]} b={[x + 0.92 * scale, y + 0.3 * scale, z]} r={0.03} m={DARK} /><Hoop r={0.25 * scale} tube={0.035} at={[x + 0.9 * scale, y + 0.32 * scale, z]} turn={[0.5, Math.PI / 2, 0]} m={DARK} />
        </>
      ) : <mesh material={DARK} position={[x, y, z]}><cylinderGeometry args={[0.46 * scale, 0.46 * scale, 0.08, 28]} /></mesh>}
    </>
  );
}

/** How far round pedals go. */
export const CRANK = 0.24;
/** Two pedals. Ride turns them, and the rider's feet follow. They rest with one a little down. */
export function Cranks({ at, crank }: { at: readonly [number, number]; crank: RefObject<Group | null> }) {
  const treads = useRef<(Mesh | null)[]>([]);
  // However the cranks turn, a pedal stays level.
  useFrame(() => treads.current.forEach((t) => { if (t) t.rotation.z = -crank.current!.rotation.z; }));
  return (
    <group ref={crank} name="crank" position={[...at, 0]} rotation-z={-0.4}>
      <Disc r={0.14} w={0.03} at={[0, 0, -0.12]} m={GREY} />
      {[0, 1, 2].map((i) => <Box key={i} size={[0.3, 0.03, 0.035]} r={0} at={[0, 0, -0.12]} turn={[0, 0, (i * Math.PI) / 3]} m={CHROME} />)}
      {BOTH.map((s, i) => <group key={s}><Rod a={[0, 0, s * 0.15]} b={[s * CRANK, 0, s * 0.19]} r={0.034} m={DARK} /><mesh ref={(m) => { treads.current[i] = m; }} position={[s * CRANK, 0, s * 0.3]} material={RUBBER} castShadow><boxGeometry args={[0.2, 0.05, 0.17]} /></mesh></group>)}
    </group>
  );
}
