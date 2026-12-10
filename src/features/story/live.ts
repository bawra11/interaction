import { play } from "@/features/sound";
import { useFrame } from "@react-three/fiber";
import { Color } from "three";
import { LOOKS, type LookNumbers } from "./looks";
import { makeRewinder } from "./rewind";
import { poseAt, type Pose } from "./route";

/** What the 3D world is doing right now. Written once a frame by Director, read by everything else. */
export const live = {
  target: 0,
  progress: 0,
  pose: poseAt(0) as Pose,
  look: { ...LOOKS[0] } as LookNumbers,
  paper: new Color(LOOKS[0].paper),
  ink: new Color(LOOKS[0].ink),
  /** Stops push numbers in here to override the look while they are on stage. */
  fx: {} as Partial<LookNumbers>,
  /** How far the bus is pulled back at the start, 0 to 1. */
  pull: 0,
  dpr: 1,
  /** The bus swerving off the road to hit something: how far it has turned, and how far it has gone. */
  swerve: { turn: 0, out: 0 },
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

/** The cat hunt. */
const found = new Set<number>();
export function findCat(stop: number) {
  const fresh = !found.has(stop);
  found.add(stop);
  play("meow");
  const n = found.size;
  say(stop, !fresh ? "Quality Assurance has already seen you." : n === 11 ? "Eleven out of eleven. Quality Assurance approves of you. So do I. We won't say it twice." : n === 1 ? "You found Quality Assurance. She's at every stop. 1 of 11." : `Quality Assurance, ${n} of 11.`);
}
