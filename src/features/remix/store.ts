"use client";

import { useSyncExternalStore } from "react";
import { clean, DEFAULTS, type Remix } from "./tokens";

const KEY = "remix";
const listeners = new Set<() => void>();
let state: Remix = DEFAULTS;
let loaded = false;

/** What the visitor has made of the site so far. Safe to call anywhere, every frame. */
export function remix(): Remix {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    try { state = clean(JSON.parse(sessionStorage.getItem(KEY) ?? "null")); } catch { /* broken or blocked storage: start fresh */ }
  }
  return state;
}

export function change(fn: (now: Remix) => Remix) {
  state = clean(fn(remix()));
  try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: it lasts until the page reloads */ }
  listeners.forEach((l) => l());
}

export const startOver = () => change(() => DEFAULTS);

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useRemix = () => useSyncExternalStore(subscribe, remix, () => DEFAULTS);
