"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { remix } from "@/features/remix";
import { live, rewindIfNeeded } from "./live";
import { LOOKS, NUMBER_KEYS } from "./looks";
import { CRASH_STOP, RUN_UP } from "./crash";
import { lapped } from "./lap";
import { aimAt, poseAt, STOP_COUNT, type Pose } from "./route";
import { FROM, held, holdAt } from "./smash";

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);
const spot = new THREE.Vector3();
/** Lean a little to one side of each stop, then to the other side of the next. */
const lean = (at: number) => Math.PI / 4 + Math.sin(at * Math.PI) * 0.3;
/** How far on each stop's loop goes before it turns off, so that it goes round what stands there and stays in the picture. */
const ON = [4, 4, 5, 2.5, 3.2, 3, 4, 1.5, 4, 3];

/** Straight at the loading page, once the button has been pressed and there is room for a run at it. Round it otherwise. */
function aimAtPage({ stop, local }: Pose, dt: number) {
  if (stop !== CRASH_STOP) { live.charge = live.ramming = false; live.ram = 0; return; }
  if (live.charge && local < RUN_UP + 0.03) { live.charge = false; live.ramming = true; }
  else if (live.driven === null && local < 0.12) live.ramming = false;
  live.ram = clamp01(live.ram + (live.ramming ? dt : -dt) * 2.5);
}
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
    // A loop that was cut short finishes by itself, the shorter way.
    if (live.driven === null && live.lap) {
      live.lap += Math.sign(live.lap - 0.35) * dt * 0.9;
      if (live.lap <= 0 || live.lap >= 1) live.lap = 0;
    }
    const at = live.progress * STOP_COUNT, pose = poseAt(held(at) / STOP_COUNT, live.ram);
    live.pose = live.lap ? lapped(pose, live.lap, ON[pose.stop]) : pose;
    aimAtPage(pose, dt);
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
    let azimuth = lean(at);
    const distance = live.look.dist * (portrait ? 1.7 : 1);
    // A phone is too narrow for the whole loop, so there the camera looks after the ride.
    if (portrait) { aim.current.x += (live.pose.x - pose.x) * 0.5; aim.current.z += (live.pose.z - pose.z) * 0.5; }
    // While the ride is smashed, the camera goes wherever the ride goes: same distance, same side.
    const hold = holdAt(at);
    if (hold) {
      const view = aimAt(FROM / STOP_COUNT, portrait ? 1.5 : 0), from = poseAt(FROM / STOP_COUNT);
      aim.current.lerp(spot.set(view.x + pose.x - from.x, view.y, view.z + pose.z - from.z), hold);
      azimuth += (lean(FROM) - azimuth) * hold;
    }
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
