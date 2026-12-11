import { existsSync } from "node:fs";

/**
 * The fonts baWra11 chose. Drop the files in public/fonts under these names and the site wears them at the next load;
 * until then it wears the ones next to them in globals.css. All three are in the repo since 2026-12-12, with baWra11's go-ahead.
 */
const CHOSEN = { Samarkan: ["samarkan", 100], "Lights Out": ["lights-out", 122], "Please Show Me Love": ["please-show-me-love", 175] } as const; // and how much to enlarge each, so all read the same size
const KINDS = { woff2: "woff2", ttf: "truetype", otf: "opentype" };

export function chosenFonts() {
  return Object.entries(CHOSEN).flatMap(([family, [file, size]]) => Object.entries(KINDS).filter(([end]) => existsSync(`public/fonts/${file}.${end}`)).slice(0, 1)
    .map(([end, format]) => `@font-face{font-family:"${family}";src:url("/fonts/${file}.${end}") format("${format}");size-adjust:${size}%;font-display:swap}`)).join("");
}
