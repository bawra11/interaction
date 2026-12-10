export type Demo = { slug: string; name: string; hook: string; colour: string; ready: boolean };

/** Every toy on the Play shelf. `ready` turns on when the demo works end to end. */
export const DEMOS: Demo[] = [
  { slug: "kitchen-rush", name: "Kitchen Rush", hook: "Survive 90 seconds of Friday night.", colour: "#ff7a1a", ready: false },
  { slug: "taste-test", name: "Taste Test", hook: "Swipe 11 dishes. Get judged.", colour: "#f45b8c", ready: false },
  { slug: "pretty-menu", name: "Ugly Menu, Pretty Menu", hook: "Paste your sad price list. Get a menu.", colour: "#14a06f", ready: false },
  { slug: "ruin-my-design", name: "Ruin My Design", hook: "Everybody thinks they can design. Prove it.", colour: "#7a5cff", ready: false },
  { slug: "receipt-press", name: "Receipt Press", hook: "Print nonsense on a real receipt printer.", colour: "#f9c80e", ready: false },
  { slug: "overnight-success", name: "Overnight Success", hook: "A film poster, starring you. You're welcome.", colour: "#d7263d", ready: false },
  { slug: "shaadi-seating", name: "Shaadi Seating", hook: "24 guests, 24 grudges, 4 tables.", colour: "#e0457b", ready: false },
  { slug: "roast", name: "Roast as a Service", hook: "An API that insults your startup idea.", colour: "#2b3a8f", ready: false },
];
