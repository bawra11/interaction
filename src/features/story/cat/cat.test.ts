import { test } from "node:test";
import assert from "node:assert/strict";
import { blend, CHANGE, HOLD, MOODS, moment, PERCHED, POSES, type PoseName } from "./poses.ts";
import { limbs, POINTS, skin } from "./skin.ts";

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

const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** The length of every bone. */
const bones = (p: (typeof POSES)[PoseName]) => [p.spine, [p.spine[0], ...p.tail], ...limbs(p)].flatMap((chain) => chain.slice(1).map((q, i) => far(q, chain[i])));

test("a cat has bones: whatever it does, and on the way there, not one of them changes length", () => {
  const right = bones(POSES.sit);
  for (const a of names) for (const b of names) for (const t of [0, 0.2, 0.4, 0.5, 0.7, 0.9, 1]) {
    bones(blend(POSES[a], POSES[b], t)).forEach((l, i) => assert.ok(Math.abs(l - right[i]) < 1e-4, `bone ${i} is ${l} and not ${right[i]}, ${t} of the way from ${a} to ${b}`));
  }
});

test("its paws take turns, and two of them are always where they belong", () => {
  const a = POSES.sit, b = POSES.stalk;
  for (let t = 0; t <= 1.0001; t += 0.02) {
    const { paws } = blend(a, b, t), still = paws.filter((p, i) => far(p, a.paws[i]) < 1e-6 || far(p, b.paws[i]) < 1e-6);
    assert.ok(still.length >= 2, `${still.length} at ${t}`);
  }
});

test("from any pose to any other, nothing goes through the floor", () => {
  for (const a of names) for (const b of names) for (const t of [0.25, 0.5, 0.75]) {
    const body = skin(blend(POSES[a], POSES[b], t));
    for (let i = 1; i < body.length; i += 3) assert.ok(body[i] > -0.1, `${a} to ${b}: ${body[i]}`);
  }
});
