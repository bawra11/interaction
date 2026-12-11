import { test } from "node:test";
import assert from "node:assert/strict";
import { HEAD, ribbon, skull, stubble, surface } from "./shape.ts";

test("the face is where the head is", () => {
  const p = skull(false).attributes.position;
  let checked = 0;
  for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0.2) { checked++; assert.ok(Math.abs(surface(p.getX(i), p.getY(i)) - p.getZ(i)) < 1e-4); }
  assert.ok(checked > 500);
  assert.equal(surface(0, 0), HEAD.z);
  assert.equal(surface(HEAD.x * 2, 0), 0);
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
