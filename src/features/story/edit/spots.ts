import { useSyncExternalStore } from "react";

/** What can be changed by clicking on it, and at which stop. */
export const SPOTS = { letters: 0, drawing: 1, posters: 2, camera: 3, turntable: 10, wall: 10 } as const;
export type SpotName = keyof typeof SPOTS;
/** The yellow dots: what each is on, which one of several, and what it offers. */
export const DOTS: [SpotName, number, string][] = [
  ...[0, 1, 2].map((i): [SpotName, number, string] => ["letters", i, `Change the letter on block ${i + 1}`]),
  ["drawing", 0, "Change the drawing"],
  ...[0, 1, 2, 3].map((i): [SpotName, number, string] => ["posters", i, `Change poster ${i + 1}`]),
  ["camera", 0, "Change the camera"],
  ["turntable", 0, "Change the four rides"],
  ["wall", 0, "Change the number plates"],
];
/** Where each dot is on the screen. Written by the 3D world, read by the page. */
export const places = new Map<string, { x: number; y: number }>();

type Open = { spot: SpotName; part: number };
let state: Open | null = null;
const listeners = new Set<() => void>();
export function openSpot(next: Open | null) { state = next; listeners.forEach((l) => l()); }
export const opened = () => state;
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useSpot = () => useSyncExternalStore(subscribe, opened, () => null);
