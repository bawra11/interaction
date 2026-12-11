"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";
import { LEVEL, remix } from "@/features/remix";
import { chase } from "./chase";
import { live, rewindIfNeeded } from "./live";
import { LOOKS, NUMBER_KEYS } from "./looks";
import { CRASH_STOP, RUN_UP } from "./crash";
import { upAt } from "./popup";
import { aimAt, legAt, poseAt, STOP_COUNT, type Pose } from "./route";
import { FROM, held, holdAt } from "./smash";
import { leadAt } from "./stretch";

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);
const spot = new THREE.Vector3(), leadTo = new THREE.Vector2();
/** Lean a little to one side of each stop, then to the other side of the next. */
const lean = (at: number) => Math.PI / 4 + Math.sin(at * Math.PI) * 0.3;
/** Scrolling back, in parts of the whole story: more than a dot or two. */
const BACK = 3e-4;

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
  const view = useRef({ ...LEVEL });
  const pace = useRef({ frames: 0, seconds: 0 }), back = useRef(false), speed = useRef(0), last = useRef({ stop: 0, lead: new THREE.Vector2() }), slip = useRef(new THREE.Vector2());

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
    if (live.driven !== null) { live.progress = Math.min(1, live.driven); speed.current = 0; }
    else { const now = chase({ at: live.progress, speed: speed.current }, live.target, Math.min(dt, 0.1)); live.progress = now.at; speed.current = now.speed; }
    // Extra road that was cut short is ridden to its end, or back to its beginning.
    const way = live.target - live.progress;
    if (live.driven !== null || Math.abs(way) > BACK) back.current = live.driven === null && way < 0;
    if (live.driven === null && live.stretch) live.stretch = clamp01(live.stretch + dt * (back.current ? -0.9 : 0.3));
    const at = live.progress * STOP_COUNT, pose = poseAt(held(at) / STOP_COUNT, live.ram);
    if (live.driven === null && pose.stop !== live.pose.stop) live.stretch = 0;
    live.gone = live.stretch * live.road;
    live.pose = pose;
    aimAtPage(pose, dt);
    rewindIfNeeded();
    const { stop, local } = pose;

    const a = LOOKS[stop], b = LOOKS[Math.min(stop + 1, LOOKS.length - 1)];
    const t = smooth(clamp01((local - 0.88) / 0.12)), up = upAt(stop, local);
    // Left behind on a longer street, a scene folds away before it slides under the words.
    live.up = up * (1 - smooth(clamp01((live.gone - 9) / 7)));
    for (const k of NUMBER_KEYS) live.look[k] = live.fx[k] ?? a[k] + (b[k] - a[k]) * t;
    // What is drawn on the floor runs along the street, so no turning on it.
    live.look.ruled = a.ruled * clamp01(up); live.look.grid = a.grid * clamp01(up);
    // And flat colours flash when they change, so they wait too.
    live.look.poster = a.poster; live.look.print = a.print * clamp01(up);
    const { scenes, views } = remix();
    live.paper.set(scenes[stop] ?? a.paper).lerp(paperA.set(scenes[stop + 1] ?? b.paper), t);
    live.fx = {}; // stops refill this every frame they are on stage
    live.ink.set(a.ink).lerp(inkA.set(b.ink), t);
    scene.background = live.paper;

    const portrait = size.width < 800;
    const look = aimAt(live.progress, portrait ? 1.5 : 0);
    aim.current.set(look.x, look.y, look.z);
    let azimuth = lean(at);
    const far = live.look.dist * (portrait ? 1.7 : 1);
    // On the extra road the ride gets ahead, and the camera comes after it.
    const lead = live.road ? leadAt(live.stretch, Math.min(portrait ? 2 : 8, live.road * 0.22), live.road) : 0, { heading } = legAt(stop);
    // Somebody who scrolls off half way along it goes on to the next street: what the camera has left to catch up on there goes gently.
    if (stop !== last.current.stop) slip.current.add(last.current.lead).addScaledVector(leadTo.set(-Math.cos(heading), Math.sin(heading)), -lead);
    last.current.stop = stop; last.current.lead.set(-Math.cos(heading), Math.sin(heading)).multiplyScalar(lead);
    slip.current.multiplyScalar(Math.exp(-Math.min(dt, 0.1) * 5));
    aim.current.x += last.current.lead.x + slip.current.x; aim.current.z += last.current.lead.y + slip.current.y;
    // While the ride is smashed, the camera goes wherever the ride goes: same distance, same side.
    const hold = holdAt(at);
    if (hold) {
      const view = aimAt(FROM / STOP_COUNT, portrait ? 1.5 : 0), from = poseAt(FROM / STOP_COUNT);
      aim.current.lerp(spot.set(view.x + pose.x - from.x, view.y, view.z + pose.z - from.z), hold);
      azimuth += (lean(FROM) - azimuth) * hold;
    }
    // Wherever the visitor has turned it, while it has that to look at.
    const mine = views[stop] ?? LEVEL, there = smooth(clamp01((local - 0.12) / 0.16)) * (stop === LOOKS.length - 1 ? 1 : 1 - smooth(clamp01((local - 0.76) / 0.12))) * (1 - smooth(clamp01(live.stretch * 4))), soft = 1 - Math.exp(-Math.min(dt, 0.1) * 10), v = view.current;
    v.turn += (mine.turn * there - v.turn) * soft; v.tilt += (mine.tilt * there - v.tilt) * soft; v.zoom += (1 + (mine.zoom - 1) * there - v.zoom) * soft;
    azimuth += v.turn;
    const distance = far / v.zoom, lift = live.look.lift + v.tilt;
    cam.position.set(
      aim.current.x + Math.cos(azimuth) * distance,
      aim.current.y + lift * distance,
      aim.current.z + Math.sin(azimuth) * distance,
    );
    cam.lookAt(aim.current);
    live.eye = distance * Math.hypot(1, lift);
    cam.fov = live.look.fov;
    // Make room for the words: on the left of a laptop, at the top of a phone.
    const w = size.width, h = size.height;
    if (portrait) cam.setViewOffset(w, h, 0, -h * 0.15, w, h);
    else cam.setViewOffset(w, h, -w * (0.07 - 0.05 * clamp01((w - 1440) / 480) + 0.08 * (1 - smooth(clamp01(at / 0.35)))), 0, w, h); // words only get so big, apart from the first ones
  });

  return null;
}
