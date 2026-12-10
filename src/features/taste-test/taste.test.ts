import { test } from "node:test";
import assert from "node:assert/strict";
import { DISHES, isAnswers, match, PERSONALITIES, profile, recommend, TRAITS, verdict, workings } from "./taste.ts";

const all = (v: boolean) => DISHES.map(() => v);
const every = Array.from({ length: 2 ** DISHES.length }, (_, n) => DISHES.map((_, i) => !!((n >> i) & 1)));

test("eleven dishes, six sides, eleven personalities", () => {
  assert.equal(DISHES.length, 11);
  assert.equal(TRAITS.length, 6);
  assert.equal(Object.keys(PERSONALITIES).length, 11);
});

test("the same answers match completely, opposite answers hardly at all", () => {
  for (const a of every.filter((_, i) => i % 97 === 0)) {
    assert.equal(match(a, a), 100);
    assert.ok(match(a, a.map((x) => !x)) <= 10);
  }
});

test("the taste shape stays between 0 and 1", () => {
  for (const a of every) for (const n of profile(a)) assert.ok(n >= 0 && n <= 1);
  assert.deepEqual(profile(all(false)), [0, 0, 0, 0, 0, 0]);
  assert.deepEqual(profile(all(true)), [1, 1, 1, 1, 1, 1]);
});

test("refusing everything and eating everything both get a verdict", () => {
  assert.equal(verdict(all(false)), "hunger");
  assert.equal(verdict(all(true)), "dustbin");
});

test("all eleven personalities can happen", () => {
  assert.deepEqual([...new Set(every.map(verdict))].sort(), Object.keys(PERSONALITIES).sort());
});

test("no personality swallows everyone", () => {
  const counts: Record<string, number> = {};
  for (const a of every) counts[verdict(a)] = (counts[verdict(a)] ?? 0) + 1;
  for (const [who, n] of Object.entries(counts)) assert.ok(n < every.length * 0.35, `${who} gets ${n} of ${every.length}`);
});

test("three suggestions, each naming the two tastes behind it", () => {
  for (const a of every.filter((_, i) => i % 13 === 0)) {
    const picks = recommend(a);
    assert.equal(picks.length, 3);
    assert.equal(new Set(picks.map((p) => p.name)).size, 3);
    for (const p of picks) { assert.equal(p.because.length, 2); assert.notEqual(p.because[0], p.because[1]); for (const t of p.because) assert.ok(TRAITS.includes(t)); }
  }
});

test("the working shown adds up to the score", () => {
  const a = DISHES.map((_, i) => i % 2 === 0);
  for (const p of recommend(a)) {
    const sum = workings(a, p.name).reduce((n, w) => n + w.want * w.has, 0);
    assert.ok(Math.abs(sum - p.score) < 1e-9);
  }
});

test("only a real set of answers is accepted from a link", () => {
  assert.ok(isAnswers(all(true)));
  for (const bad of [null, [], all(true).slice(1), [...all(true), true], DISHES.map(() => 1), "yes", { length: 11 }]) assert.ok(!isAnswers(bad));
});
