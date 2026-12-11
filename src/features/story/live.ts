import { play } from "@/features/sound";
import { useFrame } from "@react-three/fiber";
import { Color } from "three";
import { LOOKS, type LookNumbers } from "./looks";
import { makeRewinder } from "./rewind";
import { catSays } from "./cat/says";
import { poseAt, STOP_COUNT, type Pose } from "./route";
import { HOME, OVER, type Plan } from "./smash";

/** What the 3D world is doing right now. Written once a frame by Director, read by everything else. */
export const live = {
  target: 0,
  progress: 0,
  /** Set while a button drives the story: exactly where it is, with nothing to catch up on. */
  driven: null as number | null,
  pose: poseAt(0) as Pose,
  look: { ...LOOKS[0] } as LookNumbers,
  paper: new Color(LOOKS[0].paper),
  ink: new Color(LOOKS[0].ink),
  /** Stops push numbers in here to override the look while they are on stage. */
  fx: {} as Partial<LookNumbers>,
  /** How far the bus is pulled back at the start, 0 to 1. */
  pull: 0,
  dpr: 1,
  /** The bus being smashed at the first stop, when that began, and what is said about it. */
  smash: null as (Plan & { began: number; says: string }) | null,
  /** What the visitor has painted with light at the night shoot, if anything. */
  light: null as HTMLCanvasElement | null,
  /** How far the camera stands from what it looks at. */
  eye: 28,
  /** Where the face in front of the camera is on the screen, 0 to 1 each way. */
  face: { x: 0.8, y: 0.3 },
};

/** Runs every frame, only while this stop is on stage. */
export function useStage(stop: number, fn: (local: number, dt: number, time: number) => void) {
  useFrame(({ clock }, dt) => { if (live.pose.stop === stop) fn(live.pose.local, Math.min(dt, 0.05), clock.elapsedTime); });
}

/** Buttons in the page talk to the 3D stops through these. */
const bus = new EventTarget();
export function emitAct(stop: number) {
  touched(stop);
  bus.dispatchEvent(new CustomEvent(`act${stop}`));
}
export function onAct(stop: number, fn: () => void) {
  bus.addEventListener(`act${stop}`, fn);
  return () => bus.removeEventListener(`act${stop}`, fn);
}
export const say = (stop: number, text: string) => bus.dispatchEvent(new CustomEvent("say", { detail: { stop, text } }));
export function onSay(fn: (stop: number, text: string) => void) {
  const listener = (e: Event) => { const d = (e as CustomEvent<{ stop: number; text: string }>).detail; fn(d.stop, d.text); };
  bus.addEventListener("say", listener);
  return () => bus.removeEventListener("say", listener);
}

/** Scroll back, or leave, and a stop goes back to how you found it. */
const rewinder = makeRewinder();
export const touched = (stop: number) => rewinder.touched(stop, live.pose.local);
export function onRewind(stop: number, fn: () => void) {
  bus.addEventListener(`rewind${stop}`, fn);
  return () => bus.removeEventListener(`rewind${stop}`, fn);
}
/** Called once a frame by Director. */
export function rewindIfNeeded() {
  const stop = rewinder.step(live.pose.stop, live.pose.local);
  if (stop === null) return;
  bus.dispatchEvent(new CustomEvent(`rewind${stop}`));
  say(stop, "");
}

/** The whole story as you first found it. */
export function resetStory() {
  for (let stop = 0; stop < STOP_COUNT; stop++) { bus.dispatchEvent(new CustomEvent(`rewind${stop}`)); say(stop, ""); }
  found.clear();
  Object.assign(live, { driven: null, progress: 0, target: 0, pull: 0, smash: null });
}

/** Seconds since the button that has the bus smashed, or nothing if it isn't being. */
export function smashTime() {
  if (!live.smash) return null;
  const t = (performance.now() - live.smash.began) / 1000;
  if (t > live.smash.hit + OVER) live.smash = null;
  return t;
}
/** Somebody left in the middle of it: put the bus back together now. */
export function cutSmash() {
  const t = smashTime();
  if (!live.smash || t === null) return;
  if (t < live.smash.hit) live.smash = null;
  else live.smash.began -= Math.max(0, live.smash.hit + HOME - t) * 1000;
}

/** The cat hunt: Posto and Sorse, at every stop. */
const found = new Set<string>();
export const hasFound = (stop: number, cat: Cat) => found.has(cat + stop);
export type Cat = "posto" | "sorse";
export function findCat(stop: number, cat: Cat) {
  const fresh = !hasFound(stop, cat);
  found.add(cat + stop);
  play(cat === "posto" ? "meow" : "hiss");
  bus.dispatchEvent(new CustomEvent("found", { detail: { stop, cat } }));
  say(stop, catSays(cat, fresh, found.size, STOP_COUNT * 2));
}
/** A cat has been found, or just bothered again. */
export function onFind(fn: (stop: number, cat: Cat) => void) {
  const listener = (e: Event) => { const d = (e as CustomEvent<{ stop: number; cat: Cat }>).detail; fn(d.stop, d.cat); };
  bus.addEventListener("found", listener);
  return () => bus.removeEventListener("found", listener);
}
