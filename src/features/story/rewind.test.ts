import { test } from "node:test";
import assert from "node:assert/strict";
import { makeRewinder } from "./rewind.ts";

test("nothing to undo, nothing undone", () => {
  const r = makeRewinder();
  for (const local of [0, 0.3, 0.6, 0.2]) assert.equal(r.step(0, local), null);
});

test("scrolling back undoes what the button did, once", () => {
  const r = makeRewinder();
  r.step(0, 0.5); r.touched(0, 0.5);
  assert.equal(r.step(0, 0.45), null, "a small wobble is not going back");
  assert.equal(r.step(0, 0.3), 0);
  assert.equal(r.step(0, 0.2), null);
});

test("going back counts from the furthest point reached", () => {
  const r = makeRewinder();
  r.step(4, 0.5); r.touched(4, 0.5);
  r.step(4, 0.85);
  assert.equal(r.step(4, 0.7), 4);
});

test("it can be done again and undone again", () => {
  const r = makeRewinder();
  for (let i = 0; i < 3; i++) { r.step(2, 0.5); r.touched(2, 0.5); assert.equal(r.step(2, 0.3), 2); }
});

test("leaving a stop puts it back, whichever way and however fast", () => {
  for (const [from, to] of [[8, 9], [8, 7], [8, 10], [8, 0]]) {
    const r = makeRewinder();
    r.step(from, 0.5); r.touched(from, 0.5);
    assert.equal(r.step(to, 0.5), from);
    assert.equal(r.step(to, 0.1), null, "what was done there does not follow you here");
  }
});

test("a button of a stop that isn't on stage is ignored", () => {
  const r = makeRewinder();
  r.step(3, 0.9); r.touched(2, 0.9);
  assert.equal(r.step(3, 0.2), null);
});

test("a button that backs up for a run at it is not going back", () => {
  const r = makeRewinder();
  r.step(8, 0.7); r.touched(8, 0.7);
  for (const l of [0.6, 0.4, 0.2, 0.5]) assert.equal(r.step(8, l, true), null);
  assert.equal(r.step(8, 0.45), null);
  assert.equal(r.step(8, 0.3), 8);
});
