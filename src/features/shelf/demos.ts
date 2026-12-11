export type Demo = { slug: string; name: string; hook: string; colour: string; ready: boolean };

/** Every toy on the Play shelf. `ready` turns on when the demo works end to end. */
export const DEMOS: Demo[] = [
  { slug: "kitchen-rush", name: "Kitchen Rush", hook: "Survive 90 seconds of Friday night.", colour: "#ff7a1a", ready: true },
  { slug: "taste-test", name: "Taste Test", hook: "Swipe 11 dishes. Get judged.", colour: "#f45b8c", ready: true },
  { slug: "pretty-menu", name: "Ugly Menu, Pretty Menu", hook: "Paste your sad price list. Get a menu.", colour: "#14a06f", ready: true },
  { slug: "ruin-my-design", name: "Ruin My Design", hook: "Everybody thinks they can design. Prove it.", colour: "#7a5cff", ready: true },
  { slug: "receipt-press", name: "Receipt Press", hook: "Print nonsense on a real receipt printer.", colour: "#f9c80e", ready: true },
  { slug: "overnight-success", name: "Overnight Success", hook: "A film poster, starring you. You're welcome.", colour: "#d7263d", ready: true },
  { slug: "shaadi-seating", name: "Shaadi Seating", hook: "24 guests, 24 grudges, 4 tables.", colour: "#e0457b", ready: true },
  { slug: "roast", name: "Roast as a Service", hook: "An API that insults your startup idea.", colour: "#2b3a8f", ready: true },
  { slug: "bouncer", name: "Sneak Past My Bouncer", hook: "Smuggle a pineapple into my comments. He learns.", colour: "#12b3c4", ready: true },
  { slug: "biryani", name: "What Your Biryani Costs", hook: "Move the price. Watch your profit cry.", colour: "#b98a1d", ready: true },
  { slug: "candy-shop", name: "The Candy Shop", hook: "Eleven tiny animations. Lick responsibly.", colour: "#ff9ccb", ready: true },
];
