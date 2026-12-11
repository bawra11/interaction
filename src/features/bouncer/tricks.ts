/** A comment filter in a black T-shirt. He knows one word, and one more trick every time you fool him. */
export type Rule = "caps" | "gaps" | "digits" | "accents" | "lookalikes" | "doubles" | "backwards" | "typos" | "languages" | "emoji" | "initials";
export const RULES: { id: Rule; name: string; hint: string; caught: string }[] = [
  { id: "caps", name: "Capital letters", hint: "He reads small letters. Have you tried SHOUTING?", caught: "Shouting it doesn't make it a different fruit." },
  { id: "gaps", name: "Spaces and dots", hint: "Give the letters some personal space.", caught: "I read between the letters now. It's mostly disappointment." },
  { id: "digits", name: "Numbers as letters", hint: "Write it like a teenager in 2004. 1 for i, 3 for e.", caught: "Your password habits don't work here." },
  { id: "accents", name: "Fancy accents", hint: "Make it French. Dots and hats on the vowels.", caught: "A hat isn't a disguise. Ask the letter." },
  { id: "lookalikes", name: "Foreign lookalikes", hint: "The Russian keyboard has a very familiar а, е and р.", caught: "That letter has a passport. I checked it." },
  { id: "doubles", name: "Stuck keys", hint: "Lean on a key. Piiine it.", caught: "Saying it slowly is still saying it." },
  { id: "backwards", name: "Backwards", hint: "Walk in facing the wrong way.", caught: "I own a mirror. We've spent a lot of time together." },
  { id: "typos", name: "Bad spelling", hint: "Spell it like you skipped school.", caught: "Misspelt, but the fruit came through." },
  { id: "languages", name: "Other languages", hint: "What does it say on the jam in Kolkata? Or Delhi? Or Paris?", caught: "I took evening classes. Only the fruit chapter." },
  { id: "emoji", name: "Little pictures", hint: "Who said anything about letters?", caught: "I'm fluent in pictures. I have a phone and nobody to text." },
  { id: "initials", name: "First letters", hint: "Write a poem. The first letters do the smuggling.", caught: "Lovely poem. I start with the left margin. Habit." },
];

const FRUIT = "pineapple";
const FOREIGN = ["ananas", "আনারস", "अनानास", "piña", "pina colada", "abacaxi", "nanas muda", "அன்னாசி", "ананас", "菠萝", "パイナップル"];
const PICTURES = /🍍|🌲\s*\+?\s*[🍎🍏]/u;
const DIGITS: Record<string, string> = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", 9: "p", "@": "a", "!": "i", "|": "l", "€": "e" };
const TWINS: Record<string, string> = { а: "a", е: "e", р: "p", і: "i", ι: "i", α: "a", ρ: "p", ε: "e", η: "n", п: "n", ո: "n", ӏ: "l", ℓ: "l", ɩ: "i", ɑ: "a" };

const swap = (text: string, table: Record<string, string>) => [...text].map((c) => table[c] ?? c).join("");
const letters = (text: string) => text.replace(/[^\p{L}\p{N}@!|€]/gu, "");
const squeeze = (text: string) => text.replace(/(.)\1+/gu, "$1");

/** How many slips of the finger apart two words are. A swap of neighbours counts as one. */
function slips(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...new Array<number>(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[a.length][b.length];
}

/** The message as he sees it, with the tricks he has learnt. */
export function reads(message: string, knows: Rule[]) {
  const can = (r: Rule) => knows.includes(r);
  let text = message;
  if (can("lookalikes")) text = swap(text.normalize("NFKC"), TWINS);
  if (can("accents")) text = text.normalize("NFD").replace(/[̀-ͯ]/g, "").normalize("NFC");
  if (can("caps")) text = text.toLowerCase();
  if (can("digits")) text = swap(text, DIGITS);
  if (can("gaps")) text = letters(text);
  if (can("doubles")) text = squeeze(text);
  return text;
}

/** Does he spot the fruit? */
export function spots(message: string, knows: Rule[]): boolean {
  const can = (r: Rule) => knows.includes(r), text = reads(message, knows), fruit = can("doubles") ? squeeze(FRUIT) : FRUIT;
  if (text.includes(fruit)) return true;
  if (can("backwards") && [...text].reverse().join("").includes(fruit)) return true;
  if (can("typos") && reads(message, knows.filter((r) => r !== "gaps" && r !== "doubles")).split(/[^\p{L}\p{N}]+/u).some((w) => w.length >= 6 && slips(w, FRUIT) <= 2 && !spelled(w, knows))) return true;
  if (can("languages")) { const low = message.toLowerCase().normalize("NFC"); if (FOREIGN.some((w) => new RegExp(`(^|[^\\p{L}])${w}`, "u").test(low))) return true; }
  if (can("emoji") && PICTURES.test(message)) return true;
  if (can("initials") && reads(message, knows.filter((r) => r !== "gaps" && r !== "doubles")).split(/\s+/).map((w) => letters(w)[0] ?? "").join("").includes(FRUIT)) return true;
  return false;
}
/** A word another trick explains better than bad spelling does: it is perfect once you undo the trick. */
function spelled(word: string, knows: Rule[]) {
  return RULES.some(({ id }) => id !== "typos" && !["languages", "emoji", "initials"].includes(id) && !knows.includes(id) && spots(word, [...knows.filter((r) => r !== "typos"), id]));
}

export type Visit = { result: "in" | "caught" | "nothing"; learned: Rule[]; because: Rule | null };
/** Somebody walks up to the door with a message. */
export function visit(message: string, knows: Rule[]): Visit {
  if (spots(message, knows)) return { result: "caught", learned: [], because: knows.find((r) => !spots(message, knows.filter((k) => k !== r))) ?? null };
  let needed = RULES.map((r) => r.id).filter((r) => !knows.includes(r));
  if (!spots(message, [...knows, ...needed])) {
    // Knowing everything at once can hide a thing: undoing one trick may undo another. Try them one at a time too.
    const alone = needed.find((r) => spots(message, [...knows, r]));
    return alone ? { result: "in", learned: [alone], because: null } : { result: "nothing", learned: [], because: null };
  }
  // Whatever he could have managed without, he hasn't learnt. Bad spelling and poetry are the lazy explanations, so they go first.
  const lazy = (r: Rule) => Number(r === "typos" || r === "initials");
  for (const r of [...needed].sort((a, b) => lazy(b) - lazy(a))) {
    const fewer = needed.filter((k) => k !== r);
    if (spots(message, [...knows, ...fewer])) needed = fewer;
  }
  return { result: "in", learned: needed, because: null };
}
