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

/** The biggest size at which the text fits in `lines` lines without breaking a word. */
export function fit(text: string, width: number, lines: number, max: number, min: number, measure: (s: string, size: number) => number): { size: number; lines: string[] } {
  for (let size = max; size >= min; size -= 2) {
    const tried = wrap(text, width, (s) => measure(s, size));
    if (tried.length <= lines && text.split(/\s/).every((w) => measure(w, size) <= width)) return { size, lines: tried };
  }
  return { size: min, lines: wrap(text, width, (s) => measure(s, min)) };
}
