import { useFrame, type ThreeElements } from "@react-three/fiber";
import { useRef } from "react";
import type { Mesh } from "three";
import { live } from "../live";

/** Something painted on the floor. Too flat to fold up out of the page, so it grows. */
export function Flat({ stop, ...mesh }: { stop: number } & ThreeElements["mesh"]) {
  const ref = useRef<Mesh>(null!);
  useFrame(() => { if (live.pose.stop === stop) ref.current.scale.setScalar(Math.max(0.001, Math.min(1, live.up))); });
  return <mesh ref={ref} rotation-x={-Math.PI / 2} {...mesh} />;
}
