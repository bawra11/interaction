import { test } from "node:test";
import assert from "node:assert/strict";
import { blend, CHANGE, HOLD, MOODS, moment, PERCHED, POSES, type PoseName } from "./poses.ts";
import { POINTS, skin } from "./skin.ts";

const names = Object.keys(POSES) as PoseName[];

test("there are eleven poses, obviously", () => assert.equal(names.length, 11));

test("every pose makes a whole cat, above the floor and no bigger than a cat", () => {
  for (const name of names) {
    const body = skin(POSES[name]);
    assert.equal(body.length, POINTS * 3);
    for (let i = 0; i < body.length; i += 3) {
      const [x, y, z] = [body[i], body[i + 1], body[i + 2]];
      assert.ok([x, y, z].every(Number.isFinite), name);
      assert.ok(y > -0.06, `${name} is ${y} under the floor`);
      assert.ok(Math.abs(x) < 1.1 && y < 2.1 && Math.abs(z) < 1.75, `${name} reaches ${x}, ${y}, ${z}`);
    }
  }
});

test("a cat up high stays on its perch", () => {
  for (const name of PERCHED) {
    const p = POSES[name];
    for (const [x, y, z] of [...p.spine, ...p.paws]) assert.ok(Math.hypot(x, z) < 0.85, `${name} hangs off at ${x}, ${y}, ${z}`);
  }
});

test("changing pose starts and ends exactly on a pose, and never tears", () => {
  const a = POSES.sit, b = POSES.stretch;
  assert.deepEqual(blend(a, b, 0).spine, a.spine);
  assert.deepEqual(blend(a, b, 1).tail, b.tail);
  let was = skin(a);
  for (let t = 0.05; t <= 1; t += 0.05) {
    const now = skin(blend(a, b, t));
    for (let i = 0; i < now.length; i++) assert.ok(Math.abs(now[i] - was[i]) < 0.35, `jumps at ${t}`);
    was = now;
  }
});

test("a cat holds a pose, then moves to a different one", () => {
  for (const who of ["posto", "sorse"] as const) {
    const order = MOODS[who], length = HOLD + CHANGE;
    assert.ok(order.length >= 6);
    const seen = new Set<string>();
    for (let k = 0; k < order.length; k++) {
      const held = moment(order, k * length + HOLD * 0.5), moving = moment(order, k * length + HOLD + CHANGE / 2);
      assert.equal(held.part, 0);
      assert.ok(moving.part > 0.4 && moving.part < 0.6);
      assert.notEqual(moving.from, moving.to);
      seen.add(held.from);
    }
    assert.deepEqual([...seen].sort(), [...order].sort());
  }
});
