"use client";

import { useSyncExternalStore } from "react";
import { START, type RideName } from "./garage";

/** What the visitor drives, and which place of the turntable they are looking at. Gone when they leave, like everything else. */
let state: { driving: RideName; place: number } = { driving: START, place: 0 };
const first = state;
const listeners = new Set<() => void>();

export const garage = () => state;
export function setGarage(next: Partial<typeof state>) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useGarage = () => useSyncExternalStore(subscribe, garage, () => first);
