import { test } from "node:test";
import assert from "node:assert/strict";
import { LAP, lapAt } from "./lap.ts";

for (const ahead of [0, 2, 5]) test(`a loop leaves the road forwards and comes back to the same place, ${ahead} metres ahead`, () => {
  const a = lapAt(0, ahead), z = lapAt(1, ahead);
  assert.ok(Math.hypot(a.ahead, a.right) < 1e-9 && Math.hypot(z.ahead, z.right) < 1e-6);
  assert.ok(Math.abs(z.turned + Math.PI * 2) < 1e-6);
  let long = 0;
  for (let i = 1; i <= 800; i++) {
    const p = lapAt((i - 1) / 800, ahead), q = lapAt(i / 800, ahead), dx = q.ahead - p.ahead, dy = q.right - p.right, far = Math.hypot(dx, dy);
    long += far;
    assert.ok((dx * Math.cos(p.turned) - dy * Math.sin(p.turned)) / far > 0.99, "slides sideways");
    assert.ok(q.right > -1e-9, "ends up in the scenery");
  }
  assert.ok(Math.abs(long - LAP) < 0.05, `${long}`);
});
