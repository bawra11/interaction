import { test } from "node:test";
import assert from "node:assert/strict";
import { leadAt, STRETCH } from "./stretch.ts";

for (const most of [2.5, 6]) test(`the ride pulls ahead of the camera by up to ${most} metres, then the camera catches up`, () => {
  assert.equal(leadAt(0, most), 0);
  assert.ok(Math.abs(leadAt(1, most)) < 1e-9);
  let top = 0;
  for (let i = 1; i <= 400; i++) {
    const was = leadAt((i - 1) / 400, most), now = leadAt(i / 400, most), road = STRETCH / 400;
    top = Math.max(top, now);
    assert.ok(now - was <= road + 1e-9, "the camera goes backwards");
    assert.ok(was - now < road, "the camera goes more than twice as fast as the ride");
  }
  assert.ok(top > most * 0.8 && top <= most);
});
