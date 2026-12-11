"use client";

import { useMemo, useSyncExternalStore } from "react";
import { change, DEFAULTS, PAINTS, remix, seat, useRemix, type RideName } from "@/features/remix";
import { coat } from "./kit";

/** What the visitor drives is one of the things they may change about the site; which place of the turntable they are looking at, and whether they've picked it, is nobody else's business. */
type Looking = { place: number; picked: boolean };
let looking: Looking = { place: 0, picked: false };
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
  look({ place: 0, picked: false });
  if (driving !== DEFAULTS.ride) change((now) => ({ ...now, ride: DEFAULTS.ride, table: four.map((r) => (r === DEFAULTS.ride ? driving : r)) }));
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const NOWHERE = looking;
export function useGarage() {
  const driving = useRemix((r) => r.ride), four = useRemix((r) => r.table);
  const seen = useSyncExternalStore(subscribe, () => looking, () => NOWHERE);
  // What you pick comes out to the road, and what you came in goes up on the turntable.
  return { driving, four, ...seen, out: seen.picked ? four[seen.place] : driving };
}
/** How far the turntable has turned. Written by the garage, every frame. */
export const turntable = { angle: 0 };

/** The colour of a ride: its own, unless the visitor has picked another. */
export const useColour = (name: RideName) => useRemix((r) => r.paints[name]) ?? PAINTS[name];
export function usePaint(name: RideName, roughness?: number) {
  const colour = useColour(name);
  return useMemo(() => coat(colour, roughness), [colour, roughness]);
}
