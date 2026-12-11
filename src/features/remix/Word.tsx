"use client";

import { useLayoutEffect, useRef } from "react";
import { pieces } from "./brand";
import { useEditing } from "./editing";
import { lettered } from "./Lettered";
import { change, useRemix } from "./store";

type Values = Record<string, string | number>;

/** The text each word started as, so it can be put back. */
export const originals = new Map<string, string>();
export const MOST = 300;

const fill = (text: string, values: Values) => text.replace(/\{(\w+)\}/g, (whole, key) => (key in values ? String(values[key]) : whole));

/** Every piece of visible text on the site. Visitors can rewrite and recolour it by its key. */
export function Word({ k, values, children }: { k: string; values?: Values; children: string }) {
  const mine = useRemix((r) => r.words[k]), ink = useRemix((r) => r.inks[k]), name = useRemix((r) => r.name), editing = useEditing().on;
  originals.set(k, children);
  const raw = mine ?? children, text = fill(raw, { name, ...values }), style = ink ? { color: ink } : undefined;
  return editing ? <Live k={k} raw={raw} text={text} style={style} /> : <span data-word={k} style={style}>{lettered(text)}</span>;
}

/** Text that is painted on to things: which words it is, and what they say now. */
export function tokenise(k: string, original: string, words: Record<string, string>) {
  originals.set(k, original);
  return words[k] ?? original;
}

/** Text you can click into and type. The page owns what is in it while you type, and React the rest of the time. */
function Live({ k, raw, text, style }: { k: string; raw: string; text: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLSpanElement>(null);
  const show = () => {
    const el = ref.current!;
    if (document.activeElement === el) return;
    el.replaceChildren(...pieces(text).map((p) => { if (!p.loud && !p.number) return p.text; const b = document.createElement("b"); b.className = p.loud ? "loud" : "number"; b.textContent = p.text; return b; }));
  };
  useLayoutEffect(show);
  return (
    <span
      ref={ref} data-word={k} style={style} role="textbox" aria-label={`Edit: ${text}`} spellCheck={false}
      contentEditable="plaintext-only" suppressContentEditableWarning
      onFocus={() => { if (raw !== text) ref.current!.textContent = raw; }}
      onBlur={show}
      onInput={(e) => { const typed = e.currentTarget.textContent!.slice(0, MOST); change((r) => ({ ...r, words: { ...r.words, [k]: typed } })); }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); e.currentTarget.blur(); }
        // Inside a button, a space would press it.
        if (e.key === " " && e.currentTarget.closest("button, a")) { e.preventDefault(); document.execCommand("insertText", false, " "); }
      }}
    />
  );
}
