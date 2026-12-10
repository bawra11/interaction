import { contrast } from "../../lib/colour.ts";

export type Inks = { pop: string; dark: string; light: string; onPop: string; onDark: string; onLight: string; /** The pop colour, readable on dark. */ glow: string; /** The pop colour, readable on light. */ deep: string };

function hex(h: number, s: number, l: number): string {
  const f = (n: number) => {
    const k = (n + h * 12) % 12;
    return Math.round((l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255).toString(16).padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

/** `wanted` if it can be read on `back`, otherwise whichever of black and white can. */
export function readable(back: string, wanted: string): string {
  if (contrast(back, wanted) >= 4.5) return wanted;
  return contrast(back, "#ffffff") >= contrast(back, "#000000") ? "#ffffff" : "#000000";
}

/** Finds the photo's loudest colour and builds a poster's worth of inks from it. Takes pixels as r, g, b, a. */
export function fromPhoto(pixels: Uint8ClampedArray): Inks {
  const weight = new Float64Array(24), sum = new Float64Array(24);
  for (let i = 0; i < pixels.length; i += 4) {
    const [r, g, b] = [pixels[i] / 255, pixels[i + 1] / 255, pixels[i + 2] / 255];
    const hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo;
    if (d < 0.08) continue;
    const h = ((hi === r ? (g - b) / d + 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4) % 6) / 6;
    const bucket = Math.floor(h * 24) % 24, loud = d * d;
    weight[bucket] += loud;
    sum[bucket] += loud * h;
  }
  const top = weight.indexOf(Math.max(...weight));
  // A photo with no colour in it gets film-poster yellow.
  const h = weight[top] > pixels.length / 4 / 2000 ? sum[top] / weight[top] : 0.13;

  const pop = hex(h, 0.85, 0.52), dark = hex(h, 0.45, 0.07), light = hex(h, 0.6, 0.93);
  let glow = hex(h, 0.9, 0.6), deep = hex(h, 0.85, 0.4);
  for (let l = 0.6; contrast(dark, glow) < 4.5 && l < 1; l += 0.05) glow = hex(h, 0.9, l);
  for (let l = 0.4; contrast(light, deep) < 4.5 && l > 0; l -= 0.05) deep = hex(h, 0.85, l);
  return { pop, dark, light, onPop: readable(pop, dark), onDark: light, onLight: dark, glow, deep };
}
