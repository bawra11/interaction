import { test } from "node:test";
import assert from "node:assert/strict";
import { FADE } from "./glide.ts";
import { childAt, holdAt, LEAVE, piecesAt, plan, smashTrip } from "./smash.ts";

const REST = 0.45, NEXT = 1.39, READ = 5;
const frames = (from: number) => { const p = plan(from), trip = smashTrip(p, NEXT, READ), n = Math.round(trip.seconds * 60); return { p, at: Array.from({ length: n + 1 }, (_, i) => trip.at(i / n)) }; };

test("the bus moves ahead straight away, and the mallet stops it dead", () => {
  const { p, at } = frames(REST), hit = Math.round(p.hit * 60);
  assert.ok(at[15] - REST > 0.005, "still standing a quarter of a second after the press");
  assert.ok(p.to - REST > 0.1, "barely moves ahead");
  for (let i = 1; i <= hit; i++) assert.ok(at[i] > at[i - 1]);
  for (let i = hit + 1; i < Math.floor((p.hit + LEAVE) * 60); i++) assert.ok(Math.abs(at[i] - p.to) < 1e-9, "creeps while it is in pieces");
});

test("once it is whole again it drives on to the next stop, and never backwards", () => {
  for (const from of [0.1, REST, 0.6, 0.79, 0.95]) {
    const { p, at } = frames(from);
    assert.ok(p.to >= from && p.to < 1);
    for (let i = 1; i < at.length; i++) assert.ok(at[i] >= at[i - 1] - 1e-9);
    assert.ok(Math.abs(at.at(-1)! - NEXT) < 1e-9);
  }
});

test("after the hit there is time to read before the words go", () => {
  const { p, at } = frames(REST);
  assert.ok(at[Math.round((p.hit + READ) * 60)] < FADE + 0.01);
});

test("whole until it is hit, in pieces after, whole before it leaves", () => {
  const { hit } = plan(REST);
  for (let t = 0; t < hit; t += 0.05) assert.equal(piecesAt(t - hit), 0);
  assert.ok(piecesAt(0.5) > 0.95);
  for (const t of [LEAVE, LEAVE + 3]) assert.equal(piecesAt(t), 0);
  for (let t = 0; t < LEAVE; t += 1 / 60) assert.ok(Math.abs(piecesAt(t + 1 / 60) - piecesAt(t)) < 0.2, `jumps ${t} seconds after the hit`);
});

test("the mallet goes up, comes down on the hit, and the child ends where they began", () => {
  const { hit } = plan(REST), rest = childAt(0, hit);
  assert.ok(childAt(hit - 0.22, hit).arms > 2.7);
  assert.ok(childAt(hit - 0.22, hit).near > 0.95, "still on the way to the bus");
  const down = childAt(hit, hit).arms; assert.ok(down > 1.7 && down < 2.2, `${down} at the hit`);
  assert.deepEqual(childAt(hit + LEAVE + 2, hit), rest);
  for (let t = 0; t < hit + LEAVE + 2; t += 1 / 60) { const a = childAt(t, hit), b = childAt(t + 1 / 60, hit); assert.ok(Math.abs(a.near - b.near) < 0.1 && Math.abs(a.stand - b.stand) < 0.15 && Math.abs(a.arms - b.arms) < 0.35, `jumps at ${t}`); }
});

test("the camera is held from the press until the bus is whole, then let go gently", () => {
  const { hit } = plan(REST);
  for (let t = 0; t < hit + LEAVE; t += 0.05) assert.equal(holdAt(t, hit), 1);
  let last = 1; for (let t = hit + LEAVE; t < hit + LEAVE + 4; t += 1 / 60) { const h = holdAt(t, hit); assert.ok(h <= last && last - h < 0.03); last = h; }
  assert.equal(last, 0);
});
