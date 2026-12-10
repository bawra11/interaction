"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import type { Group } from "three";
import { live } from "./live";
import { legAt, STAGE } from "./route";
import { SCENES } from "./stops/index";

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const spring = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;

/** Stops fold up out of the page like a pop-up book. Only the current one and the next are kept ready. */
export function Stages() {
  const [current, setCurrent] = useState(0);
  useFrame(() => { if (live.pose.stop !== current) setCurrent(live.pose.stop); });
  return SCENES.map((Scene, i) => (i === current || i === current + 1 ? <PopUp key={i} stop={i}><Scene /></PopUp> : null));
}

function PopUp({ stop, children }: { stop: number; children: React.ReactNode }) {
  const ref = useRef<Group>(null!);
  const leg = legAt(stop);

  useFrame(() => {
    const { pose } = live;
    let up = 0;
    if (pose.stop === stop) up = (stop === 0 ? 1 : spring(clamp01(pose.local / 0.14))) * (stop === 10 ? 1 : 1 - clamp01((pose.local - 0.94) / 0.06) ** 2);
    ref.current.visible = up > 0.01;
    ref.current.scale.set(1, Math.max(0.001, up), 1);
  });

  return (
    <group ref={ref} position={[leg.x + Math.cos(leg.heading) * STAGE, 0, leg.z - Math.sin(leg.heading) * STAGE]} rotation-y={leg.heading}>
      {children}
    </group>
  );
}
