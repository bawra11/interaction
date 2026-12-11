"use client";

import { useMemo, useSyncExternalStore } from "react";
import { change, DEFAULTS, PAINTS, remix, seat, useRemix, type RideName } from "@/features/remix";
import { coat } from "./kit";

/** What the visitor drives is one of the things they may change about the site; which place of the turntable they are looking at, and whether they've got in, is nobody else's business. */
type Looking = { place: number; seated: boolean };
let looking: Looking = { place: 0, seated: false };
const listeners = new Set<() => void>();

export const garage = () => ({ ...looking, driving: remix().ride, four: remix().table });
export function look(next: Looking) { looking = next; listeners.forEach((l) => l()); }
/** Drives off in the one in front. What you came in takes its place on the turntable. */
export function driveOff() {
  const { place, four, driving } = garage();
  if (four[place] !== driving) change((now) => ({ ...now, ride: four[place], table: seat(four, place, driving) }));
}
/** Back on the bicycle. If that is on the turntable, what you came in goes there. */
export function startAgain() {
  const { four, driving } = garage();
  look({ place: 0, seated: false });
  if (driving !== DEFAULTS.ride) change((now) => ({ ...now, ride: DEFAULTS.ride, table: four.map((r) => (r === DEFAULTS.ride ? driving : r)) }));
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const NOWHERE = looking;
export function useGarage() {
  const driving = useRemix((r) => r.ride), four = useRemix((r) => r.table);
  return { driving, four, ...useSyncExternalStore(subscribe, () => looking, () => NOWHERE) };
}

/** The colour of a ride: its own, unless the visitor has picked another. */
export const useColour = (name: RideName) => useRemix((r) => r.paints[name]) ?? PAINTS[name];
export function usePaint(name: RideName, roughness?: number) {
  const colour = useColour(name);
  return useMemo(() => coat(colour, roughness), [colour, roughness]);
}
