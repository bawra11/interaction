import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULTS, RIDE_NAMES } from "../../remix/tokens.ts";
import { onTable, RIDES, turnTo } from "./garage.ts";

test("four rides always wait on the turntable, and never the one you are driving", () => {
  for (const now of ["bus", "roadster", "tourer", "boxy", "climber"] as const) {
    const four = onTable(now);
    assert.equal(new Set(four).size, 4);
    assert.ok(!four.includes(now));
  }
});

test("the bus takes the empty place, so you can always go back to it", () => {
  assert.deepEqual(onTable("bus"), ["roadster", "tourer", "boxy", "climber"]);
  assert.deepEqual(onTable("boxy"), ["roadster", "tourer", "bus", "climber"]);
});

test("the turntable takes the short way round and ends on the ride you picked", () => {
  for (let from = -9; from < 9; from++) for (let pick = 0; pick < 4; pick++) {
    const to = turnTo(from, pick);
    assert.ok(Math.abs(to - from) <= 2);
    assert.equal(((to % 4) + 4) % 4, pick);
  }
});

test("the story starts on the bicycle, and it is the only ride without a headlight", () => {
  assert.equal(DEFAULTS.ride, "climber");
  assert.deepEqual(onTable(DEFAULTS.ride), ["roadster", "tourer", "boxy", "bus"]);
  for (const [name, r] of Object.entries(RIDES)) assert.equal(r.lamps.length > 0, name !== "climber");
});

test("every ride has a name to pick it by", () => assert.deepEqual(Object.keys(RIDE_NAMES).sort(), Object.keys(RIDES).sort()));
