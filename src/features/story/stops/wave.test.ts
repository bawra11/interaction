import { test } from "node:test";
import assert from "node:assert/strict";
import { LASTS, RINGS, ringAt } from "./wave.ts";

test("a bell sends out rings, one wavelength apart, that grow and fade", () => {
  assert.equal(ringAt(0, 0), null);
  for (const t of [0.6, 1]) {
    const out = Array.from({ length: RINGS }, (_, i) => ringAt(i, t)).filter((r) => r !== null);
    assert.ok(out.length >= 4);
    for (let i = 2; i < out.length; i++) assert.ok(Math.abs(out[i - 1].radius - out[i].radius - (out[0].radius - out[1].radius)) < 1e-6);
  }
  const near = ringAt(0, 0.3)!, later = ringAt(0, 0.9)!;
  assert.ok(later.radius > near.radius && later.fade < near.fade);
  for (let i = 0; i < RINGS; i++) assert.equal(ringAt(i, LASTS), null);
});
