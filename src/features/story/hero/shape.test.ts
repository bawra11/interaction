import { test } from "node:test";
import assert from "node:assert/strict";
import { HEADS, ribbon, skull, stubble, surface } from "./shape.ts";

const HEAD = HEADS.egg;

test("the face is where the head is", () => {
  const p = skull(0.3).attributes.position;
  let checked = 0;
  for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0.2) { checked++; assert.ok(Math.abs(surface(p.getX(i), p.getY(i)) - p.getZ(i)) < 1e-4); }
  assert.ok(checked > 500);
  assert.equal(surface(0, 0), HEAD.z);
  assert.equal(surface(HEAD.x * 2, 0), 0);
});

test("the jaw is sharp: the face narrows to the chin, and not above the cheekbones", () => {
  const p = skull(0.3).attributes.position, widest = (from: number, to: number) => { let w = 0; for (let i = 0; i < p.count; i++) if (p.getY(i) > from && p.getY(i) < to) w = Math.max(w, Math.abs(p.getX(i))); return w; };
  assert.ok(widest(0, 0.2) > 0.78);
  assert.ok(widest(-0.85, -0.75) < widest(0.75, 0.85) * 0.75, "as wide at the chin as on top of the head");
});

test("a child's head is nearly a ball", () => {
  const p = skull(0, 0, HEADS.round).attributes.position; let lo = 9, hi = 0;
  for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i), p.getY(i), p.getZ(i)); lo = Math.min(lo, d); hi = Math.max(hi, d); }
  assert.ok(hi / lo < 1.3, `${hi / lo}`);
});

test("what is drawn on the face lies on it and looks outwards", () => {
  const g = ribbon([[0.2, 0.2], [0.35, 0.28], [0.5, 0.2]], () => 0.04, 0.01), p = g.attributes.position, n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { assert.ok(Math.abs(p.getZ(i) - surface(p.getX(i), p.getY(i)) - 0.01) < 1e-4); assert.ok(n.getZ(i) > 0); }
  const down = ribbon([[0, -0.6], [0, -0.9]], () => 0.05); for (let i = 0; i < down.attributes.normal.count; i++) assert.ok(down.attributes.normal.getZ(i) > 0);
});

test("stubble grows on the jaw and nowhere else", () => {
  assert.ok(stubble(0.5, -0.6, 0.4) > 0.8);
  for (const [x, y, z] of [[0, 0.3, 0.8], [0, -0.55, 0.7], [0.3, 0, 0.8], [0, 0.9, 0]]) assert.equal(stubble(x, y, z), 0);
});
