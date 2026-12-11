import type { Hero } from "@/features/remix";

export type Hairdo = Hero["hair"] | "baby" | "shaved" | "afro" | "straight" | "fountain" | "pigtails" | "plaits" | "ponytail" | "bob" | "buns" | "bowl" | "swept";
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
  wears: "kurta" | "vest" | "frock" | "formal" | "holiday";
  eyes?: "kajal" | "winged" | "star";
  lips?: string;
  ears?: "studs" | "hoops" | "jhumka";
  nosePin?: boolean;
  bindi?: boolean;
  /** Bags under the eyes. */
  tired?: boolean;
  /** What goes with the white shirt. */
  neck?: "tie" | "bow";
};

/** How old they are at each stop, which is the same for everybody. */
const AGES = [0, 0.16, 0.28, 0.4, 0.48, 0.58, 0.68, 0.78, 0.86, 0.94, 1];
const CHILD: Partial<Look>[] = [{ head: "round", size: 0.84 }, { head: "round", size: 0.9 }];
/** The last stop: these days, and whoever is riding anything. */
export const NOW = AGES.length;

const grow = (usual: Pick<Look, "hair" | "face" | "stubble">, stops: Partial<Look>[]): Look[] =>
  stops.map((look, i) => ({ age: AGES[i], head: "egg", size: 1, scalp: 0, wears: "kurta", ...CHILD[i], ...usual, ...(i < 3 && { face: "none", stubble: 0 }), ...look }));

const HIS = { hair: "straight", face: "heavy", stubble: 0.18 } as const;
const HERS = { hair: "bob", eyes: "kajal", bindi: true, ears: "jhumka" } as const;
const THEIRS = { hair: "swept", scalp: 0.3, eyes: "kajal", ears: "studs" } as const;

/** Who the hero was at each stop. */
const LOOKS: Record<Hero["gender"], Look[]> = {
  he: grow({ hair: "curly", face: "goatee", stubble: 0.24 }, [
    { hair: "baby", scalp: 0.5 },
    { wears: "vest" },
    {},
    { hair: "shaved", scalp: 0.22, face: "imperial", stubble: 0.6 },
    { hair: "afro", face: "vandyke", stubble: 0 },
    { hair: "afro", face: "vandyke", stubble: 0 },
    { face: "none", stubble: 0.78 },
    { wears: "formal", neck: "tie" },
    {},
    HIS,
    { ...HIS, wears: "holiday" },
  ]),
  she: grow({ hair: "long", face: "none", stubble: 0 }, [
    { hair: "fountain", scalp: 0.5, wears: "frock" },
    { hair: "pigtails", wears: "vest" },
    { hair: "plaits" },
    { hair: "shaved", scalp: 0.22, eyes: "winged", ears: "jhumka", nosePin: true },
    { hair: "afro", ears: "hoops", lips: "#b3123c" },
    { hair: "afro", ears: "hoops", lips: "#b3123c" },
    { hair: "plaits", tired: true },
    { hair: "ponytail", wears: "formal", neck: "bow", ears: "studs" },
    { ears: "studs" },
    HERS,
    { ...HERS, wears: "holiday" },
  ]),
  they: grow({ hair: "bun", face: "none", stubble: 0 }, [
    { hair: "baby", scalp: 0.5, wears: "vest" },
    { hair: "buns", wears: "vest" },
    { hair: "bowl" },
    { hair: "shaved", scalp: 0.22, eyes: "winged", ears: "hoops", nosePin: true },
    { hair: "afro", eyes: "star", ears: "studs" },
    { hair: "afro", eyes: "star", ears: "studs" },
    { tired: true, ears: "studs" },
    { hair: "swept", scalp: 0.3, wears: "formal", neck: "tie", ears: "studs" },
    { ears: "studs" },
    THEIRS,
    { ...THEIRS, wears: "holiday" },
  ]),
};

/** What the hero looks like at a stop, counted from 1. Whatever the visitor has changed, from where their pick began, wins. */
export function dress(stop: number, hero: Pick<Hero, "gender" | "hair" | "beard">, preset: Partial<Hero>): Look {
  const look = LOOKS[hero.gender][stop - 1], his = LOOKS.he[stop - 1];
  return {
    ...look,
    ...(hero.hair !== preset.hair && { hair: hero.hair, scalp: 0 }),
    ...(hero.beard !== preset.beard && (hero.beard ? { face: his.face, stubble: his.stubble } : { face: "none" as const, stubble: 0 })),
  };
}
