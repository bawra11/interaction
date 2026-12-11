import { tidy, type View } from "./view.ts";

/** Everything a visitor may change. Only what they changed is kept; the rest is the site as baWra made it. */
export const COLOURS = { paper: "#f7f9fc", rule: "#b9d3f0", margin: "#e8626c", ink: "#16205c", red: "#d7263d", yellow: "#f9c80e" };
export type ColourName = keyof typeof COLOURS;

/** Background of each story stop, in order. */
export const SCENE_COLOURS = ["#f7f9fc", "#fffdf6", "#b5482a", "#6b6b69", "#060a1f", "#1746a2", "#ffd23f", "#04191c", "#eef0f2", "#d8e2ea", "#12131a"];

export const GENDERS = ["he", "she", "they"] as const;
/** Everything there is to ride, and the colour it comes in. What each is like lives in the story. */
const RIDES = {
  climber: ["Hill bicycle", "#d7263d"],
  bus: ["Old bus", "#d7263d"],
  roadster: ["Roadster", "#16181f"],
  tourer: ["Big tourer", "#2456b8"],
  boxy: ["Little 4x4", "#4a8a3c"],
  auto: ["Auto rickshaw", "#1f8a4c"],
  tuktuk: ["Tuk-tuk", "#1e74d6"],
  rickshaw: ["Cycle rickshaw", "#c2185b"],
  racer: ["Racing bicycle", "#12a3b4"],
  scooter: ["Old scooter", "#7fb8a4"],
  superbike: ["Superbike", "#e0301e"],
  sidecar: ["Bike and sidecar", "#4b5a3a"],
  taxi: ["Yellow taxi", "#f2b705"],
  formula: ["Racing car", "#e4572e"],
  monster: ["Monster truck", "#7a3fd1"],
  tractor: ["Tractor", "#c8321f"],
  truck: ["Goods truck", "#e2571e"],
  firetruck: ["Fire truck", "#c8102e"],
  ambulance: ["Ambulance", "#f4f5f7"],
  icecream: ["Ice cream van", "#f48fb1"],
} as const;
export type RideName = keyof typeof RIDES;
const column = <T>(i: 0 | 1) => Object.fromEntries(Object.entries(RIDES).map(([k, v]) => [k, v[i]])) as Record<RideName, T>;
export const RIDE_NAMES = column<string>(0), PAINTS = column<string>(1);
export const RIDE_LIST = Object.keys(RIDES) as RideName[];

/** The first letter of the alphabet, for the blocks at the first stop. */
export const LANGUAGES = {
  bn: ["Bengali", "অ"], hi: ["Hindi", "अ"], en: ["English", "A"], ta: ["Tamil", "அ"], te: ["Telugu", "అ"], kn: ["Kannada", "ಅ"], ml: ["Malayalam", "അ"], gu: ["Gujarati", "અ"],
  pa: ["Punjabi", "ੳ"], or: ["Odia", "ଅ"], ur: ["Urdu", "ا"], sat: ["Santali", "ᱚ"], ja: ["Japanese", "あ"], ko: ["Korean", "ㄱ"], th: ["Thai", "ก"], ka: ["Georgian", "ა"], el: ["Greek", "Ω"], ru: ["Russian", "Я"],
} as const;
export type Language = keyof typeof LANGUAGES;
/** What the hero drew. */
export const DRAWINGS = { village: "The village", bridge: "The bridge", cat: "The cat", rocket: "The rocket", fish: "The fish" } as const;
export type Drawing = keyof typeof DRAWINGS;
export const CAMERAS = { superzoom: "Superzoom", twin: "Twin lens", street: "Street camera", instant: "Instant camera", cine: "Film camera" } as const;
export type Camera = keyof typeof CAMERAS;
/** The stops where the camera can be turned. */
const TURNING = ["4", "10"];

export type Hero = {
  gender: (typeof GENDERS)[number];
  glasses: boolean;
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
  ride: RideName;
  /** The four on the turntable, all different. */
  table: RideName[];
  paints: Partial<Record<RideName, string>>;
  bus: { number: string; stripe: string };
  /** The three blocks, from the floor up. */
  letters: Language[];
  drawing: Drawing;
  /** What is on each of the four posters. Nothing means what was there before. */
  posters: string[];
  camera: { model: Camera; colour: string };
  views: Record<string, View>;
};

export const DEFAULTS: Remix = {
  name: "baWra11",
  words: {},
  inks: {},
  colours: {},
  scenes: {},
  hero: { gender: "he", glasses: false, skin: "#c4916b", hairColour: "#17171a", shirt: "#d8952a" },
  ride: "climber",
  table: ["roadster", "tourer", "boxy", "bus"],
  paints: {},
  bus: { number: "11", stripe: "#f9c80e" },
  letters: ["bn", "hi", "en"],
  drawing: "village",
  posters: ["", "", "", ""],
  camera: { model: "superzoom", colour: "#26262a" },
  views: {},
};

/** Has the visitor changed anything? Takes a tidy Remix, as `clean` returns it. */
export const isChanged = (r: Remix) => JSON.stringify(r) !== JSON.stringify(DEFAULTS);

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const isColour = (x: unknown): x is string => typeof x === "string" && /^#[0-9a-f]{6}$/i.test(x);
const isText = (max: number) => (x: unknown): x is string => typeof x === "string" && x.length <= max;
const isName = (max: number) => (x: unknown): x is string => isText(max)(x) && x.trim().length > 0;
const isBool = (x: unknown): x is boolean => typeof x === "boolean";
const oneOf = <T extends string>(list: readonly T[]) => (x: unknown): x is T => list.includes(x as T);

const isTable = (x: unknown): x is RideName[] => Array.isArray(x) && x.length === 4 && new Set(x).size === 4 && x.every(oneOf(RIDE_LIST));

const pick = <T>(x: unknown, ok: (x: unknown) => x is T, fallback: T): T => (ok(x) ? x : fallback);
const keep = (x: unknown, ok: (x: unknown) => x is string): Record<string, string> =>
  isRecord(x) ? (Object.fromEntries(Object.entries(x).filter(([, v]) => ok(v))) as Record<string, string>) : {};

/** Takes whatever was saved and returns something safe to draw: one bad value loses only itself. */
export function clean(saved: unknown): Remix {
  const s = isRecord(saved) ? saved : {};
  const hero = isRecord(s.hero) ? s.hero : {};
  const bus = isRecord(s.bus) ? s.bus : {};
  const camera = isRecord(s.camera) ? s.camera : {};
  const each = <T,>(x: unknown, ok: (x: unknown) => x is T, usual: T[]) => usual.map((u, i) => pick(Array.isArray(x) ? x[i] : undefined, ok, u));
  const d = DEFAULTS;
  return {
    name: pick(s.name, isName(24), d.name),
    words: keep(s.words, isText(300)),
    inks: keep(s.inks, isColour),
    colours: Object.fromEntries(Object.entries(keep(s.colours, isColour)).filter(([k]) => k in COLOURS)),
    scenes: keep(s.scenes, isColour),
    hero: {
      gender: pick(hero.gender, oneOf(GENDERS), d.hero.gender),
      glasses: pick(hero.glasses, isBool, d.hero.glasses),
      skin: pick(hero.skin, isColour, d.hero.skin),
      hairColour: pick(hero.hairColour, isColour, d.hero.hairColour),
      shirt: pick(hero.shirt, isColour, d.hero.shirt),
    },
    ride: pick(s.ride, oneOf(RIDE_LIST), d.ride),
    table: pick(s.table, isTable, d.table),
    paints: Object.fromEntries(Object.entries(keep(s.paints, isColour)).filter(([k]) => k in RIDES)),
    bus: {
      number: pick(bus.number, isName(4), d.bus.number),
      stripe: pick(bus.stripe, isColour, d.bus.stripe),
    },
    letters: each(s.letters, oneOf(Object.keys(LANGUAGES) as Language[]), d.letters),
    drawing: pick(s.drawing, oneOf(Object.keys(DRAWINGS) as Drawing[]), d.drawing),
    posters: each(s.posters, isText(20), d.posters),
    camera: { model: pick(camera.model, oneOf(Object.keys(CAMERAS) as Camera[]), d.camera.model), colour: pick(camera.colour, isColour, d.camera.colour) },
    views: Object.fromEntries(isRecord(s.views) ? Object.entries(s.views).filter(([k]) => TURNING.includes(k)).map(([k, v]) => [k, tidy(v)]) : []),
  };
}

/** The next state, with everything that came out the same left as it was: the same things, not just equal ones. */
export function settle(was: Remix, next: Remix): Remix {
  return Object.fromEntries(Object.entries(next).map(([k, v]) => { const old = was[k as keyof Remix]; return [k, JSON.stringify(old) === JSON.stringify(v) ? old : v]; })) as Remix;
}

/** Puts a ride in one of the four places on the turntable. If it already has another, the two swap. */
export const seat = (four: RideName[], place: number, name: RideName) => four.map((r, i) => (i === place ? name : r === name ? four[place] : r));
