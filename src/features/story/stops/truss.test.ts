import { test } from "node:test";
import assert from "node:assert/strict";
import { droop, HEIGHT, JOINTS, SPAN, safety, sag, shareOut, truss, worst } from "./truss.ts";

const near = (a: number, b: number, slack = 1e-6) => assert.ok(Math.abs(a - b) < slack, `${a} is not ${b}`);
const mixed = [0, 20, 5, 90, 0, 40, 10, 0];

test("every joint of the bridge stands still", () => {
  const { members, left, right } = truss(mixed);
  for (const joint of JOINTS) {
    let fx = 0, fy = 0;
    if (joint.y === 0) {
      fy -= mixed[Math.round(joint.x / (SPAN / 7))];
      if (joint.x === 0) fy += left;
      if (joint.x === SPAN) fy += right;
    }
    for (const { a, b, force } of members) {
      const other = a === joint ? b : b === joint ? a : null;
      if (!other) continue;
      const length = Math.hypot(other.x - joint.x, other.y - joint.y);
      fx += (force * (other.x - joint.x)) / length; // positive pulls
      fy += (force * (other.y - joint.y)) / length;
    }
    near(fx, 0); near(fy, 0);
  }
});

test("there are just enough members, and the piers carry everything", () => {
  const { members, left, right } = truss(mixed);
  assert.equal(members.length, 2 * JOINTS.length - 3);
  near(left + right, 165);
});

test("the top is squeezed, the bottom is stretched, and it sags", () => {
  const load = [0, 10, 10, 10, 10, 10, 10, 0];
  for (const { a, b, force } of truss(load).members) {
    if (a.y === HEIGHT && b.y === HEIGHT) assert.ok(force < 0);
    if (a.y === 0 && b.y === 0) assert.ok(force > 0);
  }
  assert.ok(sag(load) > 0);
  near(sag(load.map((n) => n * 2)), sag(load) * 2);
  near(sag(new Array(8).fill(0)), 0);
});

test("a bus leans on the two joints either side of it", () => {
  const load = shareOut([3], 100);
  near(load[1], 50); near(load[2], 50);
  near(shareOut([0, 14, 6.5], 100).reduce((a, b) => a + b), 300);
});

test("full of buses, the factor of safety is exactly 11, and an empty bridge can't fail", () => {
  const full = shareOut([3, 5, 7, 9, 11], 59);
  near(safety(full, worst(full)), 11);
  assert.ok(safety(shareOut([7], 59), worst(full)) > 11);
  assert.equal(safety(new Array(8).fill(0), worst(full)), Infinity);
});

test("it bends like a beam on two piers: not at the ends, deepest in the middle, and leaning towards the load", () => {
  const even = [0, 10, 10, 10, 10, 10, 10, 0], at = (loads: number[]) => Array.from({ length: 57 }, (_, i) => droop(loads, (i * SPAN) / 56));
  const full = at(even);
  near(full[0], 0); near(full[56], 0);
  for (let i = 1; i <= 28; i++) { assert.ok(full[i] > full[i - 1]); near(full[i], full[56 - i]); }
  const left = at([0, 50, 0, 0, 0, 0, 0, 0]), deepest = left.indexOf(Math.max(...left));
  assert.ok(deepest > 18 && deepest < 28, `${deepest}`);
  near(droop(even.map((n) => n * 2), 5), droop(even, 5) * 2);
});
