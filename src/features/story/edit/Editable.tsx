"use client";

import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useRef } from "react";
import { Vector3, type Group } from "three";
import { isEditing } from "@/features/remix";
import { live } from "../live";
import { openSpot, places, SPOTS, type SpotName } from "./spots";

const spot3 = new Vector3();
/** Further than this, in dots, and it was a drag. */
const DRAG = 6;

/** Something in the world that can be clicked on and changed while the site is being edited. `dot` is where its yellow dot goes. */
export function Editable({ spot, part = 0, pick, dot, children }: { spot: SpotName; part?: number; pick?: (e: ThreeEvent<MouseEvent>) => number; dot?: [number, number, number]; children: React.ReactNode }) {
  const anchor = useRef<Group>(null);
  const mine = () => isEditing() && live.pose.stop === SPOTS[spot];

  useFrame(({ camera, gl }) => {
    if (!anchor.current || !mine()) return;
    const box = gl.domElement.getBoundingClientRect(), p = anchor.current.getWorldPosition(spot3).project(camera);
    places.set(spot + part, { x: box.left + ((p.x + 1) / 2) * box.width, y: box.top + ((1 - p.y) / 2) * box.height });
  });

  return (
    <group
      onClick={(e) => { if (!mine() || e.delta > DRAG) return; e.stopPropagation(); openSpot({ spot, part: pick?.(e) ?? part }); }}
      onPointerOver={() => { if (mine()) document.body.style.cursor = "pointer"; }}
      onPointerOut={() => { document.body.style.cursor = ""; }}
    >
      {dot && <group ref={anchor} position={dot} />}
      {children}
    </group>
  );
}
