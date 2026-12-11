import { test } from "node:test";
import assert from "node:assert/strict";
import { angleAt, apertureAt, blurAt, EXPOSURE, focalAt, focusAt, frameAt, FRAMES, LONG, locked, openFor, shutterAt, WIDE, zoomAt } from "./lens.ts";

test("the zoom runs from wide to thirty times that, and the lens gets darker", () => {
  assert.equal(focalAt(0), WIDE); assert.equal(focalAt(1), LONG); assert.equal(LONG / WIDE, 30);
  assert.equal(apertureAt(0), 2.8); assert.equal(apertureAt(1), 5.6);
});
test("the shutter always keeps up with the zoom", () => {
  for (let z = 0; z <= 1; z += 0.05) assert.ok(shutterAt(z) >= focalAt(z), `at ${z}`);
});
test("it zooms, hunts, then locks before the story rests there", () => {
  assert.equal(zoomAt(0.2), 0); assert.ok(zoomAt(0.5) > 0.99);
  assert.ok(blurAt(0.45) > 0.9 && !locked(0.45)); assert.ok(locked(0.68)); assert.equal(focusAt(0.7), 1);
});
test("the shutter is open for exactly thirty seconds", () => {
  assert.equal(openFor(0), 0); assert.equal(openFor(0.9), EXPOSURE); assert.equal(frameAt(0.9), FRAMES); assert.equal(FRAMES / 24, 11);
});

test("the lens is like everybody else's where two scenes meet, so nothing jumps", () => {
  assert.equal(angleAt(0), 30); assert.equal(angleAt(0.9), 30); assert.ok(angleAt(0.6) < 25);
  for (let i = 1; i <= 900; i++) assert.ok(Math.abs(angleAt(i / 1000) - angleAt((i - 1) / 1000)) < 0.15);
});
