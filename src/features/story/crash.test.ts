import { test } from "node:test";
import assert from "node:assert/strict";
import { CRASH, fall, swerveAt } from "./crash.ts";

test("the bus is on the road, facing forwards, at every place but the crash", () => {
  for (let stop = 0; stop < 11; stop++) for (const local of [0, 0.2, 0.4, 0.8, 0.95, 1]) assert.deepEqual(swerveAt(stop, local), { turn: 0, out: 0 });
  assert.deepEqual(swerveAt(7, CRASH), { turn: 0, out: 0 });
});

test("it faces the page and touches it at the moment of the crash", () => {
  const { turn, out } = swerveAt(8, CRASH);
  assert.ok(turn > 0.99); assert.ok(out > 2.95);
});

test("the bus never jumps, however you scroll", () => {
  for (let l = 0; l < 1; l += 0.002) {
    const a = swerveAt(8, l), b = swerveAt(8, l + 0.002);
    assert.ok(Math.abs(a.turn - b.turn) < 0.06, `turn at ${l}`); assert.ok(Math.abs(a.out - b.out) < 0.16, `out at ${l}`);
  }
});

test("a piece starts where it hung, flies, and stays where it lands", () => {
  const from = { x: 1, y: 3, z: 0 }, push = { x: 4, y: 5, z: -3 };
  assert.deepEqual(fall(from, push, 0).at, from);
  assert.ok(fall(from, push, 0.2).at.y > 3);
  const landed = fall(from, push, 3);
  assert.equal(landed.flat, 1); assert.ok(Math.abs(landed.at.y - 0.06) < 1e-6);
  assert.deepEqual(fall(from, push, 9).at, landed.at);
});

test("the pieces never jump either", () => {
  let last = fall({ x: 1, y: 3, z: 0 }, { x: 4, y: 5, z: -3 }, 0).at;
  for (let t = 0; t < 3; t += 0.01) { const { at } = fall({ x: 1, y: 3, z: 0 }, { x: 4, y: 5, z: -3 }, t); assert.ok(Math.hypot(at.x - last.x, at.y - last.y, at.z - last.z) < 0.2); last = at; }
});
