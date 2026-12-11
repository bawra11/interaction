import { test } from "node:test";
import assert from "node:assert/strict";
import { fit, GOOD, isMess, judge, type Mess } from "./score.ts";

const score = (change: Partial<Mess>) => judge({ ...GOOD, ...change }).score;

test("my own layout scores 100", () => assert.equal(judge(GOOD).score, 100));

test("words nobody can read score under 40", () => {
  assert.ok(score({ paper: "#ffff00", ink: "#ffffff" }) < 40);
  assert.ok(score({ ink: GOOD.paper }) < 40);
});

test("every control can lower the score", () => {
  const worse: Partial<Mess> = {
    columns: 11, split: 70, logo: 6, text: 2, round: 60, gap: 60, paper: "#ff00ff", ink: "#ffffff", logoColour: GOOD.paper,
    order: [...GOOD.order].reverse(), sizes: GOOD.sizes.map((s, i) => (i ? s : 3)),
  };
  assert.deepEqual(Object.keys(worse).sort(), Object.keys(GOOD).sort(), "a control is missing from this test");
  for (const key of Object.keys(worse) as (keyof Mess)[]) assert.ok(score({ [key]: worse[key] }) < 100, key);
});

test("hiding a toy costs points", () => assert.ok(score({ order: GOOD.order.slice(1) }) < 100));

test("a bigger logo is always worse", () => {
  for (let n = 2; n < 20; n++) assert.ok(score({ logo: n }) <= score({ logo: n - 1 }));
});

test("the score stays between 0 and 100 and always says something", () => {
  for (const m of [GOOD, { ...GOOD, columns: 11, split: 80, logo: 99, text: 3, round: 60, gap: 80, ink: "#ffff00", paper: "#ffff00", logoColour: "#ffff00", order: [] }]) {
    const j = judge(m);
    assert.ok(j.score >= 0 && j.score <= 100 && Number.isInteger(j.score));
    assert.ok(j.verdict.length > 0);
  }
});

test("the worst crime is named first", () => {
  assert.match(judge({ ...GOOD, columns: 5, ink: GOOD.paper }).crimes[0], /Contrast/);
});

test("only a real layout is accepted from a link", () => {
  assert.ok(isMess(GOOD));
  for (const bad of [null, {}, { ...GOOD, columns: 12 }, { ...GOOD, columns: "4" }, { ...GOOD, paper: "red;}" }, { ...GOOD, order: [0, 0] }, { ...GOOD, order: [11] }, { ...GOOD, sizes: [1] }, { ...GOOD, logo: NaN }, { ...GOOD, text: -1 }]) assert.ok(!isMess(bad), JSON.stringify(bad));
});

test("the page shrinks to fit the window it is shown in", () => {
  assert.equal(fit({ w: 1080, h: 900 }, { w: 1080, h: 700 }), 1);
  assert.equal(fit({ w: 540, h: 900 }, { w: 1080, h: 700 }), 0.5);
  assert.equal(fit({ w: 1080, h: 560 }, { w: 1080, h: 700 }), 0.8);
});

test("it never grows past full size, and a very long mess scrolls instead of becoming a stamp", () => {
  assert.equal(fit({ w: 3000, h: 3000 }, { w: 1080, h: 700 }), 1);
  assert.equal(fit({ w: 1080, h: 560 }, { w: 1080, h: 9000 }), 0.6);
  assert.equal(fit({ w: 0, h: 0 }, { w: 1080, h: 0 }), 1);
});
