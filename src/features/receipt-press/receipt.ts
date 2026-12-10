export type Item = { name: string; price: string };
export type Receipt = {
  title: string; tagline: string; items: Item[]; footer: string; qr: string;
  /** Pen strokes, each a list of x, y, x, y, on a 384 x 180 pad. */
  drawing: number[][];
  show: { items: boolean; total: boolean; drawing: boolean; qr: boolean };
  /** Text size and paper width in dots: 384 is 58 mm paper, 576 is 80 mm. */
  size: number; paper: 384 | 576;
};

export const SAMPLE: Receipt = {
  title: "The Ego Shop", tagline: "Est. whenever I felt like it",
  items: [
    { name: "One bullshit opinion", price: "4000" },
    { name: "Rounded corners, set of 40", price: "1200" },
    { name: "Logo, made bigger", price: "900" },
    { name: "Advice you'll ignore", price: "free" },
  ],
  footer: "No refunds. No apologies.", qr: "https://www.instagram.com/bawra11/",
  drawing: [[132, 96, 140, 60, 170, 36, 210, 34, 244, 58, 254, 96, 240, 134, 204, 152, 166, 146, 140, 124, 132, 96], [172, 72, 172, 92], [214, 70, 214, 90], [166, 112, 184, 126, 208, 126, 224, 108]],
  show: { items: true, total: true, drawing: true, qr: true },
  size: 1, paper: 384,
};

/** The first number in what they typed, or null if it isn't a price. */
export function priceOf(text: string): number | null {
  const m = text.replace(/,/g, "").match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}
export const total = (items: Item[]) => Math.round(items.reduce((n, i) => n + (priceOf(i.price) ?? 0), 0) * 100) / 100;

export function money(n: number): string {
  const shown = Math.abs(n).toLocaleString("en-IN", Number.isInteger(n) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${n < 0 ? "-" : ""}₹${shown}`;
}

export function judge(n: number): string {
  if (n < 0) return "I owe you? Frame this receipt.";
  if (n === 0) return "Free. Like your exposure.";
  if (n < 100) return "That's not a bill. That's a tip.";
  if (n < 1000) return "Respectable. Barely.";
  if (n < 10000) return "That was somebody's rent.";
  if (n < 100000) return "Does your accountant know?";
  return "Blink twice if you need help.";
}

/** Breaks text into lines no wider than `width`. A word too long for a line is cut between letters, never inside one. */
export function wrap(text: string, width: number, measure: (s: string) => number): string[] {
  const lines: string[] = [];
  for (const part of text.split("\n")) {
    let line = "";
    for (const word of part.split(" ")) {
      const longer = line ? `${line} ${word}` : word;
      if (measure(longer) <= width) { line = longer; continue; }
      if (line) lines.push(line);
      line = word;
      if (measure(word) > width) {
        line = "";
        for (const { segment } of new Intl.Segmenter().segment(word)) {
          if (line && measure(line + segment) > width) { lines.push(line); line = ""; }
          line += segment;
        }
      }
    }
    lines.push(line);
  }
  return lines;
}
