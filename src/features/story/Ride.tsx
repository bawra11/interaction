"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { play } from "@/features/sound";
import { emitAct, live } from "./live";
import { Headlights } from "./rides/Headlights";
import { RideBody } from "./rides/RideBody";
import { hopAt, slotAt, type Spot } from "./rides/garage";
import { turntable, useGarage } from "./rides/store";
import { legAt, STAGE, STOP_COUNT } from "./route";
import { heightAt, HIT, HOME, piecesAt, smashAt } from "./smash";

/** A piece: where it belongs, where its middle is, where it lands, and which way up. */
type Part = { object: THREE.Object3D; at: THREE.Vector3; turn: THREE.Quaternion; middle: THREE.Vector3; lands: THREE.Vector3; flat: THREE.Quaternion };
/** What turns as it rolls, and how fast next to the wheels. */
const GEARS: Record<string, number> = { wheel: 1, crank: 0.5 };
const spin = new THREE.Quaternion(), off = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);

/** How much room something takes, measured from inside `space`. */
function room(object: THREE.Object3D, space: THREE.Object3D) {
  const back = space.matrixWorld.clone().invert(), all = new THREE.Box3(), one = new THREE.Box3(), m = new THREE.Matrix4();
  object.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    all.union(one.copy(o.geometry.boundingBox).applyMatrix4(m.multiplyMatrices(back, o.matrixWorld)));
  });
  return all;
}

/** Where a piece ends up: thrown out from the middle, and lying on its flattest side. */
function drop(object: THREE.Object3D, i: number): Part {
  const box = room(object, object.parent!), middle = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
  // Whoever was driving keeps their seat. It's only the seat that's gone.
  if (object.name === "rider") return { object, at: object.position.clone(), turn: object.quaternion.clone(), middle, lands: new THREE.Vector3(middle.x - 0.9, size.y / 2, middle.z + 0.7), flat: new THREE.Quaternion() };
  const a = ((i * 37) % 11) / 11 - 0.5, b = ((i * 53) % 13) / 13 - 0.5, thin = Math.min(size.x, size.y, size.z), far = 1 + 1.6 / (1 + Math.max(size.x, size.y, size.z));
  const over = thin === size.y ? new THREE.Quaternion() : new THREE.Quaternion().setFromAxisAngle(thin === size.z ? new THREE.Vector3(Math.sign(middle.z) || 1, 0, 0) : Z, Math.PI / 2);
  return {
    object, at: object.position.clone(), turn: object.quaternion.clone(), middle,
    lands: new THREE.Vector3(middle.x * far * 0.9 + a * 2.2, thin / 2 + 0.03, middle.z * far + b * 3.2),
    flat: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (a + b) * 1.6).multiply(over),
  };
}

/** How long it takes to jump off the turntable, in seconds. */
const HOP = 0.9;

/** Whatever you are driving, or have just picked at the garage. At the first stop it comes apart. */
export function Ride() {
  const { out, picked, place } = useGarage();
  const hop = useRef<{ from: Spot; t: number } | null>(null);
  useEffect(() => { hop.current = picked ? { from: slotAt(place, turntable.angle), t: 0 } : null; }, [out, picked, place]);
  const root = useRef<THREE.Group>(null!);
  const body = useRef<THREE.Group>(null!);
  const parts = useRef<Part[]>([]);
  const smash = useRef(-9);
  const rolled = useRef({ x: 0, z: 0, gone: 0, angle: 0 });

  // Every ride comes apart at the same joints: whatever it is made of, one piece each.
  useLayoutEffect(() => {
    let pieces = body.current.children;
    while (pieces.length === 1) pieces = pieces[0].children;
    body.current.updateWorldMatrix(true, true);
    parts.current = pieces.map(drop);
  }, [out]);

  useFrame((_, dt) => {
    const { pose } = live;
    const back = live.pull * 4;
    root.current.position.set(pose.x - Math.cos(pose.heading) * back, 0, pose.z + Math.sin(pose.heading) * back);
    root.current.rotation.y = pose.heading;
    if (hop.current && pose.stop === STOP_COUNT - 1) {
      const h = hop.current, leg = legAt(pose.stop), x0 = leg.x + STAGE;
      h.t = Math.min(1, h.t + dt / HOP);
      const now = hopAt(h.from, { x: pose.x - x0, z: pose.z - leg.z }, h.t);
      root.current.position.set(x0 + now.x, now.y, leg.z + now.z);
      root.current.rotation.y = now.heading + pose.heading * h.t;
    }
    body.current.position.y = Math.abs(Math.sin(rolled.current.angle * 0.8)) * 0.03;

    const r = rolled.current;
    // Never more than half the gap between two spokes at once, or the wheels seem to flicker and turn backwards.
    const rolledOn = ((root.current.position.x - r.x) * Math.cos(pose.heading) - (root.current.position.z - r.z) * Math.sin(pose.heading) + live.gone - r.gone) / 0.5;
    r.angle += Math.max(-0.16, Math.min(0.16, rolledOn));
    r.x = root.current.position.x;
    r.z = root.current.position.z;
    r.gone = live.gone;

    const t = smashAt(live.progress * STOP_COUNT), since = t === null ? -9 : t - HIT, apart = piecesAt(since), up = apart * (1 - apart);
    if (smash.current > -9 && smash.current < 0 && since >= 0) play("crash");
    if (smash.current >= 0 && smash.current < HOME && since >= HOME) play("ding");
    smash.current = since;
    body.current.scale.y = heightAt(since);
    parts.current.forEach(({ object, at, turn, middle, lands, flat }, i) => {
      spin.identity().slerp(flat, apart);
      object.position.copy(middle).lerp(lands, apart).add(off.copy(at).sub(middle).applyQuaternion(spin));
      object.position.y += up * (1.6 + (i % 4));
      object.quaternion.copy(spin).multiply(turn);
      if (object.name in GEARS) object.quaternion.multiply(spin.setFromAxisAngle(Z, -r.angle * GEARS[object.name]));
    });
  });

  const click = (e: ThreeEvent<MouseEvent>) => { if (live.pose.stop === 0) { e.stopPropagation(); emitAct(0); } };
  return (
    <group ref={root} onClick={click}>
      {/* A bicycle is mostly gaps: this is what a finger can hit. */}
      <mesh visible={false} position-y={1.5}><boxGeometry args={[4, 3, 1.8]} /></mesh>
      <Headlights />
      <group ref={body}><RideBody key={out} name={out} driver /></group>
    </group>
  );
}
