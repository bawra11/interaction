import { existsSync } from "node:fs";

/**
 * The fonts baWra11 chose. Drop the files in public/fonts under these names and the site wears them at the next load;
 * until then it wears the ones next to them in globals.css.
 */
const CHOSEN = { cust01: ["cust01", 100], cust02: ["cust02", 122], cust03: ["cust03", 175] } as const; // and how much to enlarge each, so all read the same size
const KINDS = { woff2: "woff2", ttf: "truetype", otf: "opentype" };

export function chosenFonts() {
  return Object.entries(CHOSEN).flatMap(([family, [file, size]]) => Object.entries(KINDS).filter(([end]) => existsSync(`public/fonts/${file}.${end}`)).slice(0, 1)
    .map(([end, format]) => `@font-face{font-family:"${family}";src:url("/fonts/${file}.${end}") format("${format}");size-adjust:${size}%;font-display:swap}`)).join("");
}
