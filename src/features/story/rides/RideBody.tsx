"use client";

import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { Climber, Tourer } from "./bikes";
import { Bus } from "./bus";
import { Boxy, Roadster } from "./cars";
import type { RideName } from "@/features/remix";

const BODIES = { bus: Bus, roadster: Roadster, tourer: Tourer, boxy: Boxy, climber: Climber };

/** One of the five rides, nose towards +x. `driver` puts somebody in it. */
export function RideBody({ name, driver }: { name: RideName; driver?: boolean }) {
  const Body = BODIES[name] as (p: { driver?: boolean }) => React.ReactNode;
  const ref = useRef<THREE.Group>(null!);
  useLayoutEffect(() => ref.current.traverse((o) => { if (o instanceof THREE.Mesh && !(o.material as THREE.Material).transparent) o.castShadow = o.receiveShadow = true; }), [name]);
  return <group ref={ref}><Body driver={driver} /></group>;
}
