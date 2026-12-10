"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { useRemix } from "@/features/remix";
import { live, onAct, onRewind } from "./live";
import { boardTexture, paint } from "./materials";
import { BUMP } from "./route";

type Part = { geo: THREE.BufferGeometry; mat: THREE.Material | THREE.Material[]; at: [number, number, number]; turn?: [number, number, number]; burst: [number, number, number] };

const box = (x: number, y: number, z: number, r = 0.08) => new RoundedBoxGeometry(x, y, z, 3, r);
const tube = (r: number, w: number) => new THREE.CylinderGeometry(r, r, w, 28).rotateX(Math.PI / 2);

function makeParts(red: THREE.Material, yellow: THREE.Material, board: THREE.Material): Part[] {
  const glass = paint("#274472", 0.25), white = paint("#f4f4f4"), black = paint("#1c1c24"), lamp = paint("#fff3b0");
  const parts: Part[] = [
    { geo: box(4.6, 0.62, 2, 0.16), mat: red, at: [0, 0.78, 0], burst: [0, 0.15, 0] },
    { geo: box(4.64, 0.2, 2.04, 0.06), mat: yellow, at: [0, 1.16, 0], burst: [-0.4, 1.1, 1.6] },
    { geo: box(4.5, 0.82, 1.92, 0.16), mat: red, at: [0, 1.62, 0], burst: [0.3, 2.4, -0.6] },
    { geo: box(4.6, 0.26, 2, 0.12), mat: white, at: [0, 2.12, 0], burst: [-0.6, 4.2, 0.2] },
    { geo: box(1.3, 0.22, 1.1, 0.1), mat: yellow, at: [-0.7, 2.34, 0], burst: [-2.4, 4.6, -1.2] },
    // windscreen, back window, destination board
    { geo: box(0.1, 0.72, 1.62, 0.04), mat: glass, at: [2.24, 1.58, 0], burst: [2.6, 1.9, 0.4] },
    { geo: box(0.1, 0.5, 1.4, 0.04), mat: glass, at: [-2.24, 1.66, 0], burst: [-2.4, 1.6, 0.6] },
    { geo: new THREE.BoxGeometry(0.16, 0.56, 1.5), mat: [board, black, black, black, black, black], at: [2.2, 2.46, 0], burst: [2.2, 3.2, -0.8] },
    { geo: new THREE.BoxGeometry(0.16, 0.56, 1.5), mat: [black, board, black, black, black, black], at: [-2.2, 2.46, 0], burst: [-2.6, 2.9, 0.8] },
    // lamps and bumper
    { geo: tube(0.17, 0.1).rotateY(Math.PI / 2), mat: lamp, at: [2.32, 0.84, 0.66], burst: [1.9, 0.9, 1.6] },
    { geo: tube(0.17, 0.1).rotateY(Math.PI / 2), mat: lamp, at: [2.32, 0.84, -0.66], burst: [1.7, 1.4, -1.8] },
    { geo: box(0.2, 0.24, 2.1, 0.08), mat: black, at: [2.3, 0.5, 0], burst: [2.1, 0.2, 0] },
    { geo: box(0.2, 0.24, 2.1, 0.08), mat: black, at: [-2.3, 0.5, 0], burst: [-2, 0.2, 0] },
  ];
  for (const side of [1, -1]) {
    for (let i = 0; i < 4; i++)
      parts.push({ geo: box(0.8, 0.52, 0.08, 0.06), mat: glass, at: [-1.6 + i * 0.96, 1.64, side * 0.95], burst: [-2.2 + i * 1.5, 1.2 + (i % 2) * 1.3, side * (1.9 + i * 0.25)] });
    for (const x of [1.45, -1.4])
      for (const [r, w, mat] of [[0.47, 0.34, black], [0.25, 0.38, white]] as const)
        parts.push({ geo: tube(r, w), mat, at: [x, 0.47, side * 0.92], burst: [x * 1.4, r === 0.25 ? 1.5 : 0.1, side * (2.3 + (r === 0.25 ? 0.7 : 0))] });
  }
  return parts;
}

/** The red toy bus. Click it at the first stop and it comes apart. */
export function Bus() {
  const root = useRef<THREE.Group>(null!);
  const body = useRef<THREE.Group>(null!);
  const finger = useRef<THREE.Group>(null!);
  const meshes = useRef<THREE.Mesh[]>([]);
  const burst = useRef({ now: 0, speed: 0, want: 0, until: 0 });
  const rolled = useRef({ x: 0, z: 0, angle: 0 });
  const { bus } = useRemix();
  const coat = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.6 }), []);
  const stripe = useMemo(() => new THREE.MeshStandardMaterial({ roughness: 0.6 }), []);
  const board = useMemo(() => new THREE.MeshBasicMaterial(), []);
  const parts = useMemo(() => makeParts(coat, stripe, board), [coat, stripe, board]);

  useEffect(() => { coat.color.set(bus.body); stripe.color.set(bus.stripe); }, [bus, coat, stripe]);
  useEffect(() => {
    board.map = boardTexture(bus.number, "#14151d", "#f9c80e");
    board.needsUpdate = true;
    return () => board.map?.dispose();
  }, [bus.number, board]);

  const breakIt = () => { burst.current.want = 1; burst.current.until = performance.now() + 2600; };
  useEffect(() => onAct(0, breakIt), []);
  useEffect(() => onRewind(0, () => { burst.current.want = 0; }), []);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const { pose } = live;
    const back = live.pull * 4;
    root.current.position.set(pose.x - Math.cos(pose.heading) * back, 0, pose.z + Math.sin(pose.heading) * back);
    const { turn, out } = live.swerve;
    root.current.position.x -= Math.sin(pose.heading) * out;
    root.current.position.z -= Math.cos(pose.heading) * out;
    root.current.rotation.y = pose.heading + turn * (Math.PI / 2);

    // Squash against the wall, then hop back.
    const hit = Math.max(0, 1 - Math.abs(pose.local - BUMP - 0.012) / 0.022);
    body.current.scale.set(1 - hit * 0.2, 1 + hit * 0.16, 1 + hit * 0.1);
    body.current.position.y = hit * 0.35 + Math.abs(Math.sin(rolled.current.angle * 0.8)) * 0.03;
    finger.current.rotation.y = pose.wheelSpin;

    const r = rolled.current;
    r.angle += Math.hypot(root.current.position.x - r.x, root.current.position.z - r.z) / 0.47;
    r.x = root.current.position.x;
    r.z = root.current.position.z;

    const b = burst.current;
    if (b.want && (performance.now() > b.until || pose.stop > 0)) b.want = 0;
    b.speed += ((b.want - b.now) * 70 - b.speed * 9) * dt;
    b.now += b.speed * dt;
    parts.forEach((p, i) => {
      const m = meshes.current[i];
      m.position.set(p.at[0] + p.burst[0] * b.now, p.at[1] + p.burst[1] * b.now, p.at[2] + p.burst[2] * b.now);
      m.rotation.set((p.turn?.[0] ?? 0) + b.now * (i % 3) * 0.8, b.now * ((i % 5) - 2) * 0.6, (p.turn?.[2] ?? 0) + b.now * (i % 2) - (p.geo.type === "CylinderGeometry" && p.at[1] < 0.5 ? r.angle : 0));
    });
  });

  const click = (e: ThreeEvent<MouseEvent>) => { if (live.pose.stop === 0) { e.stopPropagation(); breakIt(); } };

  return (
    <group ref={root}>
      <group ref={body} onClick={click}>
        {parts.map((p, i) => (
          <mesh key={i} ref={(m) => { if (m) meshes.current[i] = m; }} geometry={p.geo} material={p.mat} castShadow receiveShadow />
        ))}
        {/* The trick wheel under the nose: it turns the bus away from every wall. */}
        <group ref={finger} position={[1.95, 0.26, 0]}>
          <mesh castShadow material={stripe}><torusGeometry args={[0.2, 0.08, 10, 20]} /></mesh>
        </group>
      </group>
    </group>
  );
}
