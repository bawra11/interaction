import { test } from "node:test";
import assert from "node:assert/strict";
import { poseAt, STOP_COUNT } from "./route.ts";

const samples = Array.from({ length: 2001 }, (_, i) => poseAt(i / 2000));

test("the bus never jumps", () => {
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1], b = samples[i];
    assert.ok(Math.hypot(b.x - a.x, b.z - a.z) < 0.5, `jump at sample ${i}`);
    assert.ok(Math.abs(b.heading - a.heading) < 0.35, `snap turn at sample ${i}`);
  }
});

test("it bumps 11 times, once per stop, and never takes one back", () => {
  assert.equal(samples[0].bumps, 0);
  assert.equal(samples.at(-1)!.bumps, 11);
  for (let i = 1; i < samples.length; i++) assert.ok(samples[i].bumps >= samples[i - 1].bumps);
});

test("every bump turns it a quarter turn", () => {
  for (let stop = 0; stop < STOP_COUNT; stop++) {
    const before = poseAt((stop + 0.5) / STOP_COUNT).heading;
    const after = poseAt((stop + 1) / STOP_COUNT).heading;
    assert.ok(Math.abs(Math.abs(after - before) - Math.PI / 2) < 1e-9);
  }
});

test("it visits 11 stops in order", () => {
  assert.equal(STOP_COUNT, 11);
  for (let stop = 0; stop < 11; stop++) assert.equal(poseAt((stop + 0.5) / 11).stop, stop);
});

test("local runs from 0 to 1 inside a stop", () => {
  assert.ok(Math.abs(poseAt(0).local) < 1e-9);
  assert.ok(Math.abs(poseAt(0.5 / 11).local - 0.5) < 1e-9);
  assert.equal(poseAt(1).stop, 10);
  assert.equal(poseAt(1).local, 1);
});

test("the front wheel only spins around a bump", () => {
  assert.equal(poseAt(0.5 / 11).wheelSpin, 0);
  assert.ok(poseAt(0.96 / 11).wheelSpin > 0);
});

test("progress outside 0 to 1 is held at the ends", () => {
  assert.deepEqual(poseAt(-3), poseAt(0));
  assert.deepEqual(poseAt(9), poseAt(1));
});
