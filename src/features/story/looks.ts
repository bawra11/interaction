import { SCENE_COLOURS } from "@/features/remix";

/** One row of numbers per stop. The shader in LookPass turns them into crayon, film, blueprint and so on. */
const BASE = {
  edge: 0,      // ink outlines
  wobble: 0,    // how shaky the hand is, in pixels
  fill: 1,      // 0 = bare paper, 1 = fully coloured
  streak: 0,    // crayon and pencil strokes
  wash: 0,      // watercolour pooling
  poster: 8,    // in how many flat steps of colour it is printed
  print: 0,     // and how much of that shows
  sat: 1,       // colour strength
  keepRed: 0,   // in black and white, leave reds alone
  grain: 0,
  vig: 0,
  blue: 0,      // blueprint: white lines only
  blur: 0,      // out of focus, in pixels
  focus: 0,     // what stays sharp, as a distance from the camera; 0 blurs everything
  bars: 0,      // widescreen bars
  glow: 0,
  flash: 0,     // camera flash
  tone: 0,      // filmic contrast
  ruled: 0,     // exercise-book lines on the ground
  grid: 0,      // blueprint grid on the ground
  shadow: 0.3,
  sun: 2.4,
  sky: 1.5,
  fov: 30,
  dist: 27,
  lift: 0.5,    // camera height, as a slope
};
export type LookNumbers = typeof BASE;
export type Look = LookNumbers & { paper: string; ink: string };

const look = (stop: number, ink: string, numbers: Partial<LookNumbers>): Look => ({ ...BASE, paper: SCENE_COLOURS[stop], ink, ...numbers });

export const LOOKS: Look[] = [
  look(0, "#16205c", { edge: 1, wobble: 5, streak: 1, sat: 1.25, ruled: 1 }),
  look(1, "#34343f", { edge: 0.9, wobble: 3.4, streak: 0.45, wash: 1, fill: 0.08, shadow: 0.2, dist: 29 }),
  look(2, "#3f0f1c", { edge: 0.5, wobble: 2, poster: 9, print: 1, streak: 0.22, shadow: 0.42 }),
  look(3, "#16161a", { sat: 0, keepRed: 1, grain: 0.3, vig: 0.55, tone: 0.2, shadow: 0.55, lift: 0.36 }),
  look(4, "#8fa4ff", { grain: 0.1, vig: 0.8, bars: 1, glow: 1, sun: 0.35, sky: 0.3, shadow: 0.5, lift: 0.34 }),
  look(5, "#ffffff", { edge: 1, wobble: 0.8, blue: 1, grid: 1, shadow: 0, dist: 30 }),
  look(6, "#16205c", { sat: 1.1, sun: 2.8, sky: 1.9, shadow: 0.18 }),
  look(7, "#7dffe0", { glow: 0.9, vig: 0.5, sun: 0.7, sky: 0.5, shadow: 0.5, dist: 34, lift: 0.42 }),
  look(8, "#101014", { edge: 1, wobble: 0, poster: 7, print: 1, shadow: 0.24 }),
  look(9, "#16205c", { tone: 0.8, shadow: 0.4, vig: 0.25 }),
  look(10, "#ffffff", { tone: 0.7, glow: 0.35, vig: 0.45, sun: 1.9, sky: 1.1, shadow: 0.6, lift: 0.38, dist: 28 }),
];

export const NUMBER_KEYS = Object.keys(BASE) as (keyof LookNumbers)[];
