/** The rules of Kitchen Rush. No screen, no clock of its own: give it a game and some seconds, get the next game. */
export const DISHES: Record<string, { name: string; seconds: number; colour: string }> = {
  chai: { name: "Cutting chai", seconds: 3, colour: "#b5651d" },
  naan: { name: "Butter naan", seconds: 4, colour: "#f0b64a" },
  roll: { name: "Egg roll", seconds: 4, colour: "#d98e2b" },
  momo: { name: "Momos", seconds: 5, colour: "#e8ddd0" },
  dosa: { name: "Masala dosa", seconds: 5, colour: "#c77a1e" },
  paneer: { name: "Paneer tikka", seconds: 6, colour: "#e2502b" },
  biryani: { name: "Biryani", seconds: 7, colour: "#e5c23c" },
};

/** Seconds between customers, dishes each, seconds of patience, seconds between disasters, and the most customers at once. */
export const LEVELS = [
  { name: "Tuesday Lunch", every: 10, size: [1, 2], patience: 60, chaos: Infinity, most: 3 },
  { name: "Friday Night", every: 6, size: [1, 3], patience: 45, chaos: 28, most: 5 },
  { name: "Valentine's Day During the IPL Final", every: 4.6, size: [1, 3], patience: 38, chaos: 18, most: 7 },
] as const;

export const CHAOS: Record<string, { say: string; seconds?: number; taps?: number }> = {
  printer: { say: "The printer jammed. Hit it.", taps: 4 },
  table11: { say: "Table 11 has had a thought.", seconds: 3 },
  paneer: { say: "Out of paneer. The nation is watching.", seconds: 9 },
  power: { say: "Power cut. Very atmospheric. Nothing cooks.", seconds: 5 },
  critic: { say: "A food critic. Triple points. Nobody act natural.", seconds: 3 },
};

export const BURNERS = 4;
export const SECONDS = 90;
export const BURNS_AFTER = 10;
const MAX_TICKETS = 10;

export type Item = { dish: string; state: "raw" | "cooking" | "ready" | "plated" };
export type Ticket = { id: number; from: string; items: Item[]; left: number; limit: number; worth: number };
export type Burner = { dish: string; left: number; total: number; burn: number };
export type Game = {
  level: number; dice: number; clock: number; score: number; streak: number; lives: number; sent: number; burnt: number; batched: number;
  nextId: number; nextTicket: number; nextChaos: number; jammed: number;
  tickets: Ticket[]; burners: (Burner | null)[];
  /** Which items sit on which burner, as [burner, ticket id, item]. */
  pans: [number, number, number][];
  chaos: { id: string; left: number; taps: number } | null;
  over: null | "time" | "angry";
  /** Until the first ticket is sent, nothing runs out: there is time to find out how it works. */
  lesson: boolean;
};
export type Action =
  | { type: "cook"; ticket: number; item: number }
  | { type: "cookAll"; dish: string }
  | { type: "plate"; burner: number }
  | { type: "order"; from: string; dishes: string[] }
  | { type: "fix" };

/** Seeded dice, so a game can be replayed exactly. */
function roll(g: Game): number {
  g.dice = (g.dice + 0x6d2b79f5) | 0;
  let t = Math.imul(g.dice ^ (g.dice >>> 15), 1 | g.dice);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = <T>(g: Game, list: readonly T[]) => list[Math.floor(roll(g) * list.length)];

export function newGame(level: number, seed: number): Game {
  const g: Game = {
    level, dice: seed, clock: SECONDS, score: 0, streak: 0, lives: 3, sent: 0, burnt: 0, batched: 0,
    nextId: 1, nextTicket: 0.4, nextChaos: LEVELS[level].chaos, jammed: 0,
    tickets: [], burners: Array(BURNERS).fill(null), pans: [], chaos: null, over: null, lesson: level === 0,
  };
  if (g.lesson) addTicket(g, "Table 1", ["naan"]);
  return g;
}

function addTicket(g: Game, from: string, dishes: string[], worth = 1, patience: number = LEVELS[g.level].patience) {
  g.tickets.push({ id: g.nextId++, from, items: dishes.map((dish) => ({ dish, state: "raw" })), left: patience, limit: patience, worth });
}
function randomTicket(g: Game) {
  const [lo, hi] = LEVELS[g.level].size, n = lo + Math.floor(roll(g) * (hi - lo + 1));
  const from = pick(g, ["Table", "Table", "Takeaway", "Delivery"]);
  addTicket(g, from === "Table" ? `Table ${1 + Math.floor(roll(g) * 12)}` : from, Array.from({ length: n }, () => (roll(g) < 0.5 ? pick(g, ["naan", "chai"]) : pick(g, Object.keys(DISHES)))));
}
const itemAt = (g: Game, ticket: number, item: number) => g.tickets.find((t) => t.id === ticket)?.items[item];
function clearBurner(g: Game, burner: number, state: Item["state"]) {
  for (const [b, t, i] of g.pans) if (b === burner) { const x = itemAt(g, t, i); if (x) x.state = state; }
  g.pans = g.pans.filter(([b]) => b !== burner);
  g.burners[burner] = null;
}
function light(g: Game, dish: string, items: [number, number][]) {
  const burner = g.burners.indexOf(null);
  if (burner < 0 || !items.length || (dish === "paneer" && g.chaos?.id === "paneer")) return;
  g.burners[burner] = { dish, left: DISHES[dish].seconds, total: DISHES[dish].seconds, burn: BURNS_AFTER };
  for (const [t, i] of items) { g.pans.push([burner, t, i]); itemAt(g, t, i)!.state = "cooking"; }
  if (items.length > 1) g.batched += items.length - 1;
}

export function startChaos(now: Game, id: string): Game {
  const g = structuredClone(now);
  g.chaos = { id, left: CHAOS[id].seconds ?? Infinity, taps: 0 };
  if (id === "critic") addTicket(g, "The critic", [pick(g, Object.keys(DISHES)), pick(g, Object.keys(DISHES))], 3, LEVELS[g.level].patience * 0.6);
  if (id === "table11") {
    const raw = g.tickets.flatMap((t) => t.items).filter((i) => i.state === "raw");
    if (raw.length) { const item = pick(g, raw); item.dish = pick(g, Object.keys(DISHES).filter((d) => d !== item.dish)); }
  }
  return g;
}

function heat(g: Game, seconds: number, burns: boolean) {
  g.burners.forEach((b, i) => {
    if (!b) return;
    if (b.left > 0) {
      b.left -= seconds;
      if (b.left <= 0) { b.left = 0; for (const [p, t, k] of g.pans) if (p === i) { const x = itemAt(g, t, k); if (x) x.state = "ready"; } }
    } else if (burns && (b.burn -= seconds) <= 0) { clearBurner(g, i, "raw"); g.burnt += 1; g.streak = 0; }
  });
}

/** A ticket with nothing left to cook walks itself out of the door. */
function sendDone(g: Game) {
  for (const t of g.tickets.filter((x) => x.items.every((i) => i.state === "plated"))) {
    g.tickets = g.tickets.filter((x) => x !== t);
    g.streak += 1;
    g.sent += 1;
    g.score += Math.round((t.items.length * 10 + (t.left / t.limit) * 15 + Math.min(g.streak - 1, 5) * 3) * t.worth);
    if (g.lesson) { g.lesson = false; g.nextTicket = 1.5; }
  }
}

export function tick(now: Game, seconds: number): Game {
  if (now.over) return now;
  let g = structuredClone(now);

  if (g.lesson) { heat(g, seconds, false); return g; }

  g.clock -= seconds;
  if (g.clock <= 0) { g.clock = 0; g.over = "time"; return g; }

  if (g.chaos) {
    g.chaos.left -= seconds;
    if (g.chaos.left <= 0) g.chaos = null;
  }

  if (g.chaos?.id !== "power") heat(g, seconds, true);

  for (const t of g.tickets) t.left -= seconds;
  const gone = g.tickets.filter((t) => t.left <= 0);
  if (gone.length) {
    g.tickets = g.tickets.filter((t) => t.left > 0);
    const dead = new Set(gone.map((t) => t.id));
    g.pans = g.pans.filter(([, t]) => !dead.has(t));
    g.burners.forEach((b, i) => { if (b && !g.pans.some(([p]) => p === i)) g.burners[i] = null; });
    g.lives = Math.max(0, g.lives - gone.length);
    g.streak = 0;
    if (!g.lives) { g.over = "angry"; return g; }
  }

  const level = LEVELS[g.level];
  g.nextTicket -= seconds;
  if (!g.tickets.length && g.chaos?.id !== "printer") g.nextTicket = Math.min(g.nextTicket, 2);
  if (g.nextTicket <= 0) {
    g.nextTicket += level.every * (0.85 + 0.45 * (g.clock / SECONDS)); // gentle at first, busier towards the end
    if (g.chaos?.id === "printer") g.jammed += 1;
    else if (g.tickets.length < level.most) randomTicket(g);
  }
  g.nextChaos -= seconds;
  if (g.nextChaos <= 0) {
    g.nextChaos = LEVELS[g.level].chaos * (0.8 + roll(g) * 0.4);
    if (!g.chaos) g = startChaos(g, pick(g, Object.keys(CHAOS)));
  }
  return g;
}

export function act(now: Game, a: Action): Game {
  if (now.over) return now;
  const g = structuredClone(now);
  if (a.type === "cook") {
    const x = itemAt(g, a.ticket, a.item);
    if (x?.state === "raw") light(g, x.dish, [[a.ticket, a.item]]);
  } else if (a.type === "cookAll") {
    light(g, a.dish, g.tickets.flatMap((t) => t.items.flatMap((x, i): [number, number][] => (x.dish === a.dish && x.state === "raw" ? [[t.id, i]] : []))));
  } else if (a.type === "plate") {
    const b = g.burners[a.burner];
    if (b && b.left <= 0) { clearBurner(g, a.burner, "plated"); sendDone(g); }
  } else if (a.type === "order") {
    const dishes = a.dishes.filter((d) => d in DISHES).slice(0, 6);
    if (dishes.length && g.tickets.length < MAX_TICKETS) addTicket(g, a.from, dishes);
  } else if (a.type === "fix" && g.chaos?.id === "printer") {
    g.chaos.taps += 1;
    if (g.chaos.taps >= CHAOS.printer.taps!) {
      g.chaos = null;
      for (; g.jammed > 0; g.jammed--) if (g.tickets.length < MAX_TICKETS) randomTicket(g);
      g.jammed = 0;
    }
  }
  return g;
}

export type Hint = { do: "cook" | "serve"; dish: string; ticket: number; item: number } | { do: "wait" | "rest"; dish?: undefined };

/** What a sensible cook would do next. */
export function coach(g: Game): Hint {
  const all = g.tickets.flatMap((t) => t.items.map((x, item) => ({ ...x, ticket: t.id, item })));
  const pointAt = (what: "cook" | "serve", x: (typeof all)[number]): Hint => ({ do: what, dish: x.dish, ticket: x.ticket, item: x.item });
  const ready = all.find((x) => x.state === "ready");
  if (ready) return pointAt("serve", ready);
  const raw = all.find((x) => x.state === "raw" && !(x.dish === "paneer" && g.chaos?.id === "paneer"));
  if (raw && g.burners.includes(null)) return pointAt("cook", raw);
  return { do: all.length ? "wait" : "rest" };
}
