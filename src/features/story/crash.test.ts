import { test } from "node:test";
import assert from "node:assert/strict";
import { fall } from "./crash.ts";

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
