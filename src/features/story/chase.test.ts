import { test } from "node:test";
import assert from "node:assert/strict";
import { chase } from "./chase.ts";

/** A mouse wheel: the page moves on by one notch at a time. */
function wheel(fps: number) {
  const seen: { at: number; speed: number }[] = [];
  let now = { at: 0, speed: 0 };
  for (let i = 0; i < fps * 4; i++) seen.push((now = chase(now, Math.min(1, (Math.floor((i / fps) * 7) + 1) * 0.1), 1 / fps)));
  return seen;
}

test("a notch of the wheel pulls away, it doesn't jerk", () => {
  const first = chase({ at: 0, speed: 0 }, 1, 1 / 60);
  assert.ok(first.at < 0.03, `${first.at} of the way in one frame`);
  for (const [i, { speed }] of wheel(60).entries()) if (i) assert.ok(Math.abs(speed - wheel(60)[i - 1].speed) < 0.25);
});
test("it gets there soon, and stays there", () => {
  let now = { at: 0, speed: 0 };
  for (let i = 0; i < 36; i++) now = chase(now, 1, 1 / 60);
  assert.ok(now.at > 0.98, `${now.at} after 0.6 seconds`);
  assert.ok(Math.abs(wheel(60).at(-1)!.at - 1) < 1e-3);
});
test("it never goes past, however fast it comes in", () => {
  let now = { at: 0, speed: 9 };
  for (let i = 0; i < 60; i++) { now = chase(now, 0.1, 1 / 60); assert.ok(now.at <= 0.1 + 1e-9); }
  now = { at: 0, speed: -9 };
  for (let i = 0; i < 60; i++) { now = chase(now, -0.1, 1 / 60); assert.ok(now.at >= -0.1 - 1e-9); }
});
test("a slow computer sees the same thing", () => {
  const at = (fps: number) => { let now = { at: 0, speed: 0 }; for (let i = 0; i < fps / 5; i++) now = chase(now, 1, 1 / fps); return now.at; };
  assert.ok(Math.abs(at(120) - at(20)) < 1e-6);
});
