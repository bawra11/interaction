/** A very small recommender. Every number it uses can be shown to the visitor. */
export const TRAITS = ["spice", "sweet", "comfort", "adventure", "crunch", "meat"] as const;
export type Trait = (typeof TRAITS)[number];
type Taste = readonly [number, number, number, number, number, number];

export const DISHES: { id: string; name: string; line: string; taste: Taste }[] = [
  { id: "phuchka", name: "Phuchka", line: "Explodes in your mouth. Sometimes again later.", taste: [0.8, 0.1, 0.2, 0.2, 1, 0] },
  { id: "curdrice", name: "Curd rice", line: "Beige. Cold. Perfect.", taste: [0, 0.1, 1, 0, 0, 0] },
  { id: "jolokia", name: "Bhut jolokia pickle", line: "One drop. Sign this waiver.", taste: [1, 0, 0, 0.8, 0, 0] },
  { id: "jamun", name: "Gulab jamun", line: "Warm, round, and worth the belt hole.", taste: [0, 1, 0.6, 0, 0, 0] },
  { id: "fishhead", name: "Fish head curry", line: "It's looking at you. Look back.", taste: [0.4, 0, 0.1, 1, 0, 1] },
  { id: "jhalmuri", name: "Jhal muri", line: "Dinner, in a newspaper cone.", taste: [0.6, 0, 0.1, 0, 1, 0] },
  { id: "paneer", name: "Paneer butter masala", line: "The national anthem of indecision.", taste: [0.2, 0.4, 1, 0, 0, 0] },
  { id: "sushi", name: "Sushi", line: "Raw fish. No gravy. Trust issues.", taste: [0, 0.1, 0, 1, 0, 0.6] },
  { id: "biryani", name: "Mutton biryani", line: "With the potato. Always with the potato.", taste: [0.5, 0, 0.6, 0, 0, 1] },
  { id: "pizza", name: "Pineapple pizza", line: "Somewhere, an Italian just sat up.", taste: [0, 0.7, 0.3, 0.6, 0.3, 0] },
  { id: "karela", name: "Karela chips", line: "Bitter, like my code reviews. But crunchy.", taste: [0.1, 0, 0, 0.6, 0.9, 0] },
];

const MENU: { name: string; taste: Taste }[] = [
  { name: "Kosha mangsho", taste: [0.6, 0, 0.5, 0.1, 0, 1] },
  { name: "Rasmalai", taste: [0, 1, 0.7, 0.1, 0, 0] },
  { name: "Papaya salad, Thai hot", taste: [0.9, 0.2, 0, 0.7, 0.6, 0] },
  { name: "Khichdi and papad", taste: [0.1, 0, 1, 0, 0.3, 0] },
  { name: "Churros", taste: [0, 0.9, 0.2, 0.2, 0.6, 0] },
  { name: "Takoyaki", taste: [0.1, 0.1, 0, 1, 0.1, 0.6] },
  { name: "Chilli chocolate", taste: [0.6, 0.9, 0, 0.5, 0, 0] },
  { name: "Masala peanuts", taste: [0.6, 0, 0.2, 0, 1, 0] },
  { name: "Fish fry, Kolkata style", taste: [0.2, 0, 0.4, 0, 0.8, 0.8] },
  { name: "Durian", taste: [0, 0.5, 0, 1, 0, 0] },
  { name: "Chicken 65", taste: [0.9, 0, 0.1, 0, 0.5, 0.8] },
  { name: "Dal makhani", taste: [0.2, 0.1, 1, 0, 0, 0] },
];

export const PERSONALITIES: Record<string, { name: string; line: string }> = {
  hunger: { name: "The Hunger Strike", line: "You refused eleven dishes. Somewhere, a grandmother felt it." },
  dustbin: { name: "The Bottomless Pit", line: "You ate everything, including the question." },
  toddler: { name: "The Fussy Toddler", line: "Two bites and a tantrum. Shall I do the aeroplane with the spoon?" },
  buffet: { name: "The Buffet Bandit", line: "You pay once and leave in a van. Restaurants have your photo." },
  diplomat: { name: "The Diplomat", line: "You like a bit of everything and stand for nothing. Have you considered middle management?" },
  spice: { name: "The Fire Hazard", line: "You don't taste food. You survive it." },
  sweet: { name: "Dessert First", line: "You open the menu from the back. Your dentist opens champagne." },
  comfort: { name: "The Safe Bet", line: "You read a nine-page menu and ordered paneer. Again." },
  adventure: { name: "The Food Vlogger", line: "You'll eat anything, as long as somebody is filming." },
  crunch: { name: "The Cinema Menace", line: "Everyone within four rows knows what you're eating." },
  meat: { name: "The Apex Predator", line: "The salad was decoration. You ate around it." },
};

export const isAnswers = (x: unknown): x is boolean[] => Array.isArray(x) && x.length === DISHES.length && x.every((v) => typeof v === "boolean");

/** For each side of the shape: of all the spice on offer, how much did you say yes to? */
export function profile(answers: boolean[]): number[] {
  return TRAITS.map((_, t) => {
    const total = DISHES.reduce((n, d) => n + d.taste[t], 0);
    const eaten = DISHES.reduce((n, d, i) => n + (answers[i] ? d.taste[t] : 0), 0);
    return Math.min(1, total - eaten < 1e-9 ? 1 : eaten / total);
  });
}

export function match(a: boolean[], b: boolean[]): number {
  return Math.round((a.filter((x, i) => x === b[i]).length / a.length) * 100);
}

export function verdict(answers: boolean[]): keyof typeof PERSONALITIES {
  const eaten = answers.filter(Boolean).length;
  if (eaten === 0) return "hunger";
  if (eaten === answers.length) return "dustbin";
  if (eaten <= 2) return "toddler";
  if (eaten >= 9) return "buffet";
  const p = profile(answers), top = Math.max(...p);
  if (top - Math.min(...p) < 0.36) return "diplomat";
  return TRAITS[p.indexOf(top)];
}

/** What you want is your shape, measured from its own average: above is a craving, below is a warning. */
export function workings(answers: boolean[], name: string): { trait: Trait; want: number; has: number }[] {
  const p = profile(answers), mean = p.reduce((a, b) => a + b, 0) / p.length;
  const dish = MENU.find((m) => m.name === name)!;
  return TRAITS.map((trait, t) => ({ trait, want: p[t] - mean, has: dish.taste[t] }));
}

export function recommend(answers: boolean[]): { name: string; score: number; because: [Trait, Trait] }[] {
  return MENU.map(({ name }) => {
    const w = workings(answers, name);
    const best = [...w].sort((x, y) => y.want * y.has - x.want * x.has || y.has - x.has);
    return { name, score: w.reduce((n, x) => n + x.want * x.has, 0), because: [best[0].trait, best[1].trait] as [Trait, Trait] };
  }).sort((a, b) => b.score - a.score).slice(0, 3);
}
