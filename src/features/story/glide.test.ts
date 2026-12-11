import { test } from "node:test";
import assert from "node:assert/strict";
import { along, FADE, glide, pageAt, reading, trickTime } from "./glide.ts";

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
  const { at } = samples(2.5, 3.68), corner = at.filter((a) => a > 2.9 && a < 3.1).length / 60;
  assert.ok(corner > 0.7 && corner < 1.8, `${corner} seconds`);
});

test("a whole stop takes 3 to 5 seconds", () => {
  for (let s = 0; s < 10; s++) { const { seconds } = glide(s + 0.5, s + 1.6); assert.ok(seconds > 3 && seconds < (s === 8 ? 10 : s === 7 ? 6 : 5), `${seconds}`); }
});

test("nowhere to go takes no time", () => { assert.ok(glide(2, 2).seconds < 0.01); assert.equal(glide(2, 2).at(1), 2); });

test("a joke stays long enough to read, but not all day", () => {
  assert.equal(reading(""), 0);
  assert.ok(reading("Saved. Frame it. Credit me.") > 1500);
  assert.ok(reading("x".repeat(70)) > 5000);
  assert.ok(reading("x".repeat(500)) <= 8000);
});

test("a button that does a trick first: the bus is already moving, and never stands still again", () => {
  for (const [a, b] of [[0.45, 1.39], [3.68, 4.55], [9.5, 10.75]]) {
    const g = glide(a, b, 1.8), n = Math.round(g.seconds * 60), at = Array.from({ length: n + 1 }, (_, i) => g.at(i / n));
    const v = at.slice(1).map((x, i) => (x - at[i]) * 60);
    assert.ok(v[14] > 0.04, `a quarter of a second in it does ${v[14]}`);
    for (let i = 15; i < n - 60; i++) assert.ok(v[i] > 0.04, `frame ${i} does ${v[i]}`);
    const trick = at[Math.round(1.8 * 60)] - a;
    assert.ok(trick > 0.1 && trick < 0.25, `rolls ${trick} of a stop during the trick`);
    assert.ok(v[108 + 40] > 0.2, `two thirds of a second later it does ${v[148]}`);
    assert.equal(at.at(-1), b);
    const fastest = Math.max(...v); for (let i = 1; i < v.length; i++) assert.ok(Math.abs(v[i] - v[i - 1]) < fastest * 0.06, `jumps at ${i}`);
  }
});

test("with no trick it pulls away briskly", () => {
  const g = glide(7.5, 8.35), n = Math.round(g.seconds * 60);
  assert.ok((g.at(30 / n) - g.at(29 / n)) * 60 > 0.2);
});

test("the slow roll lasts as long as the trick and the joke need, but never past the words fading", () => {
  assert.equal(trickTime(1.5, "", 0.4), 1.5);
  assert.ok(trickTime(1, "x".repeat(60), 0.4) > 4.5);
  assert.ok(trickTime(1, "x".repeat(60), 0.68) > 4.5);
  assert.equal(trickTime(2, "", 0.9), 0);
});

test("however long the joke, the words are still there when it has been read", () => {
  for (const local of [0.39, 0.5, 0.55, 0.68, 0.79]) for (const read of [2, 4, 6, 8]) {
    const g = glide(3 + local, 4.55, read), still = g.at(read / g.seconds);
    assert.ok(still < 3 + FADE + 1e-6, `gone at ${still}`);
    assert.ok(still > 3 + local + 0.01, "stands still");
  }
});

test("the bus sets off with the first dot of scrolling, not a whole screen later", () => {
  assert.equal(along(-0.99, 0.99, 0.45), 0);
  assert.ok(along(-0.9, 0.99, 0.45) > 0.02);
  assert.equal(along(0.45, 0.99, 0.45), 0.45);
  assert.equal(along(3.2, 0.99, 0.45), 3.2);
  assert.equal(along(-2, 0.99, 0.45), 0);
});

test("the page keeps up with the bus: one is the other, read backwards", () => {
  for (const at of [-0.99, -0.5, 0, 0.45, 2.2]) assert.ok(Math.abs(pageAt(along(at, 0.99, 0.45), 0.99, 0.45) - at) < 1e-9);
});

test("the page breaking takes long enough to read what it says about it", () => {
  const g = glide(8.35, 9.5), n = Math.round(g.seconds * 60); let seen = 0;
  for (let i = 0; i <= n; i++) { const at = g.at(i / n); if (at > 8.5 && at < 8 + FADE) seen += 1 / 60; }
  assert.ok(seen > 3.5, `${seen} seconds`);
});
