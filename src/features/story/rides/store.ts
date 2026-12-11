"use client";

import { useMemo, useSyncExternalStore } from "react";
import { change, DEFAULTS, remix, useRemix, type RideName } from "@/features/remix";
import { coat } from "./kit";

/** What the visitor drives is one of the things they may change about the site; which place of the turntable they are looking at is nobody else's business. */
let place = 0;
const listeners = new Set<() => void>();

export const garage = () => ({ driving: remix().ride, place });
export function setGarage(next: { driving?: RideName; place?: number }) {
  if (next.place !== undefined) { place = next.place; listeners.forEach((l) => l()); }
  if (next.driving) change((now) => ({ ...now, ride: next.driving! }));
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export function useGarage() {
  const driving = useRemix().ride;
  return { driving, place: useSyncExternalStore(subscribe, () => place, () => 0) };
}

/** The paint of a ride: its own, unless the visitor has picked another. */
export function usePaint(own: string, roughness?: number) {
  const { body } = useRemix().bus, colour = body === DEFAULTS.bus.body ? own : body;
  return useMemo(() => coat(colour, roughness), [colour, roughness]);
}
