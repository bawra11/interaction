import { existsSync } from "node:fs";

/**
 * The fonts baWra11 chose. Drop the files in public/fonts under these names and the site wears them at the next load;
 * until then it wears the ones next to them in globals.css. None may go online before its licence is settled.
 */
const CHOSEN = { Samarkan: "samarkan", "Lights Out": "lights-out", "Please Show Me Love": "please-show-me-love" };
const KINDS = { woff2: "woff2", ttf: "truetype", otf: "opentype" };

export function chosenFonts() {
  return Object.entries(CHOSEN).flatMap(([family, file]) => Object.entries(KINDS).filter(([end]) => existsSync(`public/fonts/${file}.${end}`)).slice(0, 1)
    .map(([end, format]) => `@font-face{font-family:"${family}";src:url("/fonts/${file}.${end}") format("${format}");font-display:swap}`)).join("");
}
