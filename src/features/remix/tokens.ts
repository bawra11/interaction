/** Everything a visitor may change. Only what they changed is kept; the rest is the site as baWra made it. */
export const COLOURS = { paper: "#f7f9fc", rule: "#b9d3f0", margin: "#e8626c", ink: "#16205c", red: "#d7263d", yellow: "#f9c80e" };
export type ColourName = keyof typeof COLOURS;

/** Background of each story stop, in order. */
export const SCENE_COLOURS = ["#f7f9fc", "#fffdf6", "#b5482a", "#6b6b69", "#060a1f", "#1746a2", "#ffd23f", "#04191c", "#eef0f2", "#d8e2ea", "#12131a"];

export const GENDERS = ["he", "she", "they"] as const;
export const HAIRS = ["curly", "long", "bun", "short", "none"] as const;

export type Hero = {
  gender: (typeof GENDERS)[number];
  hair: (typeof HAIRS)[number];
  glasses: boolean;
  beard: boolean;
  skin: string;
  hairColour: string;
  shirt: string;
};

export type Remix = {
  name: string;
  words: Record<string, string>;
  inks: Record<string, string>;
  colours: Partial<Record<ColourName, string>>;
  /** Background of each story stop. */
  scenes: Record<string, string>;
  hero: Hero;
  bus: { number: string; body: string; stripe: string };
};

export const DEFAULTS: Remix = {
  name: "baWra11",
  words: {},
  inks: {},
  colours: {},
  scenes: {},
  hero: { gender: "he", hair: "curly", glasses: false, beard: true, skin: "#c4916b", hairColour: "#17171a", shirt: "#d8952a" },
  bus: { number: "11", body: "#d7263d", stripe: "#f9c80e" },
};

/** Where each gender starts; every part can still be changed on its own. */
export const PRESETS: Record<Hero["gender"], Partial<Hero>> = {
  he: { hair: "curly", beard: true },
  she: { hair: "long", beard: false },
  they: { hair: "bun", beard: false },
};

/** Has the visitor changed anything? Takes a tidy Remix, as `clean` returns it. */
export const isChanged = (r: Remix) => JSON.stringify(r) !== JSON.stringify(DEFAULTS);

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const isColour = (x: unknown): x is string => typeof x === "string" && /^#[0-9a-f]{6}$/i.test(x);
const isText = (max: number) => (x: unknown): x is string => typeof x === "string" && x.length <= max;
const isName = (max: number) => (x: unknown): x is string => isText(max)(x) && x.trim().length > 0;
const isBool = (x: unknown): x is boolean => typeof x === "boolean";
const oneOf = <T extends string>(list: readonly T[]) => (x: unknown): x is T => list.includes(x as T);

const pick = <T>(x: unknown, ok: (x: unknown) => x is T, fallback: T): T => (ok(x) ? x : fallback);
const keep = (x: unknown, ok: (x: unknown) => x is string): Record<string, string> =>
  isRecord(x) ? (Object.fromEntries(Object.entries(x).filter(([, v]) => ok(v))) as Record<string, string>) : {};

/** Takes whatever was saved and returns something safe to draw: one bad value loses only itself. */
export function clean(saved: unknown): Remix {
  const s = isRecord(saved) ? saved : {};
  const hero = isRecord(s.hero) ? s.hero : {};
  const bus = isRecord(s.bus) ? s.bus : {};
  const d = DEFAULTS;
  return {
    name: pick(s.name, isName(24), d.name),
    words: keep(s.words, isText(300)),
    inks: keep(s.inks, isColour),
    colours: Object.fromEntries(Object.entries(keep(s.colours, isColour)).filter(([k]) => k in COLOURS)),
    scenes: keep(s.scenes, isColour),
    hero: {
      gender: pick(hero.gender, oneOf(GENDERS), d.hero.gender),
      hair: pick(hero.hair, oneOf(HAIRS), d.hero.hair),
      glasses: pick(hero.glasses, isBool, d.hero.glasses),
      beard: pick(hero.beard, isBool, d.hero.beard),
      skin: pick(hero.skin, isColour, d.hero.skin),
      hairColour: pick(hero.hairColour, isColour, d.hero.hairColour),
      shirt: pick(hero.shirt, isColour, d.hero.shirt),
    },
    bus: {
      number: pick(bus.number, isName(4), d.bus.number),
      body: pick(bus.body, isColour, d.bus.body),
      stripe: pick(bus.stripe, isColour, d.bus.stripe),
    },
  };
}
