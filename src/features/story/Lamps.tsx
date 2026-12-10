"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group, PointLight } from "three";
import { live, useStage } from "./live";
import { STOP_COUNT } from "./route";

/** The most lamps any one stop uses. */
const COUNT = 3;
const lights: PointLight[] = [];
let lit = 0;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/**
 * The lamps every stop shares. Adding or removing a light makes the graphics card rebuild every material,
 * which freezes the picture, so these are always there and the stops only move and dim them.
 */
export function Lamps() {
  useFrame(() => {
    lit = 0;
    for (const l of lights) l.intensity = 0;
  });
  return Array.from({ length: COUNT }, (_, i) => <pointLight key={i} ref={(l) => { if (l) lights[i] = l; }} intensity={0} />);
}

/** A stop's own lamp: borrows a shared one while that stop is on stage. */
export function Lamp({ stop, at, colour, power, reach }: { stop: number; at: [number, number, number]; colour: string; power: number; reach: number }) {
  const ref = useRef<Group>(null!);
  useStage(stop, (local) => {
    const l = lights[lit++];
    if (!l) return;
    ref.current.getWorldPosition(l.position);
    l.color.set(colour);
    l.distance = reach;
    l.intensity = power * clamp01(local / 0.12) * (stop === STOP_COUNT - 1 ? 1 : 1 - clamp01((live.pose.local - 0.9) / 0.1));
  });
  return <group ref={ref} position={at} />;
}
