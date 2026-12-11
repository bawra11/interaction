export type Piece = { text: string; loud?: boolean; number?: boolean };

/** baWra's name, cut up for lettering: the b, the W and the r are the loud ones, and the number behind it stands on its own. */
export const pieces = (text: string): Piece[] =>
  text.split(/(baWra\d*)/).flatMap((t, i): Piece[] => (i % 2 ? [...["b", "a", "Wr", "a"].map((x) => ({ text: x, loud: x !== "a" })), { text: t.slice(5), number: t.length > 5 }] : [{ text: t }]));

/** A name, and the number it ends with, if any. */
export const nameParts = (name: string): [string, string] => { const [, word, number] = /^(.*?)(\d*)$/s.exec(name)!; return [word, number]; };
