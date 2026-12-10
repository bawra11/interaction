"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { swerveAt } from "./crash";
import { live, onAct, onRewind } from "./live";
import { RideBody } from "./rides/RideBody";
import { useGarage } from "./rides/store";
import { BUMP } from "./route";

type Part = { object: THREE.Object3D; at: THREE.Vector3; turn: THREE.Euler; away: THREE.Vector3 };

/** Whatever you are driving. Click it at the first stop and it comes apart. */
export function Ride() {
  const { driving } = useGarage();
  const root = useRef<THREE.Group>(null!);
  const body = useRef<THREE.Group>(null!);
  const parts = useRef<Part[]>([]);
  const burst = useRef({ now: 0, speed: 0, want: 0, until: 0 });
  const rolled = useRef({ x: 0, z: 0, angle: 0 });

  // Every ride comes apart at the same joints: whatever it is made of, one piece each.
  useLayoutEffect(() => {
    const top = body.current.children, pieces = top.length === 1 ? top[0].children : top;
    parts.current = pieces.map((object, i) => {
      const at = object.position.clone(), middle = new THREE.Vector3();
      if (at.lengthSq() < 0.01) new THREE.Box3().setFromObject(object).getCenter(middle), body.current.worldToLocal(middle);
      const p = at.lengthSq() < 0.01 ? middle : at, a = ((i * 37) % 11) / 11 - 0.5, b = ((i * 53) % 13) / 13 - 0.5;
      return { object, at, turn: object.rotation.clone(), away: new THREE.Vector3(p.x * 0.6 + a * 2.6, Math.max(0.1, (p.y - 0.4) * 1.4 + b * 1.2), p.z * 1.2 + b * 3) };
    });
  }, [driving]);

  const breakIt = () => { burst.current.want = 1; burst.current.until = performance.now() + 2200; };
  useEffect(() => onAct(0, breakIt), []);
  useEffect(() => onRewind(0, () => { burst.current.want = 0; }), []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const { pose } = live;
    const back = live.pull * 4;
    root.current.position.set(pose.x - Math.cos(pose.heading) * back, 0, pose.z + Math.sin(pose.heading) * back);
    const { turn, out } = swerveAt(pose.stop, pose.local);
    root.current.position.x -= Math.sin(pose.heading) * out;
    root.current.position.z -= Math.cos(pose.heading) * out;
    root.current.rotation.y = pose.heading + turn * (Math.PI / 2);

    // Squash against the wall, then hop back.
    const hit = Math.max(0, 1 - Math.abs(pose.local - BUMP - 0.012) / 0.022);
    body.current.scale.set(1 - hit * 0.2, 1 + hit * 0.16, 1 + hit * 0.1);
    body.current.position.y = hit * 0.35 + Math.abs(Math.sin(rolled.current.angle * 0.8)) * 0.03;

    const r = rolled.current;
    r.angle += Math.hypot(root.current.position.x - r.x, root.current.position.z - r.z) / 0.5;
    r.x = root.current.position.x;
    r.z = root.current.position.z;

    const b = burst.current;
    if (b.want && (performance.now() > b.until || pose.stop > 0)) b.want = 0;
    b.speed += ((b.want - b.now) * 70 - b.speed * 9) * dt;
    b.now += b.speed * dt;
    parts.current.forEach(({ object, at, turn, away }, i) => {
      object.position.copy(at).addScaledVector(away, b.now);
      object.rotation.set(turn.x + b.now * (i % 3) * 0.8, turn.y + b.now * ((i % 5) - 2) * 0.6, turn.z + b.now * (i % 2));
      if (object.name === "wheel") object.rotation.z -= r.angle;
      if (object.name === "finger") object.rotation.y += pose.wheelSpin;
    });
  });

  const click = (e: ThreeEvent<MouseEvent>) => { if (live.pose.stop === 0) { e.stopPropagation(); breakIt(); } };
  return (
    <group ref={root}>
      <group ref={body} onClick={click}><RideBody key={driving} name={driving} driver /></group>
    </group>
  );
}
