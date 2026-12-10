import { test } from "node:test";
import assert from "node:assert/strict";
import { act, BURNERS, CHAOS, DISHES, LEVELS, newGame, startChaos, tick, type Game } from "./engine.ts";

const run = (g: Game, seconds: number) => { for (let t = 0; t < seconds - 1e-9; t += 0.1) g = tick(g, 0.1); return g; };
/** A quiet kitchen: exactly these tickets, nothing else arriving. */
const quiet = (...orders: string[][]): Game => {
  let g: Game = { ...newGame(0, 1), tickets: [], nextTicket: 1e9, nextChaos: 1e9 };
  for (const dishes of orders) g = act(g, { type: "order", from: "Table 1", dishes });
  return g;
};
const states = (g: Game, t = 0) => g.tickets[t].items.map((i) => i.state);

test("a ticket can't be sent until every dish is plated", () => {
  let g = quiet(["chai", "naan"]);
  const id = g.tickets[0].id;
  g = act(g, { type: "cook", ticket: id, item: 0 });
  g = run(g, DISHES.chai.seconds + 0.2);
  g = act(g, { type: "plate", burner: 0 });
  assert.deepEqual(states(g), ["plated", "raw"]);
  g = act(g, { type: "send", ticket: id });
  assert.equal(g.tickets.length, 1, "half an order must stay");
  g = act(g, { type: "cook", ticket: id, item: 1 });
  g = run(g, DISHES.naan.seconds + 0.2);
  g = act(g, { type: "plate", burner: 0 });
  g = act(g, { type: "send", ticket: id });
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
  assert.deepEqual([states(g, 0), states(g, 1), states(g, 2)], [["plated", "raw"], ["plated"], ["plated", "plated"]]);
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
  g = run(g, 7);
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
  for (let l = 0; l < LEVELS.length; l++) for (const t of run(newGame(l, 7), 30).tickets) for (const i of t.items) assert.ok(DISHES[i.dish]);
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
  for (const a of [{ type: "cook", ticket: 999, item: 0 }, { type: "cook", ticket: g.tickets[0].id, item: 9 }, { type: "plate", burner: 8 }, { type: "send", ticket: -1 }, { type: "cookAll", dish: "pizza" }, { type: "order", from: "Table 1", dishes: [] }, { type: "order", from: "Table 1", dishes: ["pizza"] }, { type: "fix" }] as const)
    g = act(g, a as never);
  assert.deepEqual(states(g), ["raw"]);
  assert.equal(g.tickets.length, 1);
});
