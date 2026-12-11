import { test } from "node:test";
import assert from "node:assert/strict";
import { upAt } from "./popup.ts";
import { legAt, poseAt, STOP_COUNT } from "./route.ts";
import { held } from "./smash.ts";

test("first the turn, then the scene; and the scene has gone before the next turn", () => {
  for (let i = 0; i <= STOP_COUNT * 1000; i++) {
    const at = i / 1000, stop = Math.min(STOP_COUNT - 1, Math.floor(at)), local = at - stop;
    if (upAt(stop, local) < 0.02) continue;
    const turned = Math.abs(poseAt(held(at) / STOP_COUNT, 1).heading - legAt(stop).heading);
    assert.ok(turned < 0.06, `turned ${turned.toFixed(2)} with the scene up at stop ${stop + 1}, ${local.toFixed(2)}`);
  }
});
test("every scene is up for most of its stop, the first from the start and the last to the end", () => {
  for (let stop = 0; stop < STOP_COUNT; stop++) for (const local of [0.26, 0.5, 0.76]) assert.ok(Math.abs(upAt(stop, local) - 1) < 0.02);
  assert.equal(upAt(0, 0), 1); assert.equal(upAt(STOP_COUNT - 1, 1), 1);
  assert.equal(upAt(3, 0), 0); assert.equal(upAt(3, 1), 0);
});
