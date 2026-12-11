import { test } from "node:test";
import assert from "node:assert/strict";
import { along, chain, EXTRA, FADE, glide, pageAt } from "./glide.ts";
import { ROADS } from "./stretch.ts";
import { poseAt, STOP_COUNT, STREET } from "./route.ts";
import { FROM, LASTS, TO } from "./smash.ts";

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
  for (let s = 0; s < 10; s++) { const { seconds } = glide(s + 0.5, s + 1.6); assert.ok(seconds > 3 && seconds < (s === 0 ? 6 : 5), `${seconds}`); }
});

test("nowhere to go takes no time", () => { assert.ok(glide(2, 2).seconds < 0.01); assert.equal(glide(2, 2).at(1), 2); });

/** The trip a button starts, 60 times a second. */
const pressed = (from: number, to: number, at = from) => {
  const road = ROADS[Math.floor(from)], g = glide(from, to, road ? { at, long: road / STREET } : undefined), n = Math.round(g.seconds * 60);
  return Array.from({ length: n + 1 }, (_, i) => ({ at: g.at(i / n), more: g.more(i / n) }));
};
/** How fast the ride really goes, in metres a second. */
const speeds = (trip: { at: number; more: number }[], road = ROADS[Math.floor(trip[0].at)]) => trip.slice(1).map((b, i) => {
  const a = trip[i], p = poseAt(a.at / STOP_COUNT), q = poseAt(b.at / STOP_COUNT);
  return (Math.hypot(q.x - p.x, q.z - p.z) + Math.max(0, b.more - a.more) * road) * 60;
});

test("a button makes the street longer: all of the extra road, and time to read on the way", () => {
  for (const [a, b] of [[1.39, 2.5], [3.68, 4.55], [2.5, 3.68], [4.55, 5.42], [5.42, 6.55], [6.55, 7.5], [7.5, 8.34], [9.5, 10.75]]) {
    const trip = pressed(a, b), stop = Math.floor(a);
    assert.ok(Math.max(...trip.map((t) => t.more)) === 1);
    assert.equal(trip.at(-1)!.at, b); assert.equal(trip.at(-1)!.more, 0);
    const read = trip.filter((t) => t.at < stop + FADE).length / 60;
    assert.ok(read >= 3 && read <= 4, `${read} seconds to read`);
  }
});

test("and never dawdles: from the first half second to the next stop it keeps up a proper speed, without a jerk", () => {
  for (const [a, b] of [[1.39, 2.5], [3.68, 4.55], [5.42, 6.55], [9.5, 10.75]]) {
    const v = speeds(pressed(a, b));
    for (let i = 36; i < v.length - 70; i++) assert.ok(v[i] > 2.5, `${v[i].toFixed(1)} at frame ${i} of ${v.length}`);
    for (let i = 1; i < v.length; i++) assert.ok(Math.abs(v[i] - v[i - 1]) < 1.3, `jerks at ${i}: ${v[i - 1]} to ${v[i]}`);
  }
});

test("the first stop: the smash takes as long as it should, and is all the time there is", () => {
  const trip = pressed(0.45, 1.39), inside = trip.filter((t) => t.at > FROM && t.at < TO).length / 60, read = trip.filter((t) => t.at < FADE).length / 60;
  assert.ok(Math.abs(inside - LASTS) < 0.5, `${inside} seconds`);
  assert.ok(read > 3 && read < 4, `${read} seconds to read`);
});

test("the loading page: back for a run at it, through it, and still 3 to 4 seconds", () => {
  const c = chain(glide(8.34, 8.24), glide(8.24, 9.5, { at: 8.72, long: ROADS[8] / STREET })), n = Math.round(c.seconds * 60);
  const read = Array.from({ length: n }, (_, i) => c.at(i / n)).filter((at) => at < 8 + FADE).length / 60;
  assert.ok(read > 3 && read < 4, `${read} seconds to read`);
});

test("the extra road stays behind the ride until the next stop, and isn't there twice", () => {
  const trip = pressed(1.39, 2.5);
  let was = 0;
  for (const { at, more } of trip) { if (at < 2) { assert.ok(more >= was); was = more; } else assert.equal(more, 0); }
  const again = glide(1.39, 2.5, { at: 1.39, long: ROADS[1] / STREET, done: 1 });
  assert.ok(again.seconds < 5);
  assert.equal(again.more(0.1), 1);
});

test("one trip after another", () => {
  const c = chain(glide(8.7, 8.2), glide(8.2, 9.5, { at: 8.6, long: ROADS[1] / STREET }));
  assert.ok(Math.abs(c.at(0) - 8.7) < 1e-6 && Math.abs(c.at(1) - 9.5) < 1e-6);
  let low = 9, last = 8.7, more = 0; for (let i = 0; i <= 600; i++) { const a = c.at(i / 600); assert.ok(Math.abs(a - last) < 0.05); last = a; low = Math.min(low, a); more = Math.max(more, c.more(i / 600)); }
  assert.ok(Math.abs(low - 8.2) < 0.01 && more > 0.95);
});

test("the bus sets off with the first dot of scrolling, not a whole screen later", () => {
  assert.equal(along(-0.99, 0.99, 0.45), 0);
  assert.ok(along(-0.9, 0.99, 0.45) > 0.02);
  assert.equal(along(0.45, 0.99, 0.45), 0.45);
  assert.ok(Math.abs(along(3.2 + EXTRA, 0.99, 0.45) - 3.2) < 1e-9);
  assert.equal(along(-2, 0.99, 0.45), 0);
});

test("the smash has a screen of page to itself", () => {
  const page = (at: number) => pageAt(at, 0.99, 0.45);
  assert.ok(page(TO) - page(FROM) > 0.85 && page(TO) - page(FROM) < 1.2);
  for (let i = 0; i < 400; i++) assert.ok(along((i + 1) / 100, 0.99, 0.45) >= along(i / 100, 0.99, 0.45));
});

test("the page keeps up with the bus: one is the other, read backwards", () => {
  for (const at of [-0.99, -0.5, 0, 0.45, 0.7, 1.2, 2.2]) assert.ok(Math.abs(pageAt(along(at, 0.99, 0.45), 0.99, 0.45) - at) < 1e-9);
});
