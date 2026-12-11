export type Demo = { slug: string; name: string; hook: string; colour: string; ready: boolean };

/** Every toy on the Play shelf. `ready` turns on when the demo works end to end. */
export const DEMOS: Demo[] = [
  { slug: "kitchen-rush", name: "Kitchen Rush", hook: "Run a kitchen for 90 seconds. Tip better forever.", colour: "#ff7a1a", ready: true },
  { slug: "taste-test", name: "Taste Test", hook: "Swipe eleven dishes. It's astrology, with maths.", colour: "#f45b8c", ready: true },
  { slug: "pretty-menu", name: "Ugly Menu, Pretty Menu", hook: "Paste a price list. Same dal, forty rupees more.", colour: "#14a06f", ready: true },
  { slug: "ruin-my-design", name: "Ruin My Design", hook: "Be the client for once. I'll keep score.", colour: "#7a5cff", ready: true },
  { slug: "receipt-press", name: "Receipt Press", hook: "Real paper, real printer, nothing of value.", colour: "#f9c80e", ready: true },
  { slug: "overnight-success", name: "Overnight Success", hook: "Your face on a film poster. Acting comes later.", colour: "#d7263d", ready: true },
  { slug: "shaadi-seating", name: "Shaadi Seating", hook: "Seat 24 guests, all invited out of politeness.", colour: "#e0457b", ready: true },
  { slug: "roast", name: "Roast as a Service", hook: "Pitch me. I'll be as honest as your friends weren't.", colour: "#2b3a8f", ready: true },
  { slug: "bouncer", name: "Sneak Past My Bouncer", hook: "Get one fruit past him. Each trick works once. He keeps notes.", colour: "#12b3c4", ready: true },
  { slug: "biryani", name: "What Your Biryani Costs", hook: "Find out who really earns from your biryani. It's not you.", colour: "#b98a1d", ready: true },
  { slug: "candy-shop", name: "The Candy Shop", hook: "Eleven tiny animations, no business value. My best work.", colour: "#ff9ccb", ready: true },
];
