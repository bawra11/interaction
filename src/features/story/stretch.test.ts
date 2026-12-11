import { test } from "node:test";
import assert from "node:assert/strict";
import { leadAt } from "./stretch.ts";

for (const [most, ROAD] of [[2, 18], [4, 18], [1.3, 6], [4.6, 21]]) test(`on ${ROAD} metres the ride pulls ahead of the camera by up to ${most} metres, then the camera catches up`, () => {
  assert.equal(leadAt(0, most, ROAD), 0);
  assert.ok(Math.abs(leadAt(1, most, ROAD)) < 1e-9);
  let top = 0;
  for (let i = 1; i <= 400; i++) {
    const was = leadAt((i - 1) / 400, most, ROAD), now = leadAt(i / 400, most, ROAD), road = ROAD / 400;
    top = Math.max(top, now);
    assert.ok(now - was <= road + 1e-9, "the camera goes backwards");
    assert.ok(was - now < road, "the camera goes more than twice as fast as the ride");
  }
  assert.ok(top > most * 0.7 && top <= most);
});
