import { test } from "node:test";
import assert from "node:assert/strict";
import { aimAt, legAt, poseAt, STAGE, STOP_COUNT } from "./route.ts";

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

// How much of the picture changes for each little bit of scroll, measured 40 times per stop.
const STEPS = STOP_COUNT * 40;
const path = Array.from({ length: STEPS + 1 }, (_, i) => ({ bus: poseAt(i / STEPS), aim: aimAt(i / STEPS) }));
const speeds = (far: (i: number) => number) => path.slice(1).map((_, i) => far(i + 1));
const busSpeed = speeds((i) => Math.hypot(path[i].bus.x - path[i - 1].bus.x, path[i].bus.z - path[i - 1].bus.z) + Math.abs(path[i].bus.heading - path[i - 1].bus.heading) * 2.3);
const aimSpeed = speeds((i) => Math.hypot(path[i].aim.x - path[i - 1].aim.x, path[i].aim.y - path[i - 1].aim.y, path[i].aim.z - path[i - 1].aim.z));
const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;

test("no stretch of scrolling does nothing", () => {
  assert.ok(Math.min(...busSpeed) > mean(busSpeed) * 0.3, `slowest ${(Math.min(...busSpeed) / mean(busSpeed)).toFixed(2)} of average`);
});

test("no stretch of scrolling does everything at once", () => {
  assert.ok(Math.max(...busSpeed) < mean(busSpeed) * 2.4, `fastest ${(Math.max(...busSpeed) / mean(busSpeed)).toFixed(2)} of average`);
});

test("the view glides: never stuck, never lurching", () => {
  const inside = aimSpeed.slice(20, -20); // it eases in at the very start and out at the very end
  assert.ok(Math.min(...inside) > mean(aimSpeed) * 0.3, `slowest ${(Math.min(...inside) / mean(aimSpeed)).toFixed(2)}`);
  assert.ok(Math.max(...aimSpeed) < mean(aimSpeed) * 2, `fastest ${(Math.max(...aimSpeed) / mean(aimSpeed)).toFixed(2)}`);
  for (let i = 1; i < aimSpeed.length; i++) assert.ok(Math.abs(aimSpeed[i] - aimSpeed[i - 1]) < mean(aimSpeed) * 0.35, `lurch at step ${i}`);
});

test("the bus stays in view, and each stop gets its turn in the middle", () => {
  for (const { bus, aim } of path) assert.ok(Math.hypot(bus.x - aim.x, bus.z - aim.z) < 6.5, `bus ${Math.hypot(bus.x - aim.x, bus.z - aim.z).toFixed(1)} from the middle at stop ${bus.stop + 1}, ${bus.local.toFixed(2)}`);
  for (let stop = 0; stop < STOP_COUNT; stop++) {
    const leg = legAt(stop), aim = aimAt((stop + 0.5) / STOP_COUNT);
    assert.ok(Math.hypot(leg.x + Math.cos(leg.heading) * STAGE - aim.x, leg.z - Math.sin(leg.heading) * STAGE - aim.z) < 4);
  }
});
