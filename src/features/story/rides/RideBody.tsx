"use client";

import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { Climber, Tourer } from "./bikes";
import { Bus } from "./bus";
import { Boxy, Roadster, Taxi } from "./cars";
import { Racer, Rickshaw } from "./cycles";
import { Scooter, Sidecar, Superbike } from "./motorbikes";
import { Formula, Tractor } from "./specials";
import { Auto, TukTuk } from "./threes";
import { FireTruck, Monster, Truck } from "./trucks";
import { Ambulance, IceCream } from "./vans";
import type { RideName } from "@/features/remix";

const BODIES: Record<RideName, (p: { driver?: boolean }) => React.ReactNode> = {
  bus: Bus, roadster: Roadster, tourer: Tourer, boxy: Boxy, climber: Climber, auto: Auto, tuktuk: TukTuk, rickshaw: Rickshaw, racer: Racer, scooter: Scooter,
  superbike: Superbike, sidecar: Sidecar, taxi: Taxi, formula: Formula, monster: Monster, tractor: Tractor, truck: Truck, firetruck: FireTruck, ambulance: Ambulance, icecream: IceCream,
};

/** One of the rides, nose towards +x. `driver` puts somebody in it; where the hair wouldn't fit under the roof, they are assumed to be inside. */
export function RideBody({ name, driver }: { name: RideName; driver?: boolean }) {
  const Body = BODIES[name];
  const ref = useRef<THREE.Group>(null!);
  useLayoutEffect(() => ref.current.traverse((o) => { if (o instanceof THREE.Mesh && !(o.material as THREE.Material).transparent) o.castShadow = o.receiveShadow = true; }), [name, driver]);
  return <group ref={ref}><Body driver={driver} /></group>;
}
