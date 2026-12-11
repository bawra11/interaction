"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { remix } from "@/features/remix";
import { live, rewindIfNeeded } from "./live";
import { LOOKS, NUMBER_KEYS } from "./looks";
import { aimAt, poseAt, STOP_COUNT } from "./route";

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);
const paperA = new THREE.Color(), inkA = new THREE.Color();

/** Moves the camera, blends the looks and keeps `live` up to date. */
export function Director() {
  const { camera, scene, size, viewport, setDpr } = useThree();
  const aim = useRef(new THREE.Vector3());
  const pace = useRef({ frames: 0, seconds: 0 });

  useFrame((_, dt) => {
    const cam = camera as THREE.PerspectiveCamera;
    live.dpr = viewport.dpr;
    // Slow phone? Draw fewer pixels rather than fewer frames.
    const p = pace.current;
    p.frames += 1; p.seconds += Math.min(dt, 0.2);
    if (p.frames === 60) {
      if (p.seconds > 60 / 40 && viewport.dpr > 0.8) setDpr(Math.max(0.75, viewport.dpr * 0.8));
      p.frames = 0; p.seconds = 0;
    }
    if (live.driven !== null) live.progress = Math.min(1, live.driven);
    else live.progress += (live.target - live.progress) * (1 - Math.exp(-Math.min(dt, 0.1) * 9));
    const pose = (live.pose = poseAt(live.progress));
    rewindIfNeeded();
    const { stop, local } = pose;

    const a = LOOKS[stop], b = LOOKS[Math.min(stop + 1, LOOKS.length - 1)];
    const t = smooth(clamp01((local - 0.9) / 0.1));
    for (const k of NUMBER_KEYS) live.look[k] = live.fx[k] ?? a[k] + (b[k] - a[k]) * t;
    const { scenes } = remix();
    live.paper.set(scenes[stop] ?? a.paper).lerp(paperA.set(scenes[stop + 1] ?? b.paper), t);
    live.fx = {}; // stops refill this every frame they are on stage
    live.ink.set(a.ink).lerp(inkA.set(b.ink), t);
    scene.background = live.paper;

    const portrait = size.width < 800;
    const look = aimAt(live.progress, portrait ? 1.5 : 0);
    aim.current.set(look.x, look.y, look.z);
    // Lean a little to one side of each stop, then to the other side of the next.
    const azimuth = Math.PI / 4 + Math.sin(live.progress * STOP_COUNT * Math.PI) * 0.3;
    const distance = live.look.dist * (portrait ? 1.7 : 1);
    cam.position.set(
      aim.current.x + Math.cos(azimuth) * distance,
      aim.current.y + live.look.lift * distance,
      aim.current.z + Math.sin(azimuth) * distance,
    );
    cam.lookAt(aim.current);
    live.eye = distance * Math.hypot(1, live.look.lift);
    cam.fov = live.look.fov;
    // Make room for the words: on the left of a laptop, at the top of a phone.
    const w = size.width, h = size.height;
    if (portrait) cam.setViewOffset(w, h, 0, -h * 0.15, w, h);
    else cam.setViewOffset(w, h, -w * 0.17, 0, w, h);
  });

  return null;
}
