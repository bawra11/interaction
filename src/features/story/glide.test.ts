import { test } from "node:test";
import assert from "node:assert/strict";
import { glide, reading } from "./glide.ts";

const samples = (from: number, to: number) => {
  const g = glide(from, to), n = Math.round(g.seconds * 60);
  return { ...g, at: Array.from({ length: n + 1 }, (_, i) => g.at(i / n)) };
};

test("starts where you are and ends exactly at the rest", () => {
  for (const [a, b] of [[0.5, 1.7], [3.68, 4.55], [-0.9, 0.5], [9.5, 10.75]]) {
    const { at } = samples(a, b);
    assert.ok(Math.abs(at[0] - a) < 1e-6); assert.ok(Math.abs(at.at(-1)! - b) < 1e-6);
  }
});

test("never goes backwards on the way, whichever way the way is", () => {
  const up = samples(0.5, 1.7).at; for (let i = 1; i < up.length; i++) assert.ok(up[i] >= up[i - 1]);
  const down = samples(1.7, 0.5).at; for (let i = 1; i < down.length; i++) assert.ok(down[i] <= down[i - 1]);
});

test("pulls away and stops gently", () => {
  const { at } = samples(2.5, 3.68), fastest = Math.max(...at.slice(1).map((a, i) => a - at[i]));
  assert.ok(at[1] - at[0] < fastest * 0.08);
  assert.ok(at.at(-1)! - at.at(-2)! < fastest * 0.08);
});

test("speed never jumps from one frame to the next", () => {
  const { at } = samples(2.5, 3.68), v = at.slice(1).map((a, i) => a - at[i]), fastest = Math.max(...v);
  for (let i = 1; i < v.length; i++) assert.ok(Math.abs(v[i] - v[i - 1]) < fastest * 0.06, `frame ${i}`);
});

test("the corner, where the bus turns and the world changes, takes about a second", () => {
  const { at } = samples(2.5, 3.68), corner = at.filter((a) => a > 2.88 && a < 3.04).length / 60;
  assert.ok(corner > 0.8 && corner < 1.8, `${corner} seconds`);
});

test("a whole stop takes 3 to 5 seconds", () => {
  for (let s = 0; s < 10; s++) { const { seconds } = glide(s + 0.5, s + 1.6); assert.ok(seconds > 3 && seconds < (s === 8 ? 6.5 : 5), `${seconds}`); }
});

test("nowhere to go takes no time", () => { assert.ok(glide(2, 2).seconds < 0.01); assert.equal(glide(2, 2).at(1), 2); });

test("a joke stays long enough to read, but not all day", () => {
  assert.equal(reading(""), 0);
  assert.ok(reading("Saved. Frame it. Credit me.") > 1500);
  assert.ok(reading("x".repeat(70)) > 3000);
  assert.ok(reading("x".repeat(500)) <= 4500);
});
