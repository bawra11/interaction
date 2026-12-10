/** How far somebody has strayed from good taste. Mine. */
export type Mess = {
  columns: number; split: number; logo: number; text: number; round: number; gap: number;
  paper: string; ink: string; logoColour: string;
  /** Toys on show, in order. A toy that isn't here has been hidden. */
  order: number[];
  /** How many columns each toy takes. */
  sizes: number[];
};

const TOYS = 8;
export const LIMITS = { columns: [1, 11, 1], split: [10, 80, 1], logo: [1, 99, 1], text: [0.5, 3, 0.05], round: [0, 60, 1], gap: [0, 80, 1] } as const;

export const GOOD: Mess = {
  columns: 4, split: 26, logo: 1, text: 1, round: 4, gap: 20,
  paper: "#f7f9fc", ink: "#16205c", logoColour: "#d7263d",
  order: [0, 1, 2, 3, 4, 5, 6, 7], sizes: [1, 1, 1, 1, 1, 1, 1, 1],
};

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const brightness = (hex: string) => {
  const [r, g, b] = rgb(hex).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export function contrast(a: string, b: string): number {
  const [x, y] = [brightness(a), brightness(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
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
    score === 100 ? "My taste. Untouched. Keep your hands where I can see them."
    : score >= 85 ? "A small crime. The police won't come."
    : score >= 65 ? "Approved by a committee."
    : score >= 45 ? "Your nephew knows Photoshop, doesn't he?"
    : score >= 20 ? "PowerPoint, 2003, with sound effects."
    : score > 0 ? "I showed this to a designer. They opened a bakery."
    : "Zero. You found the floor and dug.";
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
