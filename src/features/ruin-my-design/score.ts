import { contrast, rgb } from "../../lib/colour.ts";

/** How far somebody has strayed from good taste. Mine. */
export type Mess = {
  columns: number; split: number; logo: number; text: number; round: number; gap: number;
  paper: string; ink: string; logoColour: string;
  /** Toys on show, in order. A toy that isn't here has been hidden. */
  order: number[];
  /** How many columns each toy takes. */
  sizes: number[];
};

const TOYS = 11;
export const LIMITS = { columns: [1, 11, 1], split: [10, 80, 1], logo: [1, 99, 1], text: [0.5, 3, 0.05], round: [0, 60, 1], gap: [0, 80, 1] } as const;

export const GOOD: Mess = {
  columns: 4, split: 26, logo: 1, text: 1, round: 4, gap: 20,
  paper: "#f7f9fc", ink: "#16205c", logoColour: "#d7263d",
  order: Array.from({ length: TOYS }, (_, i) => i), sizes: new Array(TOYS).fill(1),
};

const loudness = (hex: string) => Math.max(...rgb(hex)) - Math.min(...rgb(hex));

const far = (key: keyof typeof LIMITS, m: Mess) => Math.abs(m[key] - GOOD[key]);

export function judge(m: Mess): { score: number; verdict: string; crimes: string[] } {
  const c = contrast(m.paper, m.ink);
  let swaps = 0;
  m.order.forEach((a, i) => m.order.slice(i + 1).forEach((b) => { if (a > b) swaps++; }));
  const hidden = TOYS - m.order.length;

  const crimes: [number, string][] = [
    [c < 3 ? 65 : c < 4.5 ? 30 : 0, c < 3 ? "Contrast: illegal in four countries." : "Contrast: legal, but only with a good lawyer."],
    [loudness(m.paper) > 0.6 ? 18 : loudness(m.paper) > 0.3 ? 8 : 0, "That background has woken the neighbours."],
    [contrast(m.paper, m.logoColour) < 3 ? 10 : 0, "The logo is hiding. I understand."],
    [(m.logo - 1) * 5, m.logo > 6 ? "The logo is now bigger than the business." : "The logo got bigger. Sales did not."],
    [m.columns > 4 ? (m.columns - 4) ** 1.7 : (4 - m.columns) * 5, m.columns > 8 ? `${m.columns} columns. It's a barcode.` : m.columns === 1 ? "One column. It's a receipt." : `${m.columns} columns. Nobody asked for ${m.columns} columns.`],
    [far("split", m) * 0.5, "You moved the one line I measured."],
    [far("text", m) * 28, m.text > 1 ? "Why is it shouting?" : "Is this the terms and conditions?"],
    [far("round", m) * 0.35, m.round > 24 ? "Those corners are so soft they need parenting." : "You touched the corners. I felt it."],
    [far("gap", m) * 0.35, m.gap > 20 ? "White space is good. This is a car park." : "Personal space. Even boxes need it."],
    [swaps * 0.8, "That order was deliberate. Yours is a coin toss."],
    [m.sizes.filter((s, i) => s !== GOOD.sizes[i]).length * 5, "Make everything big and nothing is."],
    [hidden * 7, hidden === TOYS ? "An empty page. Your best work yet." : "You hid my work. Jealousy is also a design decision."],
  ];
  const score = Math.max(0, Math.min(100, Math.floor(100 - crimes.reduce((n, [p]) => n + p, 0))));
  const verdict =
    score === 100 ? "Untouched. The best decision you'll make here was not making one."
    : score >= 85 ? "A small change. That's how they all describe it."
    : score >= 65 ? "Approved by a committee."
    : score >= 45 ? "Somebody senior said \"make it ours\", didn't they?"
    : score >= 20 ? "This wants to be laminated and taped inside a lift."
    : score > 0 ? "I showed this to a designer. They opened a bakery."
    : "Zero. I checked for negative numbers. I was too polite.";
  return { score, verdict, crimes: crimes.filter(([p]) => p >= 1).sort((a, b) => b[0] - a[0]).map(([, say]) => say) };
}

const colour = (x: unknown) => typeof x === "string" && /^#[0-9a-f]{6}$/i.test(x);
export function isMess(x: unknown): x is Mess {
  const m = x as Mess;
  return !!m && typeof m === "object"
    && (Object.keys(LIMITS) as (keyof typeof LIMITS)[]).every((k) => typeof m[k] === "number" && m[k] >= LIMITS[k][0] && m[k] <= LIMITS[k][1])
    && Number.isInteger(m.columns)
    && colour(m.paper) && colour(m.ink) && colour(m.logoColour)
    && Array.isArray(m.order) && new Set(m.order).size === m.order.length && m.order.every((i) => Number.isInteger(i) && i >= 0 && i < TOYS)
    && Array.isArray(m.sizes) && m.sizes.length === TOYS && m.sizes.every((s) => s === 1 || s === 2 || s === 3);
}

type Size = { w: number; h: number };

/** How much to shrink the page so all of it shows. Past 60% of the way down, it scrolls instead. */
export function fit(frame: Size, page: Size): number {
  const wide = Math.min(1, frame.w / page.w) || 1;
  const tall = page.h ? frame.h / page.h : 1;
  return Math.max(wide * 0.6, Math.min(wide, tall));
}
