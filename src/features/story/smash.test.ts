import { test } from "node:test";
import assert from "node:assert/strict";
import { FADE } from "./glide.ts";
import { childAt, FROM, held, HIT, holdAt, LASTS, LEAVE, piecesAt, smashAt, TO } from "./smash.ts";

test("scrolling through the first stop plays the whole smash, and backwards undoes it", () => {
  assert.equal(smashAt(FROM - 0.01), null); assert.equal(smashAt(TO + 0.01), null);
  assert.ok(Math.abs(smashAt(FROM)!) < 1e-9); assert.ok(Math.abs(smashAt(TO)! - LASTS) < 1e-9);
  assert.ok(FROM > 0.45 && TO < FADE, "between the rest and the words going");
});

test("the ride rolls on, is stopped dead by the hit, waits while it is in pieces, and catches up without a jump", () => {
  const at = Array.from({ length: 2001 }, (_, i) => i / 2000);
  for (let i = 1; i < at.length; i++) { const d = held(at[i]) - held(at[i - 1]); assert.ok(d >= -1e-12 && d < 0.0016, `at ${at[i]}: ${d}`); }
  assert.equal(held(0.3), 0.3); assert.equal(held(1), 1); assert.equal(held(5.5), 5.5);
  for (const l of at) { const t = smashAt(l); if (t !== null && t > HIT + 0.01) assert.ok(Math.abs(held(l) - held(TO)) < 1e-9, "creeps while it is in pieces"); }
});

test("whole until it is hit, in pieces after, whole before it leaves", () => {
  for (let t = 0; t < HIT; t += 0.05) assert.equal(piecesAt(t - HIT), 0);
  assert.ok(piecesAt(0.5) > 0.95);
  for (const t of [LEAVE, LEAVE + 3]) assert.equal(piecesAt(t), 0);
  for (let t = 0; t < LEAVE; t += 1 / 60) assert.ok(Math.abs(piecesAt(t + 1 / 60) - piecesAt(t)) < 0.2, `jumps ${t} seconds after the hit`);
});

test("the mallet goes up, comes down on the hit, and the child ends where they began", () => {
  const rest = childAt(0);
  assert.ok(childAt(HIT - 0.22).arms > 2.7);
  assert.ok(childAt(HIT - 0.22).near > 0.95, "still on the way to the bus");
  const down = childAt(HIT).arms; assert.ok(down > 1.7 && down < 2.2, `${down} at the hit`);
  assert.deepEqual(childAt(LASTS), rest);
  for (let t = 0; t < LASTS; t += 1 / 60) { const a = childAt(t), b = childAt(t + 1 / 60); assert.ok(Math.abs(a.near - b.near) < 0.1 && Math.abs(a.stand - b.stand) < 0.15 && Math.abs(a.arms - b.arms) < 0.35, `jumps at ${t}`); }
});

test("the camera is held until it is whole again, then let go gently", () => {
  for (let l = FROM; l <= TO; l += 0.01) assert.equal(holdAt(l), 1);
  let last = 1; for (let l = TO; l < 1; l += 0.001) { const h = holdAt(l); assert.ok(h <= last && last - h < 0.02); last = h; }
  assert.equal(last, 0); assert.equal(holdAt(FROM - 0.01), 0);
});
