"use client";

import { useEffect, useRef, useState } from "react";
import { change, useRemix } from "./store";
import css from "./RemixPanel.module.css";

const hex = (rgb: string) => "#" + (rgb.match(/\d+(\.\d+)?/g) ?? ["0", "0", "0"]).slice(0, 3).map((n) => Math.round(+n).toString(16).padStart(2, "0")).join("");
const wordOf = (x: EventTarget | null) => (x instanceof HTMLElement ? x.closest<HTMLElement>("[data-word]") : null);

/** While editing, every text on the page takes typing, and nothing that has text on it can be pressed. */
export function useTextEditing(on: boolean) {
  useEffect(() => {
    if (!on) return;
    const click = (e: MouseEvent) => {
      const at = e.target as HTMLElement;
      if (!at.closest || at.closest("[data-editor]")) return;
      const word = wordOf(at) ?? at.closest("button, a")?.querySelector<HTMLElement>("[data-word]");
      if (!word || (at.closest("[data-live]") && !wordOf(at))) return;
      e.preventDefault();
      e.stopPropagation();
      if (document.activeElement === word) return;
      word.focus(); // some browsers won't, inside a button
      getSelection()?.selectAllChildren(word);
    };
    const drag = (e: DragEvent) => { if (!(e.target as HTMLElement).closest?.("[data-editor]")) e.preventDefault(); };
    addEventListener("click", click, true); addEventListener("dragstart", drag, true);
    return () => { removeEventListener("click", click, true); removeEventListener("dragstart", drag, true); };
  }, [on]);
}

/** The little bar over the text you're typing: its colour, and a way back. */
export function TextBar() {
  const [word, setWord] = useState<HTMLElement | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const k = word?.dataset.word ?? "", ink = useRemix((r) => r.inks[k]);

  useEffect(() => {
    const focus = (e: FocusEvent) => { const at = wordOf(e.target); if (at) setWord(at); else if (!bar.current?.contains(e.target as Node)) setWord(null); };
    const away = (e: PointerEvent) => { if (!wordOf(e.target) && !bar.current?.contains(e.target as Node)) setWord(null); };
    addEventListener("focusin", focus); addEventListener("pointerdown", away, true);
    return () => { removeEventListener("focusin", focus); removeEventListener("pointerdown", away, true); };
  }, []);

  // It stays with its text, however the page moves.
  useEffect(() => {
    if (!word) return;
    let frame = 0;
    const follow = () => {
      frame = requestAnimationFrame(follow);
      if (!word.isConnected || !word.checkVisibility({ visibilityProperty: true })) return setWord(null);
      const box = word.getBoundingClientRect(), el = bar.current!, above = box.top - el.offsetHeight - 12;
      el.style.left = `${Math.max(8, Math.min(box.left, innerWidth - el.offsetWidth - 8))}px`;
      el.style.top = `${above > 8 ? above : box.bottom + 12}px`;
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [word]);

  if (!word) return null;
  const without = (from: Record<string, string>) => Object.fromEntries(Object.entries(from).filter(([key]) => key !== k));
  const back = () => { word.blur(); change((r) => ({ ...r, words: without(r.words), inks: without(r.inks) })); setWord(null); };
  return (
    <div ref={bar} className={css.textBar} data-editor role="toolbar" aria-label="This text">
      <label><input type="color" value={ink ?? hex(getComputedStyle(word).color)} onChange={(e) => { const c = e.target.value; change((r) => ({ ...r, inks: { ...r.inks, [k]: c } })); }} />Colour</label>
      <button onClick={back}>Put it back</button>
      <button onClick={() => { word.blur(); setWord(null); }}>Done</button>
    </div>
  );
}
