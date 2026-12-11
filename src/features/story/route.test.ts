import { test } from "node:test";
import assert from "node:assert/strict";
import { CRASH, CRASH_STOP, PAGE } from "./crash.ts";
import { aimAt, legAt, poseAt, STAGE, STOP_COUNT } from "./route.ts";

const samples = Array.from({ length: 2001 }, (_, i) => poseAt(i / 2000));

test("the bus never jumps", () => {
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1], b = samples[i];
    assert.ok(Math.hypot(b.x - a.x, b.z - a.z) < 0.5, `jump at sample ${i}`);
    assert.ok(Math.abs(b.heading - a.heading) < 0.35, `snap turn at sample ${i}`);
  }
});

test("it drives nose first, always forwards, and never spins on the spot", () => {
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1], b = samples[i], dx = b.x - a.x, dz = b.z - a.z, far = Math.hypot(dx, dz);
    assert.ok(far > 0.004, `stood still at sample ${i}`);
    const ahead = (dx * Math.cos(a.heading) - dz * Math.sin(a.heading)) / far;
    assert.ok(ahead > 0.96, `slid sideways at stop ${a.stop + 1}, ${a.local.toFixed(2)}: ${ahead.toFixed(2)}`);
  }
});

test("the steering wheel turns, it never snaps", () => {
  const road = Array.from({ length: 22001 }, (_, i) => poseAt(i / 22000));
  let last = 0;
  for (let i = 1; i < road.length; i++) {
    const a = road[i - 1], b = road[i], bend = (b.heading - a.heading) / Math.hypot(b.x - a.x, b.z - a.z);
    assert.ok(Math.abs(bend - last) < 0.06, `from ${last.toFixed(2)} to ${bend.toFixed(2)} at stop ${b.stop + 1}, ${b.local.toFixed(2)}`);
    last = bend;
  }
});

test("corners are round: it goes from along one street to along the next", () => {
  for (let stop = 0; stop < STOP_COUNT - 1; stop++) {
    assert.ok(Math.abs(poseAt((stop + 0.1) / STOP_COUNT).heading - legAt(stop).heading) < 0.35);
    assert.ok(Math.abs(poseAt((stop + 1) / STOP_COUNT).heading - Math.PI / 4) < 1e-6, "half way round the corner where two stops meet");
  }
});

/** Every place at the stop with the loading page, as seen from the page. */
const past = (ram: number) => Array.from({ length: 701 }, (_, i) => { const local = 0.15 + i / 1000, p = poseAt((CRASH_STOP + local) / STOP_COUNT, ram), leg = legAt(CRASH_STOP); return { local, x: p.x - leg.x - STAGE, z: p.z - leg.z, heading: p.heading }; });

test("it only leaves the road to go round the loading page", () => {
  for (const { stop, local, x, z } of samples) {
    if (local < 0.15 || local > 0.85 || stop === CRASH_STOP) continue;
    const leg = legAt(stop), off = Math.abs(-Math.sin(leg.heading) * (x - leg.x) - Math.cos(leg.heading) * (z - leg.z));
    assert.ok(off < 0.01, `off the road at stop ${stop + 1}, ${local}`);
  }
});

test("scrolling goes round the end of the page without touching it, and back to the road", () => {
  const way = past(0);
  for (const { x, z, heading } of way) for (const [ahead, side] of [[2, 0.9], [2, -0.9], [-2, 0.9], [-2, -0.9], [0, -0.9]]) {
    const px = x + Math.cos(heading) * ahead + Math.sin(heading) * side, pz = z - Math.sin(heading) * ahead + Math.cos(heading) * side;
    const c = Math.cos(PAGE.turn), s = Math.sin(PAGE.turn), along = (px - PAGE.x) * c - (pz - PAGE.z) * s, off = (px - PAGE.x) * s + (pz - PAGE.z) * c;
    assert.ok(Math.abs(off) > 0.1 || along < -PAGE.wide / 2 - 0.1, `clips it at ${x.toFixed(1)}: ${off.toFixed(2)} off, ${along.toFixed(2)} along`);
  }
  assert.ok(Math.abs(way.at(-1)!.z) < 0.2);
});

test("the button goes straight through it, the page breaks exactly when the nose arrives, and both ways end in the same place", () => {
  const way = past(1);
  for (const { z, heading } of way) assert.ok(Math.abs(z) < 1e-9 && Math.abs(heading) < 1e-9);
  const at = way.find((p) => p.local >= CRASH)!;
  const crosses = PAGE.x + (PAGE.z * Math.cos(PAGE.turn)) / Math.sin(PAGE.turn);
  assert.ok(Math.abs(at.x + 2 - crosses) < 0.25, `nose ${at.x + 2}, page ${crosses}`);
  const a = past(0).at(-1)!, b = way.at(-1)!;
  assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 0.2);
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
