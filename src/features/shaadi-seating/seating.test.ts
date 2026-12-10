import { test } from "node:test";
import assert from "node:assert/strict";
import { ANSWER, fights, grudgesOf, GRUDGES, GUESTS, hint, START, swap, tableOf, TABLES, SEATS } from "./seating.ts";

const ids = GUESTS.map((g) => g.id);
const shuffled = (seed: number) => {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) { seed = (seed * 1103515245 + 12345) % 2147483648; const j = seed % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

test("24 guests, 24 grudges, 4 tables of 6, everybody seated once", () => {
  assert.deepEqual([GUESTS.length, GRUDGES.length, TABLES, SEATS], [24, 24, 4, 6]);
  for (const seating of [START, ANSWER]) assert.deepEqual([...seating].sort(), [...ids].sort());
});

test("every grudge is between two different guests, once, and everybody hates somebody", () => {
  const seen = new Set(GRUDGES.map((g) => [g.a, g.b].sort().join("+")));
  assert.equal(seen.size, GRUDGES.length);
  for (const g of GRUDGES) assert.ok(g.a !== g.b && ids.includes(g.a) && ids.includes(g.b) && g.why.length > 0);
  for (const id of ids) assert.ok(grudgesOf(id).length > 0, id);
});

test("the stored answer seats all 24 with no fights", () => assert.deepEqual(fights(ANSWER), []));

test("it starts badly", () => assert.ok(fights(START).length >= 12));

test("each grudge can be started: sit the two together and only then they fight", () => {
  for (const g of GRUDGES) {
    const beside = ANSWER.find((id) => id !== g.b && tableOf(ANSWER, id) === tableOf(ANSWER, g.b))!;
    assert.ok(fights(swap(ANSWER, g.a, beside)).some((f) => f === g), `${g.a} and ${g.b}`);
  }
});

test("moving a guest onto a taken seat swaps the two, and nobody else moves", () => {
  const after = swap(START, START[2], START[20]);
  assert.equal(after[2], START[20]);
  assert.equal(after[20], START[2]);
  after.forEach((id, i) => { if (i !== 2 && i !== 20) assert.equal(id, START[i]); });
  assert.notEqual(after, START);
  assert.deepEqual(swap(START, "dj", "dj"), START);
});

test("pressing hint over and over always ends in peace", () => {
  for (const first of [START, ...Array.from({ length: 200 }, (_, i) => shuffled(i + 1))]) {
    let s = first, n = 0;
    for (let h = hint(s); h; h = hint(s)) { s = swap(s, ...h); assert.ok(++n <= 40, "going round in circles"); }
    assert.equal(fights(s).length, 0);
  }
});
