import { Color } from "three";
import { LOOKS, type LookNumbers } from "./looks";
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
};

/** Buttons in the page talk to the 3D stops through these. */
const bus = new EventTarget();
export const emitAct = (stop: number) => bus.dispatchEvent(new CustomEvent(`act${stop}`));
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
