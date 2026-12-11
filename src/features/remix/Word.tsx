"use client";

import { lettered } from "./Lettered";
import { useRemix } from "./store";

type Values = Record<string, string | number>;

/** The text each word started as, so the panel can show it and put it back. */
export const originals = new Map<string, string>();

const fill = (text: string, values: Values) => text.replace(/\{(\w+)\}/g, (whole, key) => (key in values ? String(values[key]) : whole));

/** Every piece of visible text on the site. Visitors can rewrite and recolour it by its key. */
export function Word({ k, values, children }: { k: string; values?: Values; children: string }) {
  const { words, inks, name } = useRemix();
  originals.set(k, children);
  return (
    <span data-word={k} style={inks[k] ? { color: inks[k] } : undefined}>
      {lettered(fill(words[k] ?? children, { name, ...values }))}
    </span>
  );
}
