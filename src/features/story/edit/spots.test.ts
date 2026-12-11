import { test } from "node:test";
import assert from "node:assert/strict";
import { DOTS, SPOTS } from "./spots.ts";

test("everything that can be changed has a yellow dot, so a keyboard can reach it too", () => {
  assert.deepEqual(new Set(DOTS.map(([spot]) => spot)), new Set(Object.keys(SPOTS)));
  assert.equal(new Set(DOTS.map(([spot, part]) => spot + part)).size, DOTS.length);
  assert.equal(new Set(DOTS.map(([, , label]) => label)).size, DOTS.length);
});
