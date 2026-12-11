import { play } from "@/features/sound";
import { useFrame } from "@react-three/fiber";
import { Color } from "three";
import { LOOKS, type LookNumbers } from "./looks";
import { makeRewinder } from "./rewind";
import { catSays } from "./cat/says";
import { poseAt, STOP_COUNT, type Pose } from "./route";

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
  /** After a button the street goes on for longer. How much of that is behind the ride, 0 to 1; how long it is; and how much is behind the ride, both in metres. */
  stretch: 0,
  road: 0,
  gone: 0,
  /** How far this stop's scene is up, 0 to 1 and a little bounce. */
  up: 1,
  /** The loading page: whether the button wants to go through it, whether the ride is doing so, and how straight it is aimed, 0 to 1. */
  charge: false,
  ramming: false,
  ram: 0,
  /** Somebody wants the next frame. */
  snap: null as ((world: HTMLCanvasElement) => void) | null,
  /** In black and white, this colour stays too: the camera's, if the visitor has picked one. */
  keep: new Color(0, 0, 0),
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
  const stop = rewinder.step(live.pose.stop, live.pose.local, live.driven !== null);
  if (stop === null) return;
  bus.dispatchEvent(new CustomEvent(`rewind${stop}`));
  say(stop, "");
}

/** The whole story as you first found it. */
export function resetStory() {
  for (let stop = 0; stop < STOP_COUNT; stop++) { bus.dispatchEvent(new CustomEvent(`rewind${stop}`)); say(stop, ""); }
  found.clear();
  Object.assign(live, { driven: null, progress: 0, target: 0, pull: 0, stretch: 0, charge: false });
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
