"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useRemix } from "@/features/remix";
import { paint } from "../materials";
import { Face } from "./Face";
import { Hand, type Grip } from "./Hand";
import { kurta } from "./kurta";
import type { MoodName } from "./moods";

/** Limb angles in radians: forward, outward, how far the elbow bends, how far the wrist does, and which way the forearm leans. */
type Limb = [forward: number, out: number, elbow?: number, wrist?: number, splay?: number];
/** Somebody else moving the limbs: see smash.ts. */
export type Puppet = { arms: number; stand: number; hop: number; lean: number };
type HeroPose = { armL?: Limb; armR?: Limb; gripL?: Grip; gripR?: Grip; legs?: number; lean?: number; nod?: number; tilt?: number };

const POSES = {
  stand: {},
  sit: { legs: 1.5, armL: [0.35, 0.25, 0.5], armR: [0.35, 0.25, 0.5], nod: 0.1 },
  raise: { armL: [1.5, 0.5, 0.5], armR: [0.2, 0.2], gripL: "palm", nod: -0.1 },
  point: { armR: [1.35, 0.3, 0.2], gripR: "point" },
  shrug: { armL: [0.2, 0.35, 1.5, -0.4, 1.1], armR: [0.2, 0.35, 1.5, -0.4, 1.1], gripL: "palm", gripR: "palm", tilt: 0.16 },
  ride: { legs: 1.15, armL: [1, 0.12, 0.2], armR: [1, 0.12, 0.2], lean: 0.18 },
  drive: { legs: 1.5, armL: [1.05, -0.05, 0.2], armR: [1.05, -0.05, 0.2], nod: 0.05 },
  moto: { legs: 1.1, armL: [1.05, 0.3, 0.2], armR: [1.05, 0.3, 0.2], lean: 0.28, nod: -0.2 },
  hips: { armL: [-0.25, 0.8, 0.5, 0, -1.5], armR: [-0.25, 0.8, 0.5, 0, -1.5] },
  /** Talk to the hand. */
  stop: { armL: [0.75, 0.3, 1.75, -0.1, 0.75], armR: [0, 0.16], gripL: "palm", tilt: -0.08, nod: -0.06 },
  /** Fingers crossed. */
  hope: { armL: [0.35, 0.3, 2.35, 0, 0.75], armR: [0, 0.16], gripL: "cross", tilt: 0.14 },
  pedal: { legs: 0.38, armL: [1.45, 0.35, 0.15], armR: [1.45, 0.35, 0.15], lean: 0.75, nod: -0.5 },
  doze: { legs: 1.5, armL: [0.3, 0.2, 0.6], armR: [0.3, 0.2, 0.6], nod: 0.3, tilt: 0.14 },
} satisfies Record<string, HeroPose>;

/** The toy who lives the story. Visitors choose who it is; `age` runs from 0 (toddler) to 1 (now). Tap it and it waves. */
export function Hero({ at, turn = 0, age, pose = "stand", mood = "cool", scale = 1, hat, puppet, holding }: { at: [number, number, number]; turn?: number; age: number; pose?: keyof typeof POSES; mood?: MoodName; scale?: number; hat?: boolean; puppet?: React.RefObject<Puppet>; holding?: React.ReactNode }) {
  const { hero } = useRemix();
  const root = useRef<THREE.Group>(null!), head = useRef<THREE.Group>(null!);
  const armL = useRef<THREE.Group>(null!), torso = useRef<THREE.Group>(null!), held = useRef<THREE.Group>(null!), legs = useRef<(THREE.Group | null)[]>([]);
  const armR = useRef<THREE.Group>(null!), elbowR = useRef<THREE.Group>(null!);
  const hop = useRef({ asked: false, at: -9 }), laughing = useRef(false);
  const p: HeroPose = POSES[pose];

  const m = useMemo(() => ({
    skin: new THREE.MeshStandardMaterial({ color: hero.skin, roughness: 0.6 }),
    hair: new THREE.MeshStandardMaterial({ color: hero.hairColour, roughness: 0.42 }),
    cloth: new THREE.MeshStandardMaterial({ map: kurta(hero.shirt), roughness: 0.8 }),
    trim: new THREE.MeshStandardMaterial({ color: hero.shirt, roughness: 0.8, side: THREE.DoubleSide }),
  }), [hero.skin, hero.hairColour, hero.shirt]);
  useEffect(() => () => { m.cloth.map!.dispose(); Object.values(m).forEach((x) => x.dispose()); }, [m]);
  const trousers = paint("#2b3350"), shoe = paint("#f4f4f4");

  // A toddler is mostly head. Legs and body do the growing.
  const leg = 0.5 + 0.75 * age, body = 0.75 + 0.4 * age, r = 0.72 - 0.08 * age, reach = 0.62 + 0.32 * age;
  const hipY = p.legs && p.legs > 1 ? 0.24 : leg + 0.14;
  const shoulderY = hipY + body + 0.06;
  const headY = shoulderY + 0.1 + r * 1.04;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (hop.current.asked) hop.current = { asked: false, at: t };
    const since = t - hop.current.at, jumping = since < 1.6, quiet = mood === "sleep" && !jumping;
    laughing.current = jumping;
    root.current.position.y = at[1] + (since < 0.5 ? Math.sin((since / 0.5) * Math.PI) * 0.7 : 0);
    head.current.rotation.set((jumping ? -0.05 : p.nod ?? 0) + Math.sin(t * (quiet ? 1 : 1.3)) * (quiet ? 0.07 : 0.03), quiet ? 0 : Math.sin(t * 0.7) * 0.14, p.tilt ?? 0);
    const [fwd, out, bend = 0.12, , splay = 0] = p.armR ?? [0.08, 0.14];
    armR.current.rotation.set(jumping ? -2.5 : -fwd, 0, jumping ? -0.5 - Math.sin(since * 16) * 0.3 : -out);
    elbowR.current.rotation.set(jumping ? -0.3 : -bend, 0, jumping ? 0 : splay);
    if (puppet) {
      const { arms, stand, hop: high, lean } = puppet.current;
      root.current.position.y += ((leg + 0.14 - hipY) * stand + high) * scale;
      torso.current.rotation.x = lean;
      legs.current.forEach((l, i) => l!.rotation.set(-(p.legs ?? 0) * (1 - stand), 0, (i ? -0.16 : 0.16) * (1 - stand)));
      armL.current.rotation.set(-arms, 0, -0.45); armR.current.rotation.set(-arms, 0, 0.45);
      held.current.rotation.x = -arms;
    }
  });
  const tap = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); hop.current.asked = true; };

  const [lFwd, lOut, lBend = 0.12, lWrist = 0, lSplay = 0] = p.armL ?? [0.08, 0.14];
  const arm = { long: reach, cloth: m.cloth, trim: m.trim, skin: m.skin };
  return (
    <group ref={root} position={at} rotation-y={turn} scale={scale} onClick={tap}>
      {[1, -1].map((s, i) => (
        <group key={s} ref={(g) => { legs.current[i] = g; }} position={[0.2 * s, hipY, 0]} rotation-x={-(p.legs ?? 0)} rotation-z={p.legs ? s * 0.16 : 0}>
          <mesh material={trousers} position-y={-leg / 2} castShadow><capsuleGeometry args={[0.17, leg - 0.12, 6, 14]} /></mesh>
          <mesh material={shoe} position={[0, -leg, 0.1]} scale={[1, 0.65, 1.5]} castShadow><sphereGeometry args={[0.19, 18, 14]} /></mesh>
        </group>
      ))}
      <group ref={torso} position-y={hipY} rotation-x={p.lean ?? 0}><group position-y={-hipY}>
        <mesh material={m.cloth} position-y={hipY + body / 2 - 0.04} castShadow><cylinderGeometry args={[0.31, 0.46, body + 0.2, 26, 1, true]} /></mesh>
        <mesh material={m.trim} position-y={hipY - 0.14} rotation-x={Math.PI / 2}><torusGeometry args={[0.46, 0.025, 6, 30]} /></mesh>
        <mesh material={m.cloth} position-y={shoulderY - 0.02} scale-y={0.55} castShadow><sphereGeometry args={[0.31, 22, 12]} /></mesh>
        {/* the neck, the slit and its border */}
        <mesh material={m.skin} position-y={shoulderY + 0.1}><cylinderGeometry args={[0.17, 0.19, 0.3, 18]} /></mesh>
        <mesh material={m.trim} position={[0, shoulderY + 0.1, 0.01]} rotation-x={Math.PI / 2 + 0.12}><torusGeometry args={[0.2, 0.035, 8, 24]} /></mesh>
        <mesh material={m.skin} position={[0, shoulderY - 0.06, 0.262]} rotation={[-0.35, 0, Math.PI]} scale={[0.5, 1, 1]}><circleGeometry args={[0.16, 3, Math.PI / 6]} /></mesh>

        <group ref={armR} position={[-0.36, shoulderY - 0.1, 0]} scale-x={-1}><Arm {...arm} elbow={elbowR} wrist={p.armR?.[3]} grip={p.gripR ?? "easy"} /></group>
        <group ref={armL} position={[0.36, shoulderY - 0.1, 0]} rotation={[-lFwd, 0, lOut]}><Arm {...arm} bend={lBend} wrist={lWrist} splay={lSplay} grip={p.gripL ?? "easy"} /></group>

        {holding && <group ref={held} position-y={shoulderY - 0.1}>{holding}</group>}

        <group ref={head} position-y={headY}>
          <Face hero={hero} r={r} mood={mood} grown={age > 0.45} hat={hat} skin={m.skin} hair={m.hair} laughing={laughing} />
        </group>
      </group></group>
    </group>
  );
}

function Arm({ long, cloth, trim, skin, grip, bend = 0, wrist = 0, splay = 0, elbow }: { long: number; cloth: THREE.Material; trim: THREE.Material; skin: THREE.Material; grip: Grip; bend?: number; wrist?: number; splay?: number; elbow?: React.RefObject<THREE.Group> }) {
  const half = long * 0.48;
  return (
    <>
      <mesh material={cloth} position-y={-half / 2} castShadow><capsuleGeometry args={[0.135, half - 0.04, 6, 14]} /></mesh>
      <group ref={elbow} position-y={-half} rotation={[-bend, 0, splay]}>
        <mesh material={cloth} position-y={-half * 0.4} castShadow><cylinderGeometry args={[0.13, 0.17, half * 0.9, 18, 1, true]} /></mesh>
        <mesh material={trim} position-y={-half * 0.84} rotation-x={Math.PI / 2}><torusGeometry args={[0.165, 0.025, 6, 22]} /></mesh>
        <mesh material={skin} position-y={-half * 0.8}><capsuleGeometry args={[0.085, half * 0.4, 4, 12]} /></mesh>
        <group position-y={-half * 0.98} rotation-x={-wrist}><Hand grip={grip} skin={skin} /></group>
      </group>
    </>
  );
}
