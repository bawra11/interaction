import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULTS, RIDE_NAMES } from "../../remix/tokens.ts";
import { RIDES, turnTo } from "./garage.ts";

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
