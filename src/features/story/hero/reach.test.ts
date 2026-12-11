import { test } from "node:test";
import assert from "node:assert/strict";
import { Vector3 } from "three";
import { bend, pedal } from "./reach.ts";

const O = new Vector3(0, 2, 0), FRONT = new Vector3(0, 0, 1);

test("a limb that can get there does, without changing length", () => {
  for (const [x, y, z] of [[0, 1, 0.3], [0.4, 1.2, 0.6], [-0.3, 2.4, 0.5], [0, 0.65, 0.1]]) {
    const to = new Vector3(x, y, z), { middle, end } = bend(O, to, 0.7, 0.75, FRONT);
    assert.ok(end.distanceTo(to) < 1e-6, "misses");
    assert.ok(Math.abs(middle.distanceTo(O) - 0.7) < 1e-6 && Math.abs(end.distanceTo(middle) - 0.75) < 1e-6, "stretches");
  }
});

test("the joint bends the way it is told", () => {
  assert.ok(bend(O, new Vector3(0, 1, 0), 0.7, 0.7, FRONT).middle.z > 0.3);
  assert.ok(bend(O, new Vector3(0, 1, 0), 0.7, 0.7, new Vector3(1, 0, 0)).middle.x > 0.3);
});

test("a limb too short goes straight for it and never breaks", () => {
  const { middle, end } = bend(O, new Vector3(0, -3, 0), 0.5, 0.5, FRONT);
  assert.ok([...middle.toArray(), ...end.toArray()].every(Number.isFinite));
  assert.ok(Math.abs(end.y - 1) < 0.01 && Math.abs(end.x) < 1e-6);
  const near = bend(O, O.clone(), 0.5, 0.5, FRONT); assert.ok([...near.middle.toArray(), ...near.end.toArray()].every(Number.isFinite));
});

test("the two pedals are always opposite each other and turn the way the wheels do", () => {
  for (let a = 0; a < 7; a += 0.3) {
    const [x, y] = pedal(1, a), [u, v] = pedal(-1, a);
    assert.ok(Math.abs(x + u) < 1e-9 && Math.abs(y + v) < 1e-9);
  }
  assert.ok(pedal(1, 0.1)[1] < 0, "the one in front goes down first");
});
