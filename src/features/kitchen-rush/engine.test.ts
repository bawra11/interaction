import { test } from "node:test";
import assert from "node:assert/strict";
import { act, BURNERS, CHAOS, coach, DISHES, LEVELS, newGame, startChaos, tick, type Game } from "./engine.ts";

const run = (g: Game, seconds: number) => { for (let t = 0; t < seconds - 1e-9; t += 0.1) g = tick(g, 0.1); return g; };
/** A quiet kitchen: exactly these tickets, nothing else arriving. */
const quiet = (...orders: string[][]): Game => {
  let g: Game = { ...newGame(0, 1), lesson: false, tickets: [], nextTicket: 1e9, nextChaos: 1e9 };
  for (const dishes of orders) g = act(g, { type: "order", from: "Table 1", dishes });
  return g;
};
const states = (g: Game, t = 0) => g.tickets[t].items.map((i) => i.state);

test("a ticket sends itself when its last dish is served, and not before", () => {
  let g = quiet(["chai", "naan"]);
  const id = g.tickets[0].id;
  g = act(g, { type: "cook", ticket: id, item: 0 });
  g = run(g, DISHES.chai.seconds + 0.2);
  g = act(g, { type: "plate", burner: 0 });
  assert.deepEqual(states(g), ["plated", "raw"]);
  g = act(g, { type: "cook", ticket: id, item: 1 });
  g = run(g, DISHES.naan.seconds + 0.2);
  g = act(g, { type: "plate", burner: 0 });
  assert.equal(g.tickets.length, 0);
  assert.equal(g.sent, 1);
  assert.ok(g.score > 0);
});

test("a dish can't be plated before it is cooked", () => {
  let g = quiet(["biryani"]);
  g = act(g, { type: "cook", ticket: g.tickets[0].id, item: 0 });
  g = run(g, 1);
  g = act(g, { type: "plate", burner: 0 });
  assert.deepEqual(states(g), ["cooking"]);
});

test("a ticket out of time costs a life, and three end the game", () => {
  let g = quiet(["chai"], ["chai"], ["chai"]);
  g = run(g, LEVELS[0].patience - 1);
  assert.equal(g.lives, 3);
  g = run(g, 1.5);
  assert.equal(g.lives, 0);
  assert.equal(g.over, "angry");
  const after = tick(g, 5);
  assert.deepEqual(after, g, "nothing moves after the end");
});

test("one burner cooks the same dish for every ticket from the Dishes view", () => {
  let g = quiet(["naan", "chai"], ["naan"], ["naan", "naan"]);
  g = act(g, { type: "cookAll", dish: "naan" });
  assert.equal(g.burners.filter(Boolean).length, 1);
  g = run(g, DISHES.naan.seconds + 0.2);
  g = act(g, { type: "plate", burner: 0 });
  assert.deepEqual([g.sent, states(g, 0)], [2, ["plated", "raw"]]);
});

test("a full stove refuses another pan", () => {
  let g = quiet(["naan", "chai", "dosa", "momo", "roll"]);
  for (let i = 0; i < 5; i++) g = act(g, { type: "cook", ticket: g.tickets[0].id, item: i });
  assert.equal(g.burners.filter(Boolean).length, BURNERS);
  assert.equal(states(g)[4], "raw");
});

test("a dish left on the fire burns and goes back to raw", () => {
  let g = quiet(["chai"]);
  g = act(g, { type: "cook", ticket: g.tickets[0].id, item: 0 });
  g = run(g, DISHES.chai.seconds + 0.2);
  assert.deepEqual(states(g), ["ready"]);
  g = run(g, 6);
  assert.deepEqual(states(g), ["ready"], "six seconds is not enough to burn anything");
  g = run(g, 5);
  assert.deepEqual(states(g), ["raw"]);
  assert.equal(g.burners[0], null);
  assert.equal(g.burnt, 1);
});

test("the same seed plays the same game, a different seed doesn't", () => {
  const a = run(newGame(1, 42), 40), b = run(newGame(1, 42), 40), c = run(newGame(1, 43), 40);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a.tickets, c.tickets);
});

test("the clock runs out", () => {
  let g: Game = { ...quiet(), clock: 1 };
  g = run(g, 1.2);
  assert.equal(g.over, "time");
});

test("a level never asks for a dish that isn't on the menu", () => {
  for (let l = 0; l < LEVELS.length; l++) for (const t of run({ ...newGame(l, 7), lesson: false }, 30).tickets) for (const i of t.items) assert.ok(DISHES[i.dish]);
});

test("Printer jam: no tickets arrive until it is fixed, then they all do", () => {
  let g: Game = { ...startChaos(quiet(), "printer"), nextTicket: 0.5 };
  g = run(g, LEVELS[0].every * 2 + 1);
  assert.equal(g.tickets.length, 0);
  for (let i = 0; i < CHAOS.printer.taps!; i++) g = act(g, { type: "fix" });
  assert.equal(g.chaos, null);
  assert.ok(g.tickets.length >= 2);
});

test("Table 11 changes its mind: a raw dish turns into another", () => {
  const before = quiet(["chai", "naan"]);
  const after = startChaos(before, "table11");
  const changed = after.tickets[0].items.filter((x, i) => x.dish !== before.tickets[0].items[i].dish);
  assert.equal(changed.length, 1);
  assert.equal(changed[0].state, "raw");
});

test("Out of paneer: nobody can cook it until it comes back", () => {
  let g = startChaos(quiet(["paneer", "chai"]), "paneer");
  const id = g.tickets[0].id;
  g = act(g, { type: "cook", ticket: id, item: 0 });
  g = act(g, { type: "cookAll", dish: "paneer" });
  g = act(g, { type: "cook", ticket: id, item: 1 });
  assert.deepEqual(states(g), ["raw", "cooking"]);
  g = run(g, CHAOS.paneer.seconds! + 0.2);
  g = act(g, { type: "cook", ticket: id, item: 0 });
  assert.equal(states(g)[0], "cooking");
});

test("Power cut: nothing cooks while it lasts", () => {
  let g = quiet(["chai"]);
  g = act(g, { type: "cook", ticket: g.tickets[0].id, item: 0 });
  g = startChaos(g, "power");
  g = run(g, CHAOS.power.seconds! - 0.5);
  assert.deepEqual(states(g), ["cooking"]);
  g = run(g, DISHES.chai.seconds + 0.8);
  assert.deepEqual(states(g), ["ready"]);
});

test("Food critic: a rushed ticket worth three times the points", () => {
  const g = startChaos(quiet(), "critic");
  assert.equal(g.tickets.length, 1);
  assert.equal(g.tickets[0].worth, 3);
  assert.ok(g.tickets[0].left < LEVELS[0].patience);
});

test("orders that make no sense are ignored", () => {
  let g = quiet(["chai"]);
  for (const a of [{ type: "cook", ticket: 999, item: 0 }, { type: "cook", ticket: g.tickets[0].id, item: 9 }, { type: "plate", burner: 8 }, { type: "cookAll", dish: "pizza" }, { type: "order", from: "Table 1", dishes: [] }, { type: "order", from: "Table 1", dishes: ["pizza"] }, { type: "fix" }] as const)
    g = act(g, a as never);
  assert.deepEqual(states(g), ["raw"]);
  assert.equal(g.tickets.length, 1);
});

test("the lesson: nothing runs out until the first ticket is sent", () => {
  let g = newGame(0, 1);
  assert.equal(g.lesson, true);
  assert.deepEqual(states(g), ["raw"], "one ticket, one dish");
  const before = g;
  g = run(g, 60);
  assert.deepEqual([g.clock, g.lives, g.tickets.length, g.tickets[0].left], [before.clock, 3, 1, before.tickets[0].left]);
  g = act(g, { type: "cook", ticket: g.tickets[0].id, item: 0 });
  g = run(g, 60);
  assert.deepEqual(states(g), ["ready"], "it cooks, and never burns");
  g = act(g, { type: "plate", burner: 0 });
  assert.equal(g.lesson, false);
  const clock = g.clock;
  g = run(g, 4);
  assert.ok(g.clock < clock, "now the clock runs");
  assert.ok(g.tickets.length > 0, "and the customers come");
});

test("only Tuesday Lunch has a lesson, and it has no disasters", () => {
  assert.deepEqual(LEVELS.map((_, i) => newGame(i, 1).lesson), [true, false, false]);
  let g: Game = { ...newGame(0, 5), lesson: false, lives: 1e6 };
  for (let t = 0; t < 89; t += 0.1) { g = tick(g, 0.1); assert.equal(g.chaos, null); }
});

test("a quick cook isn't kept waiting for the next customer", () => {
  let g: Game = { ...newGame(0, 1), lesson: false, tickets: [], nextTicket: 30 };
  g = run(g, 2.5);
  assert.equal(g.tickets.length, 1);
});

/** Somebody who has never seen it before: does the obvious thing, one tap every few seconds. */
function beginner(level: number, seed: number, between: number) {
  let g: Game = newGame(level, seed), wait = 1, most = 0;
  while (!g.over) {
    g = tick(g, 0.1);
    most = Math.max(most, g.tickets.length);
    if ((wait -= 0.1) > 0) continue;
    wait = between;
    const ready = g.burners.findIndex((b) => b && b.left <= 0), next = g.tickets.find((t) => t.items.some((i) => i.state === "raw"));
    if (g.chaos?.id === "printer") g = act(g, { type: "fix" });
    else if (ready >= 0) g = act(g, { type: "plate", burner: ready });
    else if (next) g = act(g, { type: "cook", ticket: next.id, item: next.items.findIndex((i) => i.state === "raw") });
  }
  return { ...g, most };
}
const seeds = Array.from({ length: 30 }, (_, i) => i + 1);

test("a beginner taking two seconds over every tap survives Tuesday Lunch, without losing anybody", () => {
  for (const s of seeds) {
    const g = beginner(0, s, 2);
    assert.deepEqual([g.over, g.lives], ["time", 3], `seed ${s}`);
    assert.ok(g.most <= 3, `seed ${s}: ${g.most} tickets at once`);
  }
});

test("one and a half seconds a tap survives Friday Night; one a second survives Valentine's Day", () => {
  for (const s of seeds) {
    assert.equal(beginner(1, s, 1.5).over, "time", `Friday, seed ${s}`);
    assert.equal(beginner(2, s, 1).over, "time", `Valentine's, seed ${s}`);
  }
});

test("but Valentine's Day still beats somebody who is asleep", () => {
  assert.ok(seeds.filter((s) => beginner(2, s, 2.6).over === "angry").length > 20);
});

test("the coach always points at the next thing to do", () => {
  let g = newGame(0, 1);
  const id = g.tickets[0].id;
  assert.deepEqual(coach(g), { do: "cook", dish: "naan", ticket: id, item: 0 });
  g = act(g, { type: "cook", ticket: id, item: 0 });
  assert.deepEqual(coach(g), { do: "wait" });
  g = run(g, DISHES.naan.seconds + 0.2);
  assert.deepEqual(coach(g), { do: "serve", dish: "naan", ticket: id, item: 0 });
});

test("the coach saves what is about to burn first, and skips what can't be cooked", () => {
  let g = quiet(["chai", "biryani"], ["naan"]);
  g = act(g, { type: "cook", ticket: g.tickets[0].id, item: 0 });
  g = run(g, DISHES.chai.seconds + 0.2);
  assert.equal(coach(g).do, "serve");
  g = startChaos(quiet(["paneer"], ["chai"]), "paneer");
  assert.deepEqual([coach(g).do, coach(g).dish], ["cook", "chai"]);
  assert.deepEqual(coach(quiet()), { do: "rest" });
  g = quiet(["naan", "chai", "dosa", "momo", "roll"]);
  for (let i = 0; i < 4; i++) g = act(g, { type: "cook", ticket: g.tickets[0].id, item: i });
  assert.deepEqual(coach(g), { do: "wait" }, "the stove is full");
});
