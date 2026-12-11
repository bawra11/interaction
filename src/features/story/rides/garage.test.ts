import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULTS, RIDE_NAMES } from "../../remix/tokens.ts";
import { hopAt, RIDES, slotAt, turnTo } from "./garage.ts";

test("the turntable takes the short way round and ends on the ride you picked", () => {
  for (let from = -9; from < 9; from++) for (let pick = 0; pick < 4; pick++) {
    const to = turnTo(from, pick);
    assert.ok(Math.abs(to - from) <= 2);
    assert.equal(((to % 4) + 4) % 4, pick);
  }
});

test("the story starts on the bicycle, and nothing without an engine has headlights", () => {
  assert.equal(DEFAULTS.ride, "climber");
  for (const name of ["climber", "racer", "rickshaw"] as const) assert.equal(RIDES[name].lamps.length, 0);
});

test("every ride has a name to pick it by", () => assert.deepEqual(Object.keys(RIDE_NAMES).sort(), Object.keys(RIDES).sort()));

test("a place on the turntable comes round to the front when the table turns that far", () => {
  const front = slotAt(0, 0);
  for (const place of [1, 2, 3]) {
    const back = slotAt(place, (-place * Math.PI) / 2);
    for (const k of ["x", "y", "z", "heading"] as const) assert.ok(Math.abs(back[k] - front[k]) < 1e-9, `${place} ${k}`);
  }
  assert.ok(slotAt(2, 0).z < front.z - 6, "the place opposite is at the back");
  assert.ok(slotAt(1, 0).x > front.x + 3, "the next place is to the right");
});
test("jumping off the table starts in its place and lands on the road, facing along it", () => {
  const from = slotAt(3, 0.2);
  assert.deepEqual(hopAt(from, { x: 5, z: -2 }, 0), from);
  const down = hopAt(from, { x: 5, z: -2 }, 1);
  assert.ok(Math.abs(down.x - 5) + Math.abs(down.y) + Math.abs(down.z + 2) + Math.abs(Math.sin(down.heading)) < 1e-9 && Math.cos(down.heading) > 0.99);
  assert.ok(hopAt(from, { x: 5, z: -2 }, 0.5).y > from.y, "it jumps");
});
