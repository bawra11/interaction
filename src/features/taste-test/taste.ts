/** A very small recommender. Every number it uses can be shown to the visitor. */
export const TRAITS = ["spice", "sweet", "comfort", "adventure", "crunch", "meat"] as const;
export type Trait = (typeof TRAITS)[number];
type Taste = readonly [number, number, number, number, number, number];

export const DISHES: { id: string; name: string; line: string; taste: Taste }[] = [
  { id: "phuchka", name: "Phuchka", line: "Structurally unsound. That's the whole idea.", taste: [0.8, 0.1, 0.2, 0.2, 1, 0] },
  { id: "curdrice", name: "Curd rice", line: "Beige. Cold. Perfect.", taste: [0, 0.1, 1, 0, 0, 0] },
  { id: "jolokia", name: "Bhut jolokia pickle", line: "A pickle people describe in the past tense.", taste: [1, 0, 0, 0.8, 0, 0] },
  { id: "jamun", name: "Gulab jamun", line: "Nobody in history has eaten exactly one.", taste: [0, 1, 0.6, 0, 0, 0] },
  { id: "fishhead", name: "Fish head curry", line: "The only dish that maintains eye contact.", taste: [0.4, 0, 0.1, 1, 0, 1] },
  { id: "jhalmuri", name: "Jhal muri", line: "Served in yesterday's news, which it improves.", taste: [0.6, 0, 0.1, 0, 1, 0] },
  { id: "paneer", name: "Paneer butter masala", line: "For when the table couldn't agree, and didn't.", taste: [0.2, 0.4, 1, 0, 0, 0] },
  { id: "sushi", name: "Sushi", line: "Fish, in draft.", taste: [0, 0.1, 0, 1, 0, 0.6] },
  { id: "biryani", name: "Mutton biryani", line: "With the potato. This isn't a discussion.", taste: [0.5, 0, 0.6, 0, 0, 1] },
  { id: "pizza", name: "Pineapple pizza", line: "Fruit, finally given a chance to disappoint.", taste: [0, 0.7, 0.3, 0.6, 0.3, 0] },
  { id: "karela", name: "Karela chips", line: "Bitter, but good for you. See also: feedback.", taste: [0.1, 0, 0, 0.6, 0.9, 0] },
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
  toddler: { name: "The Fussy Toddler", line: "You said no to nearly everything, which is also how I run meetings." },
  buffet: { name: "The Buffet Bandit", line: "You treat a buffet as a legal loophole. Restaurants have held meetings about you." },
  diplomat: { name: "The Diplomat", line: "A bit of everything, in moderation, offending no one. You'd do well on a panel." },
  spice: { name: "The Fire Hazard", line: "You order pain, and then you tip it." },
  sweet: { name: "Dessert First", line: "You read a menu like a thriller: last page first." },
  comfort: { name: "The Safe Bet", line: "You studied all nine pages and ordered the paneer. Research matters." },
  adventure: { name: "The Food Vlogger", line: "You'd eat it if it were illegal. You'd mention it if it weren't." },
  crunch: { name: "The Cinema Menace", line: "Four rows know what you're eating. Two of them know the brand." },
  meat: { name: "The Apex Predator", line: "You consider the salad a strongly worded suggestion." },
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
