"use client";

import { useSyncExternalStore } from "react";
import { History } from "./history";
import { clean, DEFAULTS, settle, type Remix } from "./tokens";

const KEY = "remix";
const listeners = new Set<() => void>();
const history = new History<Remix>();
let state: Remix = DEFAULTS;
let loaded = false;

/** What the visitor has made of the site so far. Safe to call anywhere, every frame. */
export function remix(): Remix {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    try { state = settle(DEFAULTS, clean(JSON.parse(sessionStorage.getItem(KEY) ?? "null"))); } catch { /* broken or blocked storage: start fresh */ }
  }
  return state;
}

function become(next: Remix) {
  state = settle(state, next);
  try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage blocked: it lasts until the page reloads */ }
  listeners.forEach((l) => l());
}

export function change(fn: (now: Remix) => Remix) {
  const was = remix();
  history.did(was, performance.now());
  become(clean(fn(was)));
}

export function undo() { const was = history.undo(remix()); if (was) become(was); }
export function redo() { const next = history.redo(remix()); if (next) become(next); }
export const canUndo = () => history.past.length > 0;
export const canRedo = () => history.future.length > 0;

/** Everything back to how baWra made it, and the story from the very beginning: nothing starts cleaner than a fresh page. */
export function startOver() {
  try { sessionStorage.clear(); localStorage.clear(); } catch { /* storage blocked: there was nothing in it */ }
  window.history.scrollRestoration = "manual";
  location.replace("/");
}

const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
/** All of it, or only the part you need: then nothing is drawn again when the rest changes. */
export function useRemix(): Remix;
export function useRemix<T>(part: (r: Remix) => T): T;
export function useRemix<T>(part?: (r: Remix) => T) {
  const get = (r: Remix) => (part ? part(r) : r);
  return useSyncExternalStore<T | Remix>(subscribe, () => get(remix()), () => get(DEFAULTS));
}
