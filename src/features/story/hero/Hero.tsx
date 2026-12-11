"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { PRESETS, useRemix } from "@/features/remix";
import { Arm, Leg, outfit, Trunk } from "./Body";
import { Face } from "./Face";
import type { Grip } from "./Hand";
import type { MoodName } from "./moods";
import { kurta } from "./prints";
import { bend, pedal } from "./reach";
import { dress } from "./wardrobe";

/** Limb angles in radians: forward, outward, how far the elbow bends, how far the wrist does, and which way the forearm leans. */
type Limb = [forward: number, out: number, elbow?: number, wrist?: number, splay?: number];
/** Somebody else moving the limbs: see smash.ts. */
export type Puppet = { arms: number; stand: number; hop: number; lean: number };
/**
 * Something to ride, as the rider sees it: forward is z, the saddle is just under 0.24 up, and left is x. Arms and legs
 * are as long as it takes. `crank` is whatever turns the pedals; footrests don't.
 */
export type Rig = { grip: THREE.Vector3; axle: THREE.Vector3; tread: number; crank: number; turning?: React.RefObject<THREE.Object3D | null>; arm: number; leg: number };
type HeroPose = { gaze?: number;  armL?: Limb; armR?: Limb; gripL?: Grip; gripR?: Grip; legs?: number; lean?: number; nod?: number; tilt?: number };

const POSES = {
  stand: {},
  sit: { legs: 1.5, armL: [0.35, 0.25, 0.5], armR: [0.35, 0.25, 0.5], nod: 0.1 },
  raise: { armL: [1.5, 0.5, 0.5], armR: [0.2, 0.2], gripL: "palm", nod: -0.1 },
  point: { armR: [1.35, 0.3, 0.2], gripR: "point" },
  shrug: { armL: [0.2, 0.35, 1.5, -0.4, 1.1], armR: [0.2, 0.35, 1.5, -0.4, 1.1], gripL: "palm", gripR: "palm", tilt: 0.16 },
  /** Upright, with time for the view. */
  ride: { gripL: "fist", gripR: "fist", lean: 0.3, nod: -0.1, gaze: -0.4 },
  drive: { legs: 1.5, armL: [1.05, -0.05, 0.2], armR: [1.05, -0.05, 0.2], nod: 0.05 },
  moto: { gripL: "fist", gripR: "fist", lean: 0.28, nod: -0.2 },
  hips: { armL: [-0.25, 0.8, 0.5, 0, -1.5], armR: [-0.25, 0.8, 0.5, 0, -1.5] },
  /** Talk to the hand. */
  stop: { armL: [0.75, 0.3, 1.75, -0.1, 0.75], armR: [0, 0.16], gripL: "palm", tilt: -0.08, nod: -0.06 },
  /** Fingers crossed. */
  hope: { armL: [0.35, 0.3, 2.35, 0, 0.75], armR: [0, 0.16], gripL: "cross", tilt: 0.14 },
  /** In a hurry. */
  pedal: { gripL: "fist", gripR: "fist", lean: 0.62, nod: -0.4 },
  doze: { legs: 1.5, armL: [0.3, 0.2, 0.6], armR: [0.3, 0.2, 0.6], nod: 0.3, tilt: 0.14 },
} satisfies Record<string, HeroPose>;

/** How far the ankle is above what it stands on, and the wrist from what it holds. */
const SOLE = 0.13, WRIST = new THREE.Vector3(0, 0.08, -0.12);
const DOWN = new THREE.Vector3(0, -1, 0), KNEES = new THREE.Vector3(0, 0.25, 1), FRONT = new THREE.Vector3(1, 0, 0);
const to = new THREE.Vector3(), from = new THREE.Vector3(), pole = new THREE.Vector3(), straight = new THREE.Quaternion();
/** Turn a limb and its joint so that its end is where it should be. A mirrored limb bends inside a mirror. */
function reachFor(limb: THREE.Object3D, joint: THREE.Object3D, upper: number, lower: number, mirrored = false) {
  const { middle, end } = bend(from, to, upper, lower, pole);
  limb.quaternion.setFromUnitVectors(DOWN, middle.clone().sub(from).normalize());
  const rest = end.sub(middle).normalize().applyQuaternion(straight.copy(limb.quaternion).invert());
  if (mirrored) rest.x *= -1;
  joint.quaternion.setFromUnitVectors(DOWN, rest);
}

/** The toy who lives the story, as old as they were at `stop`, counted from 1. Visitors choose who it is. Tap it and it waves. */
export function Hero({ at, turn = 0, stop, pose = "stand", mood = "cool", scale = 1, hat, puppet, holding, rig }: { at: [number, number, number]; turn?: number; stop: number; pose?: keyof typeof POSES; mood?: MoodName; scale?: number; hat?: boolean; puppet?: React.RefObject<Puppet>; holding?: React.ReactNode; rig?: Rig }) {
  const { hero } = useRemix();
  const root = useRef<THREE.Group>(null!), head = useRef<THREE.Group>(null!);
  const armL = useRef<THREE.Group>(null!), torso = useRef<THREE.Group>(null!), held = useRef<THREE.Group>(null!), legs = useRef<(THREE.Group | null)[]>([]);
  const armR = useRef<THREE.Group>(null!), elbowR = useRef<THREE.Group>(null!), elbowL = useRef<THREE.Group>(null!), knees = useRef<(THREE.Group | null)[]>([]), feet = useRef<(THREE.Group | null)[]>([]);
  const hop = useRef({ asked: false, at: -9 }), laughing = useRef(false);
  const p: HeroPose = POSES[pose];

  const m = useMemo(() => ({
    skin: new THREE.MeshStandardMaterial({ color: hero.skin, roughness: 0.6 }),
    hair: new THREE.MeshStandardMaterial({ color: hero.hairColour, roughness: 0.42 }),
    cloth: new THREE.MeshStandardMaterial({ map: kurta(hero.shirt), roughness: 0.8 }),
    trim: new THREE.MeshStandardMaterial({ color: hero.shirt, roughness: 0.8, side: THREE.DoubleSide }),
  }), [hero.skin, hero.hairColour, hero.shirt]);
  useEffect(() => () => { m.cloth.map!.dispose(); Object.values(m).forEach((x) => x.dispose()); }, [m]);
  const look = dress(stop, hero, PRESETS[hero.gender]), { age } = look, o = useMemo(() => outfit(look.wears, m), [look.wears, m]);
  // A toddler is mostly head. Legs and body do the growing.
  const leg = rig?.leg ?? 0.5 + 0.75 * age, body = 0.75 + 0.4 * age, r = (0.72 - 0.08 * age) * look.size, reach = rig?.arm ?? 0.62 + 0.32 * age;
  const hipY = rig || (p.legs && p.legs > 1) ? 0.24 : leg + 0.14;
  const shoulderY = hipY + body + 0.06;
  const headY = shoulderY + 0.1 + r * 1.04;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (hop.current.asked) hop.current = { asked: false, at: t };
    const since = t - hop.current.at, jumping = since < 1.6, quiet = mood === "sleep" && !jumping;
    laughing.current = jumping;
    root.current.position.y = at[1] + (since < 0.5 ? Math.sin((since / 0.5) * Math.PI) * 0.7 : 0);
    head.current.rotation.set((jumping ? -0.05 : p.nod ?? 0) + Math.sin(t * (quiet ? 1 : 1.3)) * (quiet ? 0.07 : 0.03), quiet ? 0 : (p.gaze ?? 0) + Math.sin(t * 0.7) * 0.14, p.tilt ?? 0);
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
    if (rig) {
      const angle = -(rig.turning?.current?.rotation.z ?? 0.5);
      // The whole rider rocks with every push, and the elbows take it up.
      torso.current.rotation.set((p.lean ?? 0) + Math.cos(angle * 2) * rig.crank * 0.12, 0, Math.sin(angle) * rig.crank * 0.22);
      for (const [i, s] of [[0, 1], [1, -1]]) {
        // Left is +x here, and so is the left pedal: it is in front when the right one is behind.
        const [z, y] = pedal(-s, angle);
        from.set(0.2 * s, hipY, 0); to.set(rig.tread * s, rig.axle.y + y * rig.crank + SOLE, rig.axle.z + z * rig.crank); pole.copy(KNEES).setX(s * 0.2);
        reachFor(legs.current[i]!, knees.current[i]!, leg / 2, leg / 2);
        feet.current[i]!.quaternion.copy(legs.current[i]!.quaternion).multiply(knees.current[i]!.quaternion).invert().multiply(straight.setFromAxisAngle(FRONT, 0.1 - (z * rig.crank) / 3));
        if (s < 0 && jumping) continue; // waving
        to.copy(rig.grip).add(WRIST).setX(rig.grip.x * s); to.y -= hipY; to.applyQuaternion(straight.copy(torso.current.quaternion).invert()); to.y += hipY;
        from.set(0.36 * s, shoulderY - 0.1, 0); pole.set(s, -0.7, -0.2);
        reachFor(s > 0 ? armL.current : armR.current, s > 0 ? elbowL.current : elbowR.current, reach * 0.48, reach * 0.48 * 0.98, s < 0);
      }
    }
  });
  const tap = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); hop.current.asked = true; };

  const [lFwd, lOut, lBend = 0.12, lWrist = 0, lSplay = 0] = p.armL ?? [0.08, 0.14];
  const arm = { long: reach, o, skin: m.skin };
  return (
    <group ref={root} position={at} rotation-y={turn} scale={scale} onClick={tap}>
      {[1, -1].map((s, i) => (
        <group key={s} ref={(g) => { legs.current[i] = g; }} position={[0.2 * s, hipY, 0]} rotation-x={-(p.legs ?? 0)} rotation-z={p.legs ? s * 0.16 : 0}>
          <Leg long={leg} o={o} skin={m.skin} knee={(g) => { knees.current[i] = g; }} foot={(g) => { feet.current[i] = g; }} />
        </group>
      ))}
      <group ref={torso} position-y={hipY} rotation-x={p.lean ?? 0}><group position-y={-hipY}>
        <Trunk wears={look.wears} neck={look.neck} o={o} m={m} hipY={hipY} shoulderY={shoulderY} />

        <group ref={armR} position={[-0.36, shoulderY - 0.1, 0]} scale-x={-1}><Arm {...arm} elbow={elbowR} wrist={p.armR?.[3]} grip={p.gripR ?? "easy"} /></group>
        <group ref={armL} position={[0.36, shoulderY - 0.1, 0]} rotation={[-lFwd, 0, lOut]}><Arm {...arm} elbow={elbowL} bend={lBend} wrist={lWrist} splay={lSplay} grip={p.gripL ?? "easy"} /></group>

        {holding && <group ref={held} position-y={shoulderY - 0.1}>{holding}</group>}

        <group ref={head} position-y={headY}>
          <Face hero={hero} look={look} r={r} mood={mood} hat={hat} skin={m.skin} hair={m.hair} laughing={laughing} />
        </group>
      </group></group>
    </group>
  );
}
