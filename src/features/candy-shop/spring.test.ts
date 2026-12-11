import { test } from "node:test";
import assert from "node:assert/strict";
import { curve, easing } from "./spring.ts";

test("a spring starts where it is and ends where it should", () => {
  for (const bounce of [0, 0.3, 0.6, 1]) { assert.equal(curve(0, bounce), 0); assert.ok(Math.abs(curve(1, bounce) - 1) < 0.02, `${bounce} ends at ${curve(1, bounce)}`); }
});
test("no bounce never overshoots, and more bounce overshoots more", () => {
  const over = (b: number) => Math.max(...Array.from({ length: 101 }, (_, i) => curve(i / 100, b)));
  assert.ok(over(0) <= 1.001);
  assert.ok(over(0.4) > 1.05 && over(1) > over(0.4));
});
test("it comes out as something a browser understands", () => {
  const css = easing(0.5);
  assert.match(css, /^linear\(0, .*, 1\)$/);
  assert.ok(css.split(",").length < 40);
});
