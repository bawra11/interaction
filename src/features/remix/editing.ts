"use client";

import { useSyncExternalStore } from "react";

export const PANELS = ["Colours", "Hero", "Ride"] as const;
export type Panel = (typeof PANELS)[number];
/** Whether the visitor is editing the site, and which drawer is open. */
type Editing = { on: boolean; panel: Panel | null };

const OFF: Editing = { on: false, panel: null };
const listeners = new Set<() => void>();
let state = OFF;

function become(next: Editing) {
  state = next;
  document.documentElement.toggleAttribute("data-editing", next.on);
  listeners.forEach((l) => l());
}
export const isEditing = () => state.on;
export const setEditing = (on: boolean) => become({ on, panel: null });
export const openPanel = (panel: Panel | null) => become({ on: true, panel });

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useEditing = () => useSyncExternalStore(subscribe, () => state, () => OFF);
/** Calls you when editing begins. */
export const onEditing = (fn: () => void) => { let was = state.on; return subscribe(() => { if (state.on && !was) fn(); was = state.on; }); };
