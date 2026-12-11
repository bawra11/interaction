import type { Hero } from "@/features/remix";

export type Hairdo = Hero["hair"] | "baby" | "shaved" | "afro" | "straight";
export type Look = {
  /** From 0, a toddler, to 1, now. */
  age: number;
  head: "egg" | "round";
  /** How big the head is. */
  size: number;
  hair: Hairdo;
  face: "none" | "goatee" | "imperial" | "vandyke" | "heavy";
  /** How much of a shadow: on the jaw, and where the hair was. */
  stubble: number;
  scalp: number;
  wears: "kurta" | "vest" | "formal" | "holiday";
};

const usual: Look = { age: 1, head: "egg", size: 1, hair: "curly", face: "goatee", stubble: 0.24, scalp: 0, wears: "kurta" };
const child: Look = { ...usual, face: "none", stubble: 0 };
const today: Look = { ...usual, hair: "straight", face: "heavy", stubble: 0.18 };

/** Who baWra was at each stop. */
const LOOKS: Look[] = [
  { ...child, age: 0, head: "round", size: 0.84, hair: "baby", scalp: 0.5 },
  { ...child, age: 0.16, head: "round", size: 0.9, wears: "vest" },
  { ...child, age: 0.28 },
  { ...usual, age: 0.4, hair: "shaved", scalp: 0.22, face: "imperial", stubble: 0.6 },
  { ...usual, age: 0.48, hair: "afro", face: "vandyke", stubble: 0 },
  { ...usual, age: 0.58, hair: "afro", face: "vandyke", stubble: 0 },
  { ...usual, age: 0.68, face: "none", stubble: 0.78 },
  { ...usual, age: 0.78, wears: "formal" },
  { ...usual, age: 0.86 },
  { ...today, age: 0.94 },
  { ...today, wears: "holiday" },
];
/** The last stop: baWra these days, and whoever is riding anything. */
export const NOW = LOOKS.length;

/** What the hero looks like at a stop, counted from 1. Whatever the visitor has picked wins. */
export function dress(stop: number, hero: Pick<Hero, "hair" | "beard">): Look {
  const look = LOOKS[stop - 1];
  return { ...look, ...(hero.hair !== usual.hair && { hair: hero.hair, scalp: 0 }), ...(!hero.beard && { face: "none" as const, stubble: 0 }) };
}
