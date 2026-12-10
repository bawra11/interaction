export type Dish = { name: string; /** One price, or half and full. */ price: number[]; veg: boolean };
export type Section = { name: string; items: Dish[] };
export const LOOKS = ["dhaba", "fine", "adda", "startup"] as const;
export type Look = (typeof LOOKS)[number];
export type Shared = { name: string; text: string; look: Look };
export const LONGEST = 6000;

export const SAMPLE = `STARTERS!!!
chicken lolipop - Rs.180/-
paneer tikka........160
veg pakora 90

MAIN COURSE
mutton biryani 160/280
chicken biryani - Rs.250/-
dal fry 110
butter naan 45

cold drinks etc
lassi 70
masala chai 20

SWEET
Gulab jamun (2 pc) 60`;

const MEAT = [
  ..."chicken|mutton|lamb|goat|beef|pork|bacon|sausage|salami|pepperoni|fish|prawns?|shrimps?|crab|squid|tuna|salmon|eggs?|omelett?e|anda|ande|keema|kheema|qeema|gosht|murgh?|mangsho|haleem|nihari|maach|machh?|chingri|ilish|hilsa|rohu|rui|katla|pabda|pomfret|surmai|bhetki|betki|dim|meat|non[- ]?veg".split("|").map((w) => new RegExp(`\\b${w}\\b`, "i")),
  /চিকেন|মুরগি|মাটন|খাসি|মাংস|মাছ|ইলিশ|চিংড়ি|ডিম|কাঁকড়া|ভেটকি/, /चिकन|मुर्ग|मटन|मछली|अंडा|गोश्त|झींगा/,
];

const RUPEE = String.raw`(?:rs\.?|inr|₹|৳)?\s*`;
const AMOUNT = String.raw`(\d[\d,]*(?:\.\d{1,2})?)`;
const AFTER = String.raw`\s*(?:/-|/=|-/|rs\.?|₹|৳)?`;
const JOIN = String.raw`[\s.…:=|~_*–-]*`;
const HALF = String.raw`(?:half|h)?[\s:.-]*`, FULL = String.raw`(?:full|f)?[\s:.-]*`;
const TWO = new RegExp(`^(.+?)${JOIN}\\b${HALF}${RUPEE}${AMOUNT}${AFTER}[\\s/|-]+${FULL}${RUPEE}${AMOUNT}${AFTER}$`, "i");
const ONE = new RegExp(`^(.+?)${JOIN}${RUPEE}${AMOUNT}${AFTER}$`, "i");

const BARE = new RegExp(`^${RUPEE}${AMOUNT}${AFTER}$`, "i");

/** Bengali and Hindi digits become ordinary ones. */
const digits = (s: string) => s.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x9e6)).replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966));
const number = (s: string) => Number(s.replace(/,/g, ""));
const tidy = (s: string) => s.replace(/^[\s.…:=|~_*#•·>–-]+|[\s.…:=|~_*#!–-]+$/g, "").replace(/\s+/g, " ");
/** SHOUTING and whispering both become Ordinary Words. Anything mixed was probably meant. */
const calm = (s: string) => (s === s.toLowerCase() || s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s(/&-])(\p{L})/gu, (_, gap, letter) => gap + letter.toUpperCase()) : s);

function dish(rawName: string, price: number[]): Dish {
  const said = rawName.match(/\((veg|v|non[- ]?veg|nv)\)/i);
  const name = tidy(said ? rawName.replace(said[0], " ") : rawName);
  const veg = said ? /^v/i.test(said[1]) : !MEAT.some((m) => m.test(name));
  return { name: calm(name), price, veg };
}

export function parseMenu(text: string): { sections: Section[] } {
  const sections: Section[] = [{ name: "", items: [] }];
  for (const raw of text.split("\n")) {
    const line = digits(raw).replace(/([\s.…_~=*-])[\s.…_~=*-]{2,}/g, " - ").slice(0, 160).trim().replace(/^\d+[.)]\s+/, "").replace(/^[•*·>-]+\s*/, "").replace(/[.…]+$/, "").trim();
    const bare = line.match(BARE), above = sections[sections.length - 1];
    if (bare) {
      if (above.name && !above.items.length) { sections.pop(); sections[sections.length - 1].items.push(dish(above.name, [number(bare[1])])); }
      continue;
    }
    if (!/\p{L}/u.test(line)) continue;
    const here = above.items;
    const two = line.match(TWO), one = line.match(ONE);
    if (two && tidy(two[1]) && number(two[2]) < number(two[3]) && two[2] !== "65") here.push(dish(two[1], [number(two[2]), number(two[3])]));
    else if (two && two[2] === "65") here.push(dish(`${two[1]} 65`, [number(two[3])]));
    else if (one && tidy(one[1])) here.push(dish(one[1], [number(one[2])]));
    else sections.push({ name: calm(tidy(line)), items: [] });
  }
  return { sections: sections.filter((s) => s.items.length) };
}

export function isShared(x: unknown): x is Shared {
  const s = x as Shared | null;
  return !!s && typeof s.name === "string" && s.name.length <= 80 && typeof s.text === "string" && s.text.length <= LONGEST && LOOKS.includes(s.look);
}
